import test from 'node:test'
import assert from 'node:assert/strict'
process.env.PLANNER_NETLIFY = 'preview'
delete process.env.PREVIEW_DATABASE_URL
process.env.DATABASE_URL = 'no-production-db'
const { growthContestRoutes, contestWeek, weeklyPaper } = await import('../server/growthContest.js')
const { ready, q, one, temporary } = await import('../server/db.js')
const opens = Date.parse('2026-12-19T19:00:00+05:30')

test('Saturday contest opens and closes on India time, with five valid prompts in each edition', () => {
  const slot = contestWeek(opens)
  assert.equal(contestWeek(opens - 1).live, false)
  assert.equal(slot.live, true)
  assert.equal(slot.opens, opens)
  assert.equal(slot.next, opens + 7 * 86400000)
  assert.equal(contestWeek(opens + 3600000 - 1).live, true)
  assert.equal(contestWeek(opens + 3600000).live, false)
  assert.equal(contestWeek(slot.next).number, slot.number + 1)
  for (let i = 0; i < 300; i++) {
    const paper = weeklyPaper(slot.number + i)
    assert.equal(paper.length, 5)
    assert.equal(new Set(paper.map((q) => q.prompt)).size, 5)
    for (const { options, key, why } of paper) {
      assert.equal(new Set(options).size, 3)
      assert.ok(options[key] && why)
    }
  }
})

test('server times entries, locks scores, shares only explicit choices and expires the board', async (t) => {
  assert.equal(temporary, true)
  await ready()
  const routes = {}
  const api = Object.fromEntries(
    ['get', 'post'].map((method) => [method, (path, fn) => (routes[method + path] = fn)]),
  )
  growthContestRoutes(
    api,
    {
      currentUser: (req) => req.session,
      requireUser: (req, res) => {
        if (!req.session) res.status(401).json({})
        return req.session
      },
    },
    () => now,
  )
  const request = async (user, body, status = 200) => {
    const session = user ? { row: { id: user }, token: 'session-' + user } : null
    const res = {
      code: 200,
      status(code) {
        this.code = code
        return this
      },
      json(data) {
        this.data = data
      },
    }
    await routes[(body ? 'post' : 'get') + '/api/live-contest']({ session, body }, res)
    assert.equal(res.code, status)
    return res.data
  }
  for (const id of ['amy', 'bob'])
    await q('INSERT INTO users(id,email,name,password_hash,password_salt,created_at) VALUES(?,?,?,?,?,?)', [
      id,
      id + '@example.test',
      id,
      'x',
      'x',
      'sample',
    ])
  let now = opens - 1000

  const amy = await request('amy')
  const edition = contestWeek(opens).number
  const start = { guard: amy.guard, action: 'start', edition }
  await request('amy', { ...start, edition: amy.number }, 409)
  now = opens
  await request(null, start, 401)
  await request('bob', start, 409)
  await request('amy', { ...start, score: 5 }, 400)
  const a = await request('amy', start)
  assert.equal(a.active.questions.length, 5)
  assert.equal(a.active.deadline, opens + 300000)
  assert.deepEqual(Object.keys(a.active.questions[0]).sort(), ['options', 'prompt'])
  now += 10000
  assert.deepEqual((await request('amy', start)).active, a.active)
  const answers = (await one('SELECT paper FROM weekly_rounds WHERE member=?', ['amy'])).paper.map(
    (row) => row.key,
  )
  const finish = { ...start, action: 'finish', answers }
  await request('amy', { ...finish, answers: [0] }, 400)
  await request('amy', { ...finish, score: 5 }, 400)
  const done = await request('amy', finish)
  assert.equal(done.result.score, 5)
  assert.equal(done.review, undefined)
  await request('amy', finish, 409)
  assert.deepEqual((await request(null)).board, [])
  const show = { ...start, action: 'visibility', publish: true }
  await request('amy', { ...show, alias: 'real-name' }, 400)
  await request('amy', show)
  const publicView = await request(null)
  assert.deepEqual(publicView.board, [{ alias: done.result.alias, score: 5 }])
  assert.doesNotMatch(JSON.stringify(publicView), /amy|session-|guard|questions|review|result|deadline/)
  await request('amy', { ...show, publish: false })
  assert.deepEqual((await request(null)).board, [])
  await request('amy', show)
  now = opens + 3600000 - 22000
  const late = { ...start, guard: (await request('bob')).guard }
  const b = await request('bob', late)
  assert.equal(b.active.deadline, opens + 3600000)
  now = b.active.deadline
  await request('bob', { ...late, action: 'finish', answers }, 409)
  assert.equal((await request('bob')).expired, true)
  assert.equal((await request('amy')).review.length, 5)
  now = a.next
  assert.deepEqual((await request(null)).board, [])
  await request('amy', show, 409)
  const next = await request('amy', { ...start, edition: edition + 1 })
  assert.ok(next.active)
  assert.equal(next.result, undefined)
  assert.equal((await one('SELECT published FROM weekly_rounds WHERE member=?', ['amy'])).published, false)
  await q('DELETE FROM users WHERE id=?', ['amy'])
  assert.equal(await one('SELECT * FROM weekly_rounds WHERE member=?', ['amy']), null)
})
