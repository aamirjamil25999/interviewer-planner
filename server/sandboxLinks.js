// Free pilot. No live keys, public checkout, payment data or customer notifications.
import { createHmac, randomBytes } from 'node:crypto'
import { hashToken } from './passwords.js'
const prices = { company: 4900, report: 2900, pro: 9900 }
const host = 'https://api.razorpay.com/v1/payment_links'
const tag = (token, id) =>
  createHmac('sha256', token)
    .update('test-link:' + id)
    .digest('hex')
export function testKeys(env) {
  const id = env.RAZORPAY_TEST_KEY_ID
  const secret = env.RAZORPAY_TEST_KEY_SECRET
  return /^rzp_test_[a-zA-Z0-9]+$/.test(id || '') && secret
    ? Buffer.from(id + ':' + secret).toString('base64')
    : null
}
export async function linkRequest(keys, body, token, send = fetch) {
  if (!keys || !Object.hasOwn(prices, body.product) || typeof body.product !== 'string')
    throw Error('Invalid configuration')
  const checking = body.action === 'check'
  const ref = checking ? body.reference : randomBytes(12).toString('hex')
  if (
    checking &&
    (!/^plink_[a-zA-Z0-9]{1,64}$/.test(body.id) ||
      !/^[0-9a-f]{24}$/.test(ref) ||
      body.signature !== tag(token, [body.product, ref, body.id].join(':')))
  )
    throw Error('Unknown payment')
  if (!checking && body.action !== 'create') throw Error('Invalid action')
  const amount = prices[body.product]
  const res = await send(host + (checking ? '/' + body.id : ''), {
    method: checking ? 'GET' : 'POST',
    redirect: 'error',
    signal: AbortSignal.timeout(6500),
    headers: { Authorization: 'Basic ' + keys, 'Content-Type': 'application/json' },
    body: checking
      ? undefined
      : JSON.stringify({
          amount,
          currency: 'INR',
          reference_id: ref,
          description: 'InterviewPlanner test • ' + body.product,
          accept_partial: false,
          notify: { sms: false, email: false },
          reminder_enable: false,
          expire_by: Math.floor(Date.now() / 1000) + 1800,
        }),
  })
  if (!res.ok) throw Error('Gateway unavailable')
  const row = await res.json()
  if (
    row.reference_id !== ref ||
    row.amount !== amount ||
    row.currency !== 'INR' ||
    !/^plink_[a-zA-Z0-9]{1,64}$/.test(row.id) ||
    (checking && row.id !== body.id)
  )
    throw Error('Mismatched response')
  if (checking) return { verified: row.status === 'paid' && row.amount_paid === amount, status: row.status }
  const url = new URL(row.short_url)
  if (
    !['https://rzp.io', 'https://rzp.io.in', 'https://razorpay.com'].includes(url.origin) ||
    url.username ||
    url.password
  )
    throw Error('Unknown link')
  return {
    id: row.id,
    reference: ref,
    product: body.product,
    url: url.href,
    signature: tag(token, [body.product, ref, row.id].join(':')),
  }
}
export function sandboxRoutes(api, { requireUser, publicUser }) {
  for (const method of ['get', 'post'])
    api[method]('/api/admin/test-checkout', async (req, res) => {
      const s = await requireUser(req, res)
      if (!s) return
      if (!publicUser(s.row).admin) return res.status(403).json({ error: 'Admin access required.' })
      const guard = hashToken('test-checkout:' + s.token)
      const keys = testKeys(process.env)
      if (method === 'get') return res.json({ enabled: !!keys, guard })
      if (!keys) return res.status(409).json({ error: 'Payment testing is not configured.' })
      if (req.body?.guard !== guard) return res.status(403).json({ error: 'Refresh the admin page.' })
      try {
        res.json(await linkRequest(keys, req.body, s.token))
      } catch {
        res.status(502).json({ error: 'Unable to verify this test request. Check the sandbox settings.' })
      }
    })
}
