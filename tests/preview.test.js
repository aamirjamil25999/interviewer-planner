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
})
