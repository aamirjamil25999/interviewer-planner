import { test } from 'node:test'
import assert from 'node:assert/strict'
import { once } from 'node:events'
import { randomUUID } from 'node:crypto'

test('isolated preview sessions and write protections', async (t) => {
  // Always use a disposable store, even on developer machines with a local .env.
  Object.assign(process.env, {
    VERCEL_ENV: 'preview',
    VERCEL: '1',
    PREVIEW_DATABASE_URL: '',
    DATABASE_URL: 'ignored',
    ADMIN_USER_IDS: '',
    ADMIN_EMAILS: 'reserved@example.test',
  })
  const { default: app } = await import('../server/index.js')
  const http = app.listen(0, '127.0.0.1')
  await once(http, 'listening')
  t.after(() => http.close())
  const host = '127.0.0.1:' + http.address().port
  async function request(path, body, status, headers = {}) {
    const response = await fetch('http://' + host + '/api/' + path, {
      method: body ? 'POST' : 'GET',
      headers: { origin: 'https://' + host, 'content-type': 'application/json', ...headers },
      body: body ? JSON.stringify(body) : undefined,
    })
    assert.equal(response.status, status, path)
    assert.match(response.headers.get('cache-control'), /no-store/)
    return { data: await response.json(), cookie: response.headers.get('set-cookie') }
  }
  assert.equal((await request('health', null, 200)).data.temporary, true)
  assert.equal((await request('auth/me', null, 200)).data.user, null)
  const count = (event) =>
    fetch('http://' + host + '/api/activity', {
      method: 'POST',
      headers: { origin: 'https://' + host, 'content-type': 'application/json' },
      body: JSON.stringify(event),
    })
  assert.equal((await count({ event: 'guide_answered' })).status, 204)
  assert.equal((await count({ event: 'sql_pass', text: 'extra' })).status, 400)
  assert.equal((await count({ event: 'unregistered' })).status, 400)
  for (const source of (await import('../client/src/prep/privacy.mjs')).channels)
    assert.equal((await count({ event: 'source_' + source })).status, 204)
  assert.equal((await count({ event: 'source_person' })).status, 400)
  assert.equal((await count({ event: 'source_search', query: 'example' })).status, 400)
  const payload = {
    candidateName: 'Demo',
    role: 'Developer',
    level: 'beginner',
    goal: 'job',
    experienceId: '1',
    skills: ['javascript'],
    round: 'technical',
  }
  await request('interviews', payload, 403, { origin: 'https://different.example' })
  await request('interviews', payload, 415, { 'content-type': 'text/plain' })
  await request('cv', { filename: 'example.pdf', data: 'dGVzdA==' }, 422)
  const { data, cookie } = await request('interviews', payload, 201)
  for (const attr of ['HttpOnly', 'Secure', 'SameSite=Lax']) assert(cookie.includes(attr))
  const owner = { cookie: cookie.split(';')[0] }
  const path = 'interviews/' + data.id
  await request(path, null, 404)
  await request(path, null, 200, owner)
  const answer = { questionId: data.questions[0].id, unknown: true }
  await request(path + '/answers', answer, 404)
  await request(path + '/answers', answer, 200, owner)
  await request(path + '/answers', answer, 409, owner)
  const registration = { email: 'demo@example.test', name: 'Demo', password: randomUUID() }
  await request('auth/signup', { ...registration, email: 'reserved@example.test' }, 409)
  const account = await request('auth/signup', registration, 201)
  assert.equal(account.data.user.admin, false)
  const session = { cookie: account.cookie.split(';')[0] }
  await request('admin/users', null, 403, session)
  await request('auth/logout', {}, 200, session)
  assert.equal((await request('auth/me', null, 200, session)).data.user, null)
  const login = await request('auth/login', registration, 200)
  assert.equal(login.data.user.email, registration.email)

  const active = { cookie: login.cookie.split(';')[0] }
  const second = await request('auth/login', registration, 200)
  await request('auth/revoke-others', {}, 200, active)
  assert.equal(
    (await request('auth/me', null, 200, { cookie: second.cookie.split(';')[0] })).data.user,
    null,
  )
  assert.equal((await request('auth/me', null, 200, active)).data.user.id, login.data.user.id)
  await request('auth/send-link', { purpose: 'verify' }, 503, active)
  await request('contest', null, 401)
  await request('contest', { action: 'share', score: 75 }, 403, active)
  await request('groups', { create: true }, 200, active)
  const group = (await request('groups', null, 200, active)).data
  const { alias, week, rows } = (await request('contest', null, 200, active)).data
  assert.deepEqual(rows, [])
  const publish = { alias, week, action: 'share', score: 75 }
  await request('contest', { ...publish, score: 101 }, 403, active)
  const shared = (await request('contest', publish, 200, active)).data.rows
  assert.deepEqual(shared, [{ alias, score: 75, position: 1 }])
  assert.deepEqual(
    (await request('contest', { ...publish, score: 30 }, 200, active)).data.rows,
    shared,
  )
  const peer = await request('auth/signup', { ...registration, email: 'other@example.test' }, 201)
  const peerSession = { cookie: peer.cookie.split(';')[0] }
  await request('groups', { create: true }, 200, peerSession)
  assert.deepEqual((await request('contest', null, 200, peerSession)).data.rows, [])
  await request('groups', { code: group.code }, 200, peerSession)
  assert.deepEqual((await request('contest', null, 200, peerSession)).data.rows, shared)
  await request('contest', { alias, week, action: 'remove' }, 200, active)
  assert.deepEqual((await request('contest', null, 200, peerSession)).data.rows, [])
  await request('contest', publish, 200, active)
  await request('groups', { leave: true }, 200, active)
  assert.deepEqual((await request('contest', null, 200, peerSession)).data.rows, [])
  const { issue, redeem } = await import('../server/account.js')
  let link
  const fake = async (address, purpose, token) => {
    link = token
  }
  await issue(login.data.user, 'verify', fake)
  assert(link)
  assert.equal(await redeem(link, 'verify', '', 'other'), false)
  assert.equal(await redeem(link, 'verify', '', login.data.user.id), true)
  assert.equal((await request('auth/me', null, 200, active)).data.user.verified, true)
  await issue(login.data.user, 'reset', fake)
  const password = randomUUID()
  assert.equal(await redeem(link, 'reset', password), true)
  assert.equal(await redeem(link, 'reset', password), false)
  assert.equal((await request('auth/me', null, 200, active)).data.user, null)
  await request('auth/login', { ...registration, password }, 200)
})
