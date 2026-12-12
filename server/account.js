import { isPreview } from './runtime.js'
import { q, one, withTx, findUserByEmail } from './db.js'
import { hashPassword, hashToken, sessionToken } from './passwords.js'

export function mailReady(env = process.env) {
  return (
    !isPreview(env) &&
    env.ENABLE_ACCOUNT_MAIL === 'true' &&
    /^https:\/\/[a-z0-9.-]+$/i.test(env.SITE_URL || '') &&
    ['SMTP_HOST', 'SMTP_USER', 'SMTP_PASSWORD', 'MAIL_FROM'].every((k) => !!env[k])
  )
}
async function deliver(address, purpose, token) {
  const { createTransport } = await import('nodemailer')
  const port = Number(process.env.SMTP_PORT || 465)
  const smtp = createTransport({
    host: process.env.SMTP_HOST,
    port,
    secure: port === 465,
    requireTLS: true,
    connectionTimeout: 7000,
    socketTimeout: 10000,
    auth: { user: process.env.SMTP_USER, pass: process.env.SMTP_PASSWORD },
  })
  const task = purpose === 'reset' ? 'Reset your password' : 'Verify your email'
  const url = process.env.SITE_URL + '/account-security#' + purpose + '=' + token
  await smtp.sendMail({
    from: process.env.MAIL_FROM,
    to: [{ address, name: '' }],
    subject: task + ' · Interviewer Planner',
    text:
      task +
      ' using this link within 20 minutes.\n\n' +
      url +
      '\n\nIf you did not request this, ignore this message.',
  })
}
export async function issue(user, purpose, send = deliver) {
  const token = sessionToken()
  const result = await q(
    `INSERT INTO account_links(member,purpose,digest,expires_at)
 VALUES(?,?,?,now()+interval '20 minutes')
 ON CONFLICT(member,purpose) DO UPDATE SET digest=excluded.digest,expires_at=excluded.expires_at
 WHERE account_links.expires_at<now()+interval '18 minutes'`,
    [user.id, purpose, hashToken(token)],
  )
  if (result.rowCount) await send(user.email, purpose, token)
}
export async function redeem(token, purpose, password, member) {
  if (!/^[a-f0-9]{64}$/.test(token) || !['verify', 'reset'].includes(purpose)) return false
  if (purpose === 'reset' && (password.length < 8 || password.length > 256)) return false
  const credentials = purpose === 'reset' ? await hashPassword(password) : null
  return withTx(async (query) => {
    const { rows } = await query(
      'DELETE FROM account_links WHERE digest=? AND purpose=? AND expires_at>now()' +
        (purpose === 'verify' ? ' AND member=?' : '') +
        ' RETURNING member',
      purpose === 'verify' ? [hashToken(token), purpose, member] : [hashToken(token), purpose],
    )
    const id = rows[0]?.member
    if (!id) return false
    if (credentials) {
      await query('UPDATE users SET password_hash=?,password_salt=? WHERE id=?', [
        credentials.hash,
        credentials.salt,
        id,
      ])
      await query('DELETE FROM sessions WHERE user_id=?', [id])
    } else await query('UPDATE users SET verified_at=now() WHERE id=?', [id])
    return true
  })
}
export function accountRoutes(api, { requireUser, clearSession }) {
  api.get('/api/auth/settings', async (req, res) => {
    res.json({ mail: mailReady() })
  })
  api.post('/api/auth/revoke-others', async (req, res) => {
    const session = await requireUser(req, res)
    if (!session) return
    await q('DELETE FROM sessions WHERE user_id=? AND token_hash<>?', [
      session.row.id,
      hashToken(session.token),
    ])
    res.json({ ok: true })
  })
  api.post('/api/auth/send-link', async (req, res) => {
    if (!mailReady())
      return res.status(503).json({ error: 'Email delivery is disabled on this installation.' })
    const purpose = req.body.purpose
    if (purpose === 'verify') {
      const session = await requireUser(req, res)
      if (!session) return
      if (!session.row.verified_at) await issue(session.row, 'verify')
    } else if (purpose === 'reset') {
      const email = String(req.body.email || '')
        .trim()
        .toLowerCase()
      const user = email.length <= 254 && (await findUserByEmail(email))
      if (user) await issue(user, 'reset').catch(() => {})
    } else return res.status(400).json({ error: 'Choose a valid action.' })
    res.json({ ok: true })
  })
  api.post('/api/auth/use-link', async (req, res) => {
    if (!mailReady()) return res.status(503).json({ error: 'Email delivery is disabled.' })
    const { purpose, token } = req.body
    const session = purpose === 'verify' ? await requireUser(req, res) : null
    if (purpose === 'verify' && !session) return
    const ok = await redeem(
      String(token || ''),
      purpose,
      String(req.body.password || ''),
      session?.row.id,
    )
    if (!ok) return res.status(400).json({ error: 'Invalid or expired link. Request a new link.' })
    if (purpose === 'reset') clearSession(res)
    res.json({ ok: true })
  })
}
