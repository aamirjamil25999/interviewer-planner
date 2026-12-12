import test from 'node:test'
import assert from 'node:assert/strict'
import { createHandler } from '../netlify/adapter.mjs'
import { publishing } from '../client/publishing.js'

test('Netlify preview never verifies ads or uses production accounts', async () => {
  const site = {
    SITE_ENV: 'preview', SITE_URL: 'https://example.test',
    COMMERCIAL_HOSTING_CONFIRMED: 'yes', ADSENSE_CLIENT: 'ca-pub-1234567890123456',
  }
  assert.equal(publishing(site).adsTxt, '')
  assert.ok(publishing({ ...site, SITE_ENV: 'production' }).adsTxt)
  delete process.env.PREVIEW_DATABASE_URL
  process.env.DATABASE_URL = 'invalid-production-url'
  const handler = createHandler(false)
  const call = (path, headers = {}, body) => handler({
    path, httpMethod: body ? 'POST' : 'GET', headers: { host: 'preview.example', ...headers },
    body: body && JSON.stringify(body),
  }, {})
  for (const path of ['/api/health', '/.netlify/functions/api/health']) {
    const result = await call(path)
    assert.equal(result.statusCode, 200)
    assert.equal(JSON.parse(result.body).temporary, true)
    assert.equal(JSON.parse(result.body).ai, false)
  }
  assert.equal((await call('/api/interviews', { origin: 'https://other.example' }, {})).statusCode, 403)
  const mock = await call('/api/interviews', {
    origin: 'https://preview.example', 'content-type': 'application/json',
  }, { candidateName:'Demo',role:'Developer',level:'beginner',goal:'job',experienceId:'1',skills:['javascript'],round:'technical' })
  assert.equal(mock.statusCode, 201)
  const cookie = mock.headers['set-cookie'] ?? mock.multiValueHeaders['set-cookie']?.[0]
  assert.match(cookie, /HttpOnly/)
  assert.match(cookie, /Secure/)
  const path = '/api/interviews/' + JSON.parse(mock.body).id
  assert.equal((await call(path)).statusCode, 404)
  assert.equal((await call(path, { cookie: cookie.split(';')[0] })).statusCode, 200)
})
