import { test } from 'node:test'
import assert from 'node:assert/strict'
import { randomUUID } from 'node:crypto'
import { createHandler } from '../netlify/adapter.mjs'
import { testKeys, linkRequest } from '../server/sandboxLinks.js'
test('Growth dashboard is restricted and cohort & invitation counts match mock completion', async () => {
  delete process.env.PREVIEW_DATABASE_URL
  delete process.env.RAZORPAY_TEST_KEY_ID
  process.env.DATABASE_URL = 'invalid-production-url'
  const handler = createHandler(false)
  async function call(path, cookie = '', body, status = 200) {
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
    assert.equal(res.statusCode, status, path + ' ' + res.body.slice(0, 110))
    assert.match(res.headers['cache-control'], /no-store/)
    return { ...JSON.parse(res.body), cookie: res.headers['set-cookie']?.split(';')[0] }
  }
  const signup = (name, invite) =>
    call('auth/signup', '', { name, email: name + '@example.test', password: randomUUID(), invite }, 201)
  const a = await signup('owner')
  const { invite } = await call('invites', a.cookie)
  const b = await signup('student', invite)
  await call('comparison', '', null, 401)
  await call('admin/growth', b.cookie, null, 403)
  await call('admin/test-checkout', b.cookie, null, 403)
  process.env.ADMIN_USER_IDS = a.user.id
  const { q } = await import('../server/db.js')
  await q("UPDATE users SET created_at=(now()-interval '1 day')::text WHERE id=?", [b.user.id])
  await q(
    `INSERT INTO interviews(id,user_id,created_at,candidate_name,role,level,experience_years,skills,status,overall_score,cv_text) VALUES('mock',?,now()::text,'Private Name','student','beginner',0,'[]','completed',80,'private cv')`,
    [b.user.id],
  )
  await q(
    `INSERT INTO questions(id,interview_id,position,template_id,skill,topic,prompt,concepts,refs,stretch,answer,score) VALUES('row','mock',0,'demo','sql','x','private prompt','[]','[]','','private answer',8)`,
  )
  const reports = await call('comparison', b.cookie)
  assert.equal(reports.interviews[0].skills.sql[0], 8)
  assert.doesNotMatch(JSON.stringify(reports), /private/i)
  assert.deepEqual((await call('comparison', a.cookie)).interviews, [])
  const stats = await call('admin/growth', a.cookie)
  assert.equal(stats.accounts.signups, 1)
  assert.equal(stats.accounts.converted, 1)
  assert.equal(stats.accounts.referred, 1)
  const { joined, activated } = await call('invites', a.cookie)
  assert.equal(joined, 1)
  assert.equal(activated, 1)
  assert.equal((await call('admin/test-checkout', a.cookie)).enabled, false)
  await call('admin/test-checkout', a.cookie, { action: 'create' }, 409)
})
test('Only Razorpay test credentials are allowed and settlement is verified from the provider', async () => {
  const keys = (id) => testKeys({ RAZORPAY_TEST_KEY_ID: id, RAZORPAY_TEST_KEY_SECRET: 'unit-test' })
  assert.equal(keys('rzp_live_placeholder'), null)
  assert.equal(testKeys({}), null)
  const k = keys('rzp_test_placeholder')
  let payment
  const create = await linkRequest(k, { action: 'create', product: 'company' }, 'admin', async (url, o) => {
    payment = { ...JSON.parse(o.body), short_url: 'https://rzp.io/i/demo', id: 'plink_test1' }
    assert.equal(payment.amount, 4900)
    assert.equal(payment.accept_partial, false)
    assert.equal(payment.customer, undefined)
    return { ok: true, json: async () => payment }
  })
  const check = (amount, patch = {}, who = 'admin') =>
    linkRequest(k, { ...create, action: 'check', ...patch }, who, async (url, o) => {
      assert.equal(o.method, 'GET')
      return { ok: true, json: async () => ({ ...payment, status: 'paid', amount_paid: amount }) }
    })
  assert.equal((await check(4900)).verified, true)
  assert.equal((await check(49)).verified, false)
  await assert.rejects(check(4900, { id: 'plink_other' }))
  await assert.rejects(check(4900, {}, 'another session'))
  await assert.rejects(check(4900, { product: 'report' }))
})
