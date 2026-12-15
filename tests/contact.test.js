import { test } from 'node:test'
import assert from 'node:assert/strict'
import { randomUUID } from 'node:crypto'
import { createHandler } from '../netlify/adapter.mjs'

delete process.env.PREVIEW_DATABASE_URL
process.env.DATABASE_URL = 'unused-production-url'
process.env.ADMIN_USER_IDS = ''
process.env.VITE_CONTACT_EMAIL = 'help@example.test'
process.env.VITE_CONTACT_PHONE = 'invalid'
const handler = createHandler(false)
const { q, one, temporary } = await import('../server/db.js')
assert.equal(temporary, true)

let client = 0
async function request(
  path,
  { body, cookie = '', query, origin = 'https://preview.example', ip } = {},
  status = 200,
) {
  const result = await handler(
    {
      path: '/api/' + path,
      httpMethod: body ? 'POST' : 'GET',
      headers: {
        host: 'preview.example',
        cookie,
        origin,
        'content-type': 'application/json',
        'x-nf-client-connection-ip': ip || '192.0.2.' + ++client,
      },
      queryStringParameters: query,
      body: body && JSON.stringify(body),
    },
    {},
  )
  assert.equal(result.statusCode, status, path + ' ' + result.body.slice(0, 100))
  assert.match(result.headers['cache-control'], /no-store/)
  return { data: JSON.parse(result.body), cookie: result.headers['set-cookie']?.split(';')[0] }
}

const sample = {
  name: ' Student ',
  email: 'Student+guide@example.test ',
  topic: 'practice',
  message: "Can you help me with SQL's LEFT JOIN?\nI need an example.",
  website: '',
}
const post = (patch = {}, status = 201, options = {}) =>
  request('contact', { body: { ...sample, ...patch }, ...options }, status)
const signUp = (name) =>
  request('auth/signup', { body: { name, email: name + '@example.test', password: randomUUID() } }, 201)

