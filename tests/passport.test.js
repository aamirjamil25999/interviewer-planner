import test from 'node:test'
import assert from 'node:assert/strict'
import { randomUUID } from 'node:crypto'
import { courseTotal, paths } from '../client/src/bookshelf/academy/tracks.mjs'
import { createHandler } from '../netlify/adapter.mjs'

test('placement passports are private, scoped, opt-in snapshots of a timed result', async (t) => {
  delete process.env.PREVIEW_DATABASE_URL
  process.env.DATABASE_URL = 'invalid-production-url'
  const handler = createHandler(false)
  async function request(path, cookie = '', body, status = 200) {
    const response = await handler(
      {
        path: '/api/' + path,
        httpMethod: body ? 'POST' : 'GET',
        headers: {
          host: 'sample.example',
          cookie,
          origin: 'https://sample.example',
          'content-type': 'application/json',
        },
        body: body && JSON.stringify(body),
      },
      {},
    )
    assert.equal(response.statusCode, status, path + ' ' + response.body?.slice(0, 80))
    assert.match(response.headers['cache-control'], /no-store/)
    const token = response.headers['set-cookie'] ?? response.multiValueHeaders?.['set-cookie']?.[0]
    const data = JSON.parse(response.body)
    return token ? { ...data, cookie: token.split(';')[0] } : data
  }
  const register = (name) =>
    request('auth/signup', '', { name, email: name + '@example.test', password: randomUUID() }, 201)
  const a = await register('StudentOne')
  const b = await register('StudentTwo')
  const [account, other] = await Promise.all([
    request('passport', a.cookie),
    request('passport', b.cookie),
  ])
  assert.notEqual(account.guard, other.guard)
  assert.equal(account.signedIn, true)
  assert.equal(account.snapshot, null)
  assert.equal(account.result, null)
  assert.equal(account.alias, null)
  const { guard } = account
  const mutate = (path, data = {}, status) =>
    request('passport/' + path, a.cookie, { guard, ...data }, status)
  await t.test('guest and unrelated sessions cannot change account scores', async () => {
    assert.deepEqual(await request('passport'), { signedIn: false })
    await request('passport/start', '', { guard }, 401)
    await request('passport/start', b.cookie, { guard }, 409)
    await request('passport/public/invalid', '', null, 404)
    await mutate('start', { score: 10 }, 400)
  })
  const { active } = await mutate('start')
  const answers = Array(10).fill(0)
  await t.test(
    'server fixes the deadline, hides the key and rejects stale or malformed submissions',
    async () => {
      assert.equal(active.questions.length, 10)
      assert(active.until > Date.now() + 570000 && active.until <= Date.now() + 600000)
      assert.deepEqual(active, (await mutate('start')).active)
      assert.deepEqual(active, (await request('passport', a.cookie)).active)
      for (const item of active.questions) {
        assert.deepEqual(Object.keys(item).sort(), ['area', 'options', 'prompt'])
        assert.equal(new Set(item.options).size, 3)
      }
      assert.equal((await request('passport', b.cookie)).active, null)
      await mutate('submit', { attempt: 'different', answers }, 409)
      for (const list of [
        answers.slice(1),
        answers.concat(1),
        [3, ...answers.slice(1)],
        ['x', ...answers.slice(1)],
      ]) {
        await mutate('submit', { attempt: active.id, answers: list }, 400)
      }
      await mutate('submit', { attempt: active.id, answers, score: 10 }, 400)
    },
  )
  const { one, q } = await import('../server/db.js')
  const submitted = { attempt: active.id, answers }
  const privateResult = await mutate('submit', submitted)
  assert.equal(privateResult.active, null)
  const { result } = privateResult
  assert.deepEqual(Object.keys(result.scores).sort(), [
    'aptitude',
    'communication',
    'javascript',
    'python',
    'sql',
  ])
  for (const [id, total] of Object.entries(result.scores)) {
    const subset = active.questions
      .map((q, i) => [q, result.review[i]])
      .filter(([q]) => q.area === id)
    assert.equal(subset.length, 2)
    assert.equal(total, subset.filter(([q, r]) => q.options[0] === r.right).length)
  }
  await mutate('submit', submitted, 409)
  assert.equal(privateResult.alias, null)
  const publish = {
    consent: true,
    result: result.id,
    practice: {
      solved: courseTotal,
      interviews: Object.values(paths).reduce((sum, track) => sum + track[3], 0),
      certificates: Object.keys(paths).length,
      streak: 3,
    },
    previous: null,
    projects: ['votes'],
  }
  await t.test(
    'never accepts free text, personalized details or unchecked consent for publication',
    async () => {
      for (const data of [
        { email: 'private' },
        { consent: false },
        { consent: 'true' },
        { projects: ['private'] },
        { projects: ['votes', 'votes'] },
        { practice: { ...publish.practice, drafts: 'text' } },
        { practice: { ...publish.practice, solved: publish.practice.solved + 1 } },
        { practice: { ...publish.practice, interviews: publish.practice.interviews + 1 } },
        { practice: { ...publish.practice, certificates: publish.practice.certificates + 1 } },
        { practice: { ...publish.practice, interviews: 3.5 } },
        { practice: { ...publish.practice, solved: '24' } },
        { practice: { ...publish.practice, certificates: -1 } },
      ]) {
        await mutate('publish', { ...publish, ...data }, 400)
      }
      await mutate('publish', { ...publish, result: 'stale' }, 409)
      await request('passport/publish', b.cookie, { ...publish, guard }, 409)
      assert.equal((await request('passport', a.cookie)).snapshot, null)
    },
  )
  const snapshot = await mutate('publish', publish)
  const alias = snapshot.alias
  const getPublic = (key, status) => request('passport/public/' + key, '', null, status)
  const publicData = await getPublic(alias)
  assert.match(alias, /^[a-f0-9]{24}$/)
  const appointment = new Date(result.at + 330 * 60_000).toISOString().slice(0, 10)
  assert.equal(snapshot.snapshot.at, appointment)
  assert.match(snapshot.snapshot.published, /^\d{4}-\d{2}-\d{2}$/)
  assert.deepEqual(publicData, {
    scores: result.scores,
    at: appointment,
    practice: publish.practice,
    published: snapshot.snapshot.published,
    projects: publish.projects,
  })
  await t.test('old links only show calendar dates and the approved snapshot fields', async () => {
    const legacy = {
      ...publicData,
      practice: { solved: 1000, interviews: 100, certificates: 11, streak: 3 },
      at: Date.parse('2026-12-13T18:29:59.999Z'),
      published: Date.parse('2026-12-13T18:30:00.000Z'),
      extra: 'not a public field',
    }
    const replace = (value) =>
      q('UPDATE placement_passports SET snapshot=?::jsonb WHERE alias=?', [
        JSON.stringify(value),
        alias,
      ])
    await replace(legacy)
    assert.deepEqual(await getPublic(alias), {
      ...publicData,
      practice: legacy.practice,
      at: '2026-12-13',
      published: '2026-12-14',
    })
    await replace(publicData)
  })
  await t.test(
    'new results stay private, republishing disables the previous link, revoke disables the new one',
    async () => {
      await mutate('publish', publish, 409)
      const next = await mutate('start')
      const second = await mutate('submit', {
        attempt: next.active.id,
        answers: Array(10).fill(-1),
      })
      assert.deepEqual(Object.values(second.result.scores), Array(5).fill(0))
      assert.deepEqual(await getPublic(alias), publicData)
      await mutate('publish', { ...publish, previous: alias }, 409)
      const update = await mutate('publish', {
        ...publish,
        previous: alias,
        result: second.result.id,
        practice: null,
        projects: [],
      })
      assert.notEqual(update.alias, alias)
      await getPublic(alias, 404)
      assert.equal((await getPublic(update.alias)).practice, null)
      await mutate('revoke', { previous: alias }, 409)
      await request('passport/revoke', b.cookie, { previous: update.alias, guard }, 409)
      assert.equal((await mutate('revoke', { previous: update.alias })).snapshot, null)
      await getPublic(update.alias, 404)
    },
  )
  await t.test('expired rounds cannot overwrite the previous score', async () => {
    const { active, result } = await mutate('start')
    const row = await one('SELECT member,active FROM placement_passports WHERE active IS NOT NULL')
    await q('UPDATE placement_passports SET active=?::jsonb WHERE member=?', [
      JSON.stringify({ ...row.active, until: Date.now() - 1 }),
      row.member,
    ])
    await mutate('submit', { attempt: active.id, answers }, 410)
    const retry = await mutate('start')
    assert.notEqual(retry.active.id, active.id)
    assert.deepEqual(retry.result, result)
  })
})
