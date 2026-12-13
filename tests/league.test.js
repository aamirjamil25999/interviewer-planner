import test from 'node:test'
import assert from 'node:assert/strict'
import { randomUUID } from 'node:crypto'
import { createHandler } from '../netlify/adapter.mjs'

test('Placement groups, structured reviews and two-player rooms', async (t) => {
  delete process.env.PREVIEW_DATABASE_URL
  process.env.DATABASE_URL = 'invalid-production-url'
  const handler = createHandler(false)
  const call = async (path, cookie = '', body, status = 200) => {
    const res = await handler(
      {
        path: '/api/' + path,
        httpMethod: body ? 'POST' : 'GET',
        headers: {
          host: 'preview.example',
          cookie,
          origin: 'https://preview.example',
          'content-type': 'application/json',
        },
        body: body && JSON.stringify(body),
      },
      {},
    )
    assert.equal(res.statusCode, status, path + ' ' + res.body.slice(0, 150))
    assert.match(res.headers['cache-control'], /no-store/)
    const header = res.headers['set-cookie'] ?? res.multiValueHeaders?.['set-cookie']?.[0]
    return { ...JSON.parse(res.body), cookie: header?.split(';')[0] }
  }
  const create = async (name) =>
    (await call('auth/signup', '', { name, email: name + '@example.test', password: randomUUID() }, 201))
      .cookie
  const [a, b, c, d] = await Promise.all(['Anant', 'Rita', 'Rohan', 'Kunal'].map(create))
  const { q, temporary } = await import('../server/db.js')
  assert.equal(temporary, true)
  const group = (cookie) => call('league', cookie)
  const battle = (cookie) => call('battle', cookie)
  assert.equal((await group('')).signedIn, false)
  assert.equal((await battle('')).signedIn, false)
  await call('battle', '', { action: 'create' }, 401)
  assert.equal((await group(a)).group, false)
  await call('groups', a, { create: true })
  const { code } = await call('groups', a)
  await call('groups', b, { code })
  await call('groups', c, { code })
  await call('groups', d, { create: true })
  const { guard, team } = await group(a)
  const send = async (cookie, data, status) =>
    call('league', cookie, { guard: (await group(cookie)).guard, ...data }, status)
  await t.test(
    'Only a group lead assigns. Server scores stay group-only until three people opt in.',
    async () => {
      assert((await group(a)).captain)
      await send(b, { guard, action: 'assign', paper: 0 }, 409)
      await send(b, { action: 'assign', paper: 0 }, 403)
      const assigned = await send(a, { action: 'assign', paper: 0 })
      const [{ id, questions }] = assigned.tasks
      assert.equal(questions.length, 4)
      assert.deepEqual(Object.keys(questions[0]), ['prompt', 'choices'])
      assert.equal((await group(d)).tasks.length, 0)
      const attempt = { action: 'attempt', id, answers: [1, 0, 2, 1] }
      await send(d, attempt, 404)
      await send(a, { ...attempt, points: 4 }, 400)
      const marks = await send(a, attempt)
      assert(marks.review.items.every((x) => x.pass))
      assert.equal(marks.tasks[0].points, 4)
      await send(a, attempt, 409)
      assert.equal((await group(b)).tasks[0].points, null)
      await send(b, { ...attempt, answers: [0, 0, 2, 1] })
      await send(c, attempt)
      const share = { action: 'share', id, enabled: true }
      await send(a, share)
      await send(b, share)
      assert.deepEqual((await group(d)).board, [])
      await send(c, share)
      assert.deepEqual((await group(d)).board, [{ team, participants: 3, average: 92 }])
      assert(!JSON.stringify(await group(d)).includes(code))
      await send(c, { ...share, enabled: false })
      assert.deepEqual((await group(d)).board, [])
    },
  )
  await t.test('Peer answers require consent, stay scoped and can be withdrawn', async () => {
    const post = { action: 'post', topic: 1, parts: [0, 2, 1], consent: true }
    await send(b, { ...post, consent: false }, 400)
    await send(b, { ...post, answer: 'no free text' }, 400)
    const { own } = await send(b, post)
    await send(b, post, 409)
    assert.equal((await group(d)).posts.length, 0)
    const [p] = (await group(a)).posts
    assert.deepEqual(p.parts, post.parts)
    assert.equal(p.alias, undefined)
    const rate = { action: 'rate', id: own.id, strength: 3, tip: 2 }
    await send(d, rate, 403)
    await send(b, rate, 403)
    await send(a, rate)
    await send(a, { ...rate, strength: 0 })
    assert.deepEqual((await group(b)).own.feedback, [{ strength: 0, tip: 2, votes: 1 }])
    await send(a, { action: 'unrate', id: own.id })
    assert.deepEqual((await group(b)).own.feedback, [])
    await send(a, rate)
    await send(b, { action: 'withdraw', id: p.id })
    assert.deepEqual((await group(a)).posts, [])
    await send(b, post)
    await send(a, { ...rate, id: (await group(b)).own.id })
    await call('groups', b, { code: (await call('groups', d)).code })
    assert.equal((await group(b)).own, null)
    assert.deepEqual((await group(a)).posts, [])
    await send(b, post)
    assert.deepEqual((await group(b)).own.feedback, [])
  })
  await t.test(
    'A repeat join preserves membership. Switching or leaving keeps past scores private and final.',
    async () => {
      const previous = await group(c)
      const [{ id }] = previous.tasks
      const attempt = { action: 'attempt', id, answers: [0, 0, 0, 0] }
      await call('groups', c, { code })
      assert.equal((await group(c)).alias, previous.alias)
      await send(c, attempt, 409)
      await send(c, { action: 'share', id, enabled: true })
      for (const change of [{ code: (await call('groups', d)).code }, { leave: true }]) {
        await call('groups', c, change)
        assert.equal((await group(a)).tasks[0].total, 1)
        await call('groups', c, { code })
        const current = await group(c)
        assert.notEqual(current.guard, previous.guard)
        assert.equal(current.tasks[0].locked, true)
        assert.equal(current.tasks[0].points, null)
        assert.equal(current.tasks[0].shared, null)
        assert.equal(current.tasks[0].total, 1)
        await send(c, attempt, 409)
        await send(c, { action: 'share', id, enabled: true }, 409)
      }
    },
  )
  await t.test('Reviewers can update and withdraw feedback beyond the 24 open answers', async () => {
    const { week } = await group(a)
    await q(`INSERT INTO users(id,email,name,password_hash,password_salt,created_at)
      SELECT 'peer'||i, 'peer'||i||'@example.test','Peer','','',now()::text FROM generate_series(1,26) i`)
    await q("INSERT INTO prep_members(member,code,alias) SELECT id,?,id FROM users WHERE id LIKE 'peer%'", [
      code,
    ])
    await q(
      `INSERT INTO league_posts(id,author,alias,week,topic,parts)
      SELECT gen_random_uuid()::text,member,alias,?,1,ARRAY[0,1,2]::smallint[]
      FROM prep_members WHERE member LIKE 'peer%'`,
      [week],
    )
    const { posts } = await group(a)
    assert.equal(posts.length, 24)
    const rate = { action: 'rate', id: posts[0].id, strength: 0, tip: 2 }
    const sent = await send(a, rate)
    assert.equal(sent.posts.filter((p) => p.strength === null).length, 24)
    assert.equal(sent.posts.find((p) => p.id === rate.id).strength, 0)
    const revised = await send(a, { ...rate, strength: 1 })
    assert.equal(revised.posts.find((p) => p.id === rate.id).strength, 1)
    const withdrawn = await send(a, { action: 'unrate', id: rate.id })
    assert.equal(withdrawn.posts.find((p) => p.id === rate.id).strength, null)
  })
  await t.test(
    'An invitation seats exactly one opponent. Results are participant-only and immutable.',
    async () => {
      const enter = async (cookie, data, status) =>
        call('battle', cookie, { guard: (await battle(cookie)).guard, ...data }, status)
      const { match } = await enter(a, { action: 'create' })
      const { room } = match
      assert(match.waiting)
      assert.equal(match.problem, null)
      assert.equal((await battle(c)).match, null)
      await enter(a, { action: 'submit', room, score: 100 }, 409)
      const join = { action: 'join', room }
      const guest = await enter(b, join)
      assert.equal(guest.match.host, false)
      assert.equal(guest.match.problem, (await battle(a)).match.problem)
      await enter(c, join, 409)
      await enter(a, { action: 'cancel', room }, 409)
      const final = { action: 'submit', room, score: 80 }
      await enter(c, final, 409)
      await enter(a, { ...final, code: 'unknown' }, 400)
      await enter(a, { ...final, score: 85 }, 400)
      await enter(a, final)
      await enter(a, final, 409)
      assert.equal((await battle(b)).match.theirs, 80)
      const result = await enter(b, { ...final, score: 100 })
      assert.equal(result.match.finished, true)
      assert.equal((await battle(a)).match.theirs, 100)
      const fresh = (await enter(a, { action: 'create' })).match.room
      await enter(b, { action: 'join', room: fresh })
      await q("UPDATE league_matches SET started=now()-interval '6 minutes' WHERE room=?", [fresh])
      await enter(b, { ...final, room: fresh }, 409)
      assert((await battle(a)).match.finished)
      const invite = (await enter(a, { action: 'create' })).match.room
      await enter(a, { action: 'cancel', room: invite })
      await enter(b, { action: 'join', room: invite }, 409)
    },
  )
})