test('Guest and account messages are private, validated and limited, with contact details controlled by admins', async (t) => {
  const admin = await signUp('Owner')
  const student = await signUp('Learner')
  process.env.ADMIN_USER_IDS = admin.data.user.id
  const inbox = async (query, status = 200) =>
    (await request('admin/contact', { cookie: admin.cookie, query }, status)).data
  const details = async () => (await request('contact/details')).data

  await t.test(
    'Contact details expose only explicitly public values and support clearing both fields',
    async () => {
      assert.deepEqual(await details(), { phone: '', email: 'help@example.test' })
      const { guard } = await inbox()
      const publish = (fields, status = 200) =>
        request('admin/contact/details', { cookie: admin.cookie, body: { guard, ...fields } }, status)
      await publish({ phone: '123456', email: '' }, 400)
      await publish({ phone: '', email: 'wrong-email' }, 400)
      await publish({ phone: '', email: '', guard: 'expired' }, 403)
      await request(
        'admin/contact/details',
        { cookie: student.cookie, body: { guard, phone: '', email: '' } },
        403,
      )
      await request('admin/contact/details', { body: { guard, phone: '', email: '' } }, 401)
      const { data } = await publish({ phone: '+1 (202) 555-0134', email: ' Study@Example.test ' })
      assert.deepEqual(data, { phone: '+12025550134', email: 'study@example.test' })
      assert.deepEqual(await details(), data)
      await publish({ phone: '', email: '' })
      assert.deepEqual(await details(), { phone: '', email: '' })
    },
  )
  await t.test(
    'Input errors, extra fields, cross-site posts and honeypot content do not reach the inbox',
    async () => {
      for (const invalid of [
        { email: 'missing-at.test' },
        { email: 'abc@example.test\r\nbcc:more@test.com' },
        { name: ' ' },
        { name: ['Name'] },
        { topic: 'bad' },
        { topic: ['account'] },
        { message: 'too short' },
        { message: 'x'.repeat(3001) },
        { message: 'hidden chars\u0000' },
        { reference: 'not-a-uuid' },
        { status: 'read' },
        { phone: '+12025550134' },
      ])
        await post(invalid, 400)
      await post({}, 403, { origin: 'https://other.example' })
      assert.deepEqual((await post({ website: 'filled by robot' })).data, { ok: true })
      assert.equal((await inbox()).counts.all, 0)
    },
  )
  await t.test(
    'Repeated requests insert once, limits cap address and network bursts, and no private input is echoed',
    async () => {
      const results = await Promise.all([post(), post({ email: 'student+guide@example.test' })])
      for (const r of results) assert.deepEqual(r.data, { ok: true })
      assert.equal((await inbox()).counts.all, 1)
      const reference = randomUUID()
      await post({ topic: 'bug', reference }, 201, { cookie: student.cookie })
      await post({ topic: 'account' })
      await post({ topic: 'feedback' }, 429)
      const rows = (await inbox()).rows
      assert.equal(rows.length, 3)
      assert.equal(rows.find((r) => r.topic === 'bug').reference, reference)
      assert.ok(
        rows.every(
          (r) =>
            r.email === 'student+guide@example.test' &&
            r.name === 'Student' &&
            r.message === sample.message &&
            r.status === 'new',
        ),
      )
      for (let i = 0; i < 6; i++)
        await post({ email: 'burst' + i + '@example.test' }, i < 5 ? 201 : 429, { ip: '198.51.100.8' })
      assert.deepEqual(await details(), { phone: '', email: '' })
    },
  )
  await t.test('Only an administrator with the current session guard can update messages', async () => {
    await request('admin/contact', {}, 401)
    await request('admin/contact', { cookie: student.cookie }, 403)
    const { guard, rows } = await inbox()
    const alert = 'admin/contact/test-alert'
    await request(alert, { body: { guard } }, 401)
    await request(alert, { cookie: student.cookie, body: { guard } }, 403)
    await request(alert, { cookie: admin.cookie, body: { guard: 'wrong' } }, 403)
    await request(alert, { cookie: admin.cookie, body: { guard } }, 503)
    const id = rows[0].id
    const change = (status, expected = 200, extra = {}) =>
      request('admin/contact', { cookie: admin.cookie, body: { guard, id, status, ...extra } }, expected)
    await request('admin/contact', { cookie: student.cookie, body: { guard, id, status: 'read' } }, 403)
    await change('read', 403, { guard: 'wrong' })
    await change('private', 400)
    await change('read', 404, { id: randomUUID() })
    await change('read')
    assert.equal((await inbox({ status: 'read' })).counts.read, 1)
    await change('resolved')
    const resolved = await inbox({ status: 'resolved' })
    assert.equal(resolved.rows.length, 1)
    assert.equal(resolved.rows[0].id, id)
    assert.ok(Date.parse(resolved.rows[0].updatedAt) >= Date.parse(resolved.rows[0].createdAt))
    await change('new')
    assert.equal((await inbox()).counts.resolved, 0)
  })
  await t.test('Pagination and expiry work with the temporary SQL database', async () => {
    for (let i = 0; i < 4; i++) await post({ email: 'more' + i + '@example.test' })
    const first = await inbox(),
      last = await inbox({ page: '2' })
    assert.equal(first.counts.all, 12)
    assert.equal(first.rows.length, 10)
    assert.equal(first.pages, 2)
    assert.equal(last.page, 2)
    assert.equal(last.rows.length, 2)
    assert.equal(new Set([...first.rows, ...last.rows].map((r) => r.id)).size, 12)
    await inbox({ page: '-1' }, 400)
    await inbox({ status: 'expired' }, 400)
    await q("UPDATE support_messages SET created_at=now()-interval '91 days' WHERE id=?", [first.rows[0].id])
    assert.equal((await inbox()).counts.all, 11)
    await q("UPDATE support_messages SET created_at=now()-interval '91 days'")
    await post()
    assert.equal((await one('SELECT count(*)::int AS n FROM support_messages')).n, 1)
  })
})
