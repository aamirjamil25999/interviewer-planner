import { notifyInbox } from './inboxAlert.js'
import { randomUUID } from 'node:crypto'
import { one, many, q, withTx } from './db.js'
import { hashToken } from './passwords.js'

const topics = new Set(['practice', 'account', 'bug', 'feedback', 'campus', 'other'])
const states = new Set(['new', 'read', 'resolved'])
const uuid = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i
const pageSize = 10

let setup
function initialise() {
  return (setup ??= withTx(async (query) => {
    await query('SELECT pg_advisory_xact_lock(7572479)')
    const installed = await query(
      "SELECT to_regclass('support_messages') AS messages, to_regclass('public_contact') AS details",
    )
    if (!installed.rows[0].messages) {
      await query(`CREATE TABLE support_messages (
        id UUID PRIMARY KEY,
        name TEXT NOT NULL, email TEXT NOT NULL, topic TEXT NOT NULL, message TEXT NOT NULL,
        reference UUID,
        status TEXT NOT NULL DEFAULT 'new' CHECK (status IN ('new','read','resolved')),
        created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
        updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
      )`)
      await query('CREATE INDEX support_recent ON support_messages(created_at DESC, id DESC)')
      await query('CREATE INDEX support_sender ON support_messages(email, created_at DESC)')
    }
    if (!installed.rows[0].details) {
      await query(`CREATE TABLE public_contact (
        singleton BOOLEAN PRIMARY KEY CHECK (singleton),
        phone TEXT NOT NULL, email TEXT NOT NULL
      )`)
    }
  }).catch((error) => {
    setup = null
    throw error
  }))
}

// A warm function also limits bursts across different addresses. This hash never goes to the DB.
const bursts = new Map()
function tooMany(req) {
  const ip =
    (process.env.PLANNER_NETLIFY && req.get('x-nf-client-connection-ip')) ||
    (process.env.VERCEL && req.get('x-real-ip')) ||
    req.socket.remoteAddress
  const key = hashToken('support:' + ip)
  const record = bursts.get(key)
  if (record && record.until > Date.now()) return ++record.n > 5
  if (bursts.size >= 5000) return true
  const next = { n: 1, until: Date.now() + 60000 }
  bursts.set(key, next)
  setTimeout(() => {
    if (bursts.get(key) === next) bursts.delete(key)
  }, 60000).unref()
  return false
}

