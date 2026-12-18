import test from 'node:test'
import assert from 'node:assert/strict'
import { randomUUID } from 'node:crypto'
import { createHandler } from '../netlify/adapter.mjs'

test('Bookshelf sync is private, explicit, cumulative and scoped to a signed-in session', async (t) => {
  delete process.env.PREVIEW_DATABASE_URL
  process.env.DATABASE_URL = 'invalid-production-url'
  const handler = createHandler(false)
  const call = async (path, cookie = '', data, status = 200) => {
    const res = await handler({
      path: '/api/' + path,
      httpMethod: data ? 'POST' : 'GET',
      headers: { host: 'preview.example', cookie, origin: 'https://preview.example', 'content-type': 'application/json' },
      body: data && JSON.stringify(data),
    }, {})
    assert.equal(res.statusCode, status, path + ' ' + res.body?.slice(0, 140))
    if (path.startsWith('academy')) assert.match(res.headers['cache-control'], /no-store/)
    const header = res.headers['set-cookie'] ?? res.multiValueHeaders?.['set-cookie']?.[0]
    return { ...JSON.parse(res.body), cookie: header?.split(';')[0] }
  }
  const me = async (cookie) => call('academy', cookie)
  const create = async (name) => call('auth/signup', '', { name, email: name + '@example.test', password: randomUUID() }, 201)
  const data = (n) => ({
    solved: { ['python/variables/' + n]: Date.now() },
    interviews: { 'python/variables': Date.now() },
    activity: { '2026-01-10': n },
    won: { 'js:1': true },
  })
  const alice = await create('Alice')
  const bob = await create('Bob')
  const other = await create('Other')
  const a = alice.cookie, b = bob.cookie, c = other.cookie
  const account = await me(a)
  const guard = account.guard
  const update = (history, status) => call('academy/sync', a, { history, guard }, status)
  assert.equal(account.temporary, true)
  assert.equal(account.score, null)
  assert.equal((await me('')).signedIn, false)
  await call('academy/sync', '', { history: data(1) }, 401)
  await call('academy/sync', b, { history: data(1), guard }, 409)
  await call('academy/sync', a, { history: data(1), guard, member: bob.user.id }, 400)
  await t.test('only bounded completion history passes validation', async () => {
    for (const bad of [
      { notes: 'private' }, { solved: { 'python/variables/11': 1 } }, { solved: { 'unknown/bad/1': 1 } },
      { interviews: { 'python/x': 'text' } }, { activity: { '2025-02-29': 2 } },
      { won: { 'js:1': 'some code' } }, { won: { constructor: true } },
      { solved: Object.fromEntries(Array.from({ length: 11 }, (_, i) => ['python/v' + i + '/1', 1])) },
    ]) await update({ ...data(1), ...bad }, 400)
    assert.equal((await me(a)).score, null)
  })
  await t.test('concurrent devices retain the union and retries are idempotent', async () => {
    const first = data(1)
    await Promise.all([update(first), update(data(2))])
    const result = await update(data(1))
    assert.equal(result.overview.score, 3)
    assert.deepEqual(Object.keys(result.history.solved).sort(), ['python/variables/1', 'python/variables/2'])
    assert.equal(result.history.solved['python/variables/1'], first.solved['python/variables/1'])
    assert.deepEqual(result.history.activity, { '2026-01-10': 2 })
    assert.deepEqual(result.history.won, first.won)
    assert.equal((await me(b)).score, null)
    assert.equal((await me(b)).history, undefined)
  })
  await t.test('a group sees only expressly shared snapshots, hidden on opt-out or group change', async () => {
    await call('groups', a, { create: true })
    await call('groups', b, { code: (await call('groups', a)).code })
    await call('groups', c, { create: true })
    const { alias } = await me(a)
    const board = (action, score, status) => call('academy/board', a, { guard, alias, score, action }, status)
    assert.deepEqual((await me(b)).rows, [])
    await board('share', 1, 409)
    await board('share', 3)
    assert.deepEqual((await me(b)).rows, [{ alias, score: 3, position: 1 }])
    assert.deepEqual((await me(c)).rows, [])
    await update(data(3))
    assert.equal((await me(b)).rows[0].score, 3)
    await board('hide')
    assert.deepEqual((await me(b)).rows, [])
    await board('share', 4)
    await call('groups', a, { code: (await call('groups', c)).code })
    assert.deepEqual((await me(b)).rows, [])
    assert.deepEqual((await me(c)).rows, [])
    await board('share', 4, 409)
    await call('groups', a, { leave: true })
    assert.equal((await me(a)).score, 4)
  })
  await t.test('the complete catalogue syncs and shares 1085 points, but rejects 1086', async () => {
    const { chapters } = await import('../client/src/bookshelf/academy/catalog.mjs')
    const { books, lessonId } = await import('../client/src/bookshelf/books.mjs')
    const history = { solved: {}, interviews: {}, activity: {}, won: {} }
    const now = Date.now()
    for (const { track, slug, questions } of chapters) {
      const key = track + '/' + slug
      history.interviews[key] = now
      questions.forEach((_, i) => { history.solved[key + '/' + (i + 1)] = now })
    }
    for (const book of books) book.lessons.forEach((_, i) => { history.won[lessonId(book, i)] = true })
    const { guard, alias } = await me(c)
    const reply = await call('academy/sync', c, { guard, history })
    assert.equal(Object.keys(history.solved).length, 1030)
    assert.equal(Object.keys(history.won).length, 55)
    assert.equal(reply.overview.score, 1085)
    assert.equal(reply.overview.shared, null)
    assert.deepEqual(reply.history, history)
    const share = (score, status) => call('academy/board', c, { action: 'share', guard, alias, score }, status)
    assert.equal((await share(1085)).shared, 1085)
    await share(1086, 400)
    // A new device cannot add a fourth debugging chapter to a full history.
    const extra = { solved: { 'debugging/extra/1': now }, interviews: {}, activity: {}, won: {} }
    await call('academy/sync', c, { guard, history: extra }, 400)
    const unchanged = await me(c)
    assert.equal(unchanged.score, 1085)
    assert.deepEqual(unchanged.rows, [{ alias, score: 1085, position: 1 }])
  })
})