function emailAddress(input) {
  if (typeof input !== 'string') return null
  const email = input.trim().toLowerCase()
  if (!email) return ''
  if (email.length > 254 || email.includes('..')) return null
  const [local, domain, extra] = email.split('@')
  if (extra != null || !domain?.includes('.') || !local || local.length > 64) return null
  if (local.startsWith('.') || local.endsWith('.') || !/^[a-z0-9._'+-]+$/.test(local)) return null
  if (!domain.split('.').every((part) => /^[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?$/.test(part)))
    return null
  return email
}

function phoneNumber(input) {
  if (typeof input !== 'string' || input.length > 50) return null
  if (!input.trim()) return ''
  const phone = input.replace(/[\s()-]/g, '')
  return /^\+[1-9]\d{7,14}$/.test(phone) ? phone : null
}

function validate(body) {
  if (
    !body ||
    Object.keys(body).some(
      (k) => !['name', 'email', 'topic', 'message', 'website', 'reference'].includes(k),
    )
  )
    return { error: 'Check your contact details.' }
  const name = typeof body.name === 'string' ? body.name.trim() : ''
  const email = emailAddress(body.email)
  const message =
    typeof body.message === 'string' ? body.message.trim().replace(/\r\n?/g, '\n') : ''
  const reference = body.reference === '' || body.reference == null ? null : body.reference
  if (name.length < 2 || name.length > 80 || /[\p{Cc}<>]/u.test(name))
    return { error: 'Enter a name with 2 to 80 characters.' }
  if (!email) return { error: 'Enter a valid email for the reply.' }
  if (!topics.has(body.topic)) return { error: 'Choose a topic.' }
  if (message.length < 10 || message.length > 3000 || /[\x00-\x08\x0b-\x1f\x7f-\x9f]/.test(message))
    return { error: 'Write a message with 10 to 3,000 characters.' }
  if (reference !== null && (typeof reference !== 'string' || !uuid.test(reference)))
    return { error: 'Invalid post reference. Open Contact again.' }
  return { name, email, topic: body.topic, message, reference }
}

// Purge on submissions and inbox operations. The 90 days run from receipt, even if reopened.
const expiry = "DELETE FROM support_messages WHERE created_at < now() - interval '90 days'"
async function save({ name, email, topic, message, reference }) {
  return withTx(async (query) => {
    // Serialise per address across workers. A repeated submission should have a single receipt.
    await query('SELECT pg_advisory_xact_lock(7572479, hashtext(?))', [email])
    await query(expiry)
    const { rows } = await query(
      `SELECT count(*)::int AS total,
      bool_or(topic=? AND message=? AND reference IS NOT DISTINCT FROM ?::uuid
        AND created_at > now()-interval '10 minutes') AS duplicate
      FROM support_messages WHERE email=? AND created_at > now()-interval '1 hour'`,
      [topic, message, reference, email],
    )
    if (rows[0].duplicate) return 'duplicate'
    if (rows[0].total >= 3) return false
    await query(
      'INSERT INTO support_messages(id,name,email,topic,message,reference) VALUES (?,?,?,?,?,?)',
      [randomUUID(), name, email, topic, message, reference],
    )
    return true
  })
}

async function inbox(query, guard) {
  const { status = 'all', page = '1' } = query
  if (
    (status !== 'all' && !states.has(status)) ||
    typeof page !== 'string' ||
    !/^[1-9]\d{0,6}$/.test(page)
  )
    return { error: 'Choose a valid inbox page and filter.' }
  await q(expiry)
  const counts = await one(`SELECT count(*)::int AS "all",
    count(*) FILTER (WHERE status='new')::int AS "new",
    count(*) FILTER (WHERE status='read')::int AS "read",
    count(*) FILTER (WHERE status='resolved')::int AS resolved FROM support_messages`)
  const pages = Math.max(1, Math.ceil(counts[status] / pageSize))
  const active = Math.min(Number(page), pages)
  const rows = await many(
    `SELECT id, name, email, topic, message, reference, status,
    created_at AS "createdAt", updated_at AS "updatedAt" FROM support_messages
    WHERE ?='all' OR status=? ORDER BY created_at DESC,id DESC LIMIT ? OFFSET ?`,
    [status, status, pageSize, (active - 1) * pageSize],
  )
  return { rows, counts, page: active, pages, guard }
}

export function contactRoutes(api, { requireUser, publicUser }) {
  api.get('/api/contact/details', async (_req, res) => {
    await initialise()
    const saved = await one('SELECT phone,email FROM public_contact WHERE singleton')
    res.json(
      saved || {
        phone: phoneNumber(process.env.VITE_CONTACT_PHONE) || '',
        email: emailAddress(process.env.VITE_CONTACT_EMAIL) || '',
      },
    )
  })
  api.post('/api/contact', async (req, res) => {
    if (tooMany(req))
      return res
        .set('Retry-After', '60')
        .status(429)
        .json({ error: 'Please wait a minute before sending another message.' })
    if (req.body?.website != null && req.body.website !== '')
      return res.status(201).json({ ok: true })
    const form = validate(req.body)
    if (form.error) return res.status(400).json(form)
    await initialise()
    const inserted = await save(form)
    if (!inserted)
      return res
        .set('Retry-After', '3600')
        .status(429)
        .json({ error: 'Too many requests. Please try again in an hour.' })
    if (inserted === true && (await notifyInbox()) === 'failed')
      console.warn('Support inbox notification unavailable')
    res.status(201).json({ ok: true })
  })

  async function admin(req, res) {
    const session = await requireUser(req, res)
    if (!session) return
    if (!publicUser(session.row).admin) {
      res.status(403).json({ error: 'Admin access required.' })
      return
    }
    const guard = hashToken('support-admin:' + session.token)
    if (req.method === 'POST' && guard !== req.body?.guard) {
      res.status(403).json({ error: 'Refresh the inbox and try again.' })
      return
    }
    await initialise()
    return guard
  }

  api.post('/api/admin/contact/test-alert', async (req, res) => {
    if (!(await admin(req, res))) return
    if (tooMany(req)) return res.status(429).json({ error: 'Wait one minute before retrying.' })
    const status = await notifyInbox(true)
    if (status !== 'accepted')
      return res
        .status(503)
        .json({ error: 'Test alert unavailable. Check production form settings.' })
    res.json({ ok: true })
  })
  api.get('/api/admin/contact', async (req, res) => {
    const guard = await admin(req, res)
    if (!guard) return
    const result = await inbox(req.query, guard)
    res.status(result.error ? 400 : 200).json(result)
  })
  api.post('/api/admin/contact', async (req, res) => {
    if (!(await admin(req, res))) return
    const { id, status } = req.body
    if (typeof id !== 'string' || !uuid.test(id) || !states.has(status))
      return res.status(400).json({ error: 'Choose a message and a valid status.' })
    await q(expiry)
    const result = await one(
      'UPDATE support_messages SET status=?,updated_at=now() WHERE id=? RETURNING id',
      [status, id],
    )
    if (!result) return res.status(404).json({ error: 'Message unavailable. Refresh the inbox.' })
    res.json({ ok: true })
  })
  api.post('/api/admin/contact/details', async (req, res) => {
    if (!(await admin(req, res))) return
    const phone = phoneNumber(req.body.phone)
    const email = emailAddress(req.body.email)
    if (phone === null)
      return res.status(400).json({ error: 'Include the country code, starting with +.' })
    if (email === null) return res.status(400).json({ error: 'Enter a valid public email.' })
    await q(
      `INSERT INTO public_contact(singleton,phone,email) VALUES (true,?,?)
      ON CONFLICT(singleton) DO UPDATE SET phone=excluded.phone,email=excluded.email`,
      [phone, email],
    )
    res.json({ phone, email })
  })
}
