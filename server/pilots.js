import { one, many, q, withTx } from './db.js'
import { hashToken } from './passwords.js'

const offers = new Set(['pro', 'company', 'report', 'college', 'sponsor', 'organiser'])
let setup
export function init() {
  return (setup ??= withTx(async (query) => {
    await query('SELECT pg_advisory_xact_lock(7572464)')
    const installed = await query("SELECT to_regclass('placement_interest') AS installed")
    if (!installed.rows[0].installed)
      await query(`CREATE TABLE IF NOT EXISTS placement_interest (
    member TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    offer TEXT NOT NULL CHECK (offer IN ('pro','company','report','college','sponsor','organiser')),
    requested TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    reviewed BOOLEAN NOT NULL DEFAULT false,
    PRIMARY KEY(member,offer)
  )`)
  }).catch((error) => {
    setup = null
    throw error
  }))
}

export function pilotRoutes(api, { requireUser, publicUser }) {
  const guard = (s) => hashToken('pilot:' + s.token)
  const mine = async (session) => ({
    guard: guard(session),
    email: session.row.email,
    items: await many(
      'SELECT offer,requested,reviewed FROM placement_interest WHERE member=? ORDER BY requested DESC',
      [session.row.id],
    ),
  })
  api.get('/api/pilots', async (req, res) => {
    const s = await requireUser(req, res)
    if (!s) return
    await init()
    res.json(await mine(s))
  })
  api.post('/api/pilots', async (req, res) => {
    const s = await requireUser(req, res)
    if (!s) return
    const { offer, action, consent, token } = req.body || {}
    if (token !== guard(s)) return res.status(409).json({ error: 'Your session changed. Reload this page.' })
    if (
      !offers.has(offer) ||
      !['request', 'withdraw'].includes(action) ||
      (action === 'request' && consent !== true)
    )
      return res.status(400).json({ error: 'Choose a valid offer and confirm your request.' })
    await init()
    if (action === 'request')
      await q('INSERT INTO placement_interest(member,offer) VALUES (?,?) ON CONFLICT DO NOTHING', [
        s.row.id,
        offer,
      ])
    else await q('DELETE FROM placement_interest WHERE member=? AND offer=?', [s.row.id, offer])
    res.json(await mine(s))
  })
  const overview = async (s) => ({
    guard: guard(s),
    totals: await many(
      'SELECT offer,COUNT(*)::int AS total,COUNT(*) FILTER(WHERE NOT reviewed)::int AS waiting FROM placement_interest GROUP BY offer',
    ),
    items: await many(`SELECT p.member,p.offer,p.reviewed,p.requested,u.email FROM placement_interest p
      INNER JOIN users u ON p.member=u.id ORDER BY p.reviewed,p.requested DESC LIMIT 100`),
  })
  for (const method of ['get', 'post'])
    api[method]('/api/admin/pilots', async (req, res) => {
      const s = await requireUser(req, res)
      if (!s) return
      if (!publicUser(s.row).admin) return res.status(403).json({ error: 'Admin access required.' })
      await init()
      if (method === 'post') {
        const { member, offer, token, reviewed, requested } = req.body || {}
        if (
          token !== guard(s) ||
          typeof member !== 'string' ||
          !offers.has(offer) ||
          typeof reviewed !== 'boolean' ||
          !Number.isFinite(Date.parse(requested))
        )
          return res.status(400).json({ error: 'Refresh this list.' })
        const updated = await one(
          "UPDATE placement_interest SET reviewed=? WHERE member=? AND offer=? AND date_trunc('milliseconds',requested)=?::timestamptz RETURNING member",
          [reviewed, member, offer, requested],
        )
        if (!updated) return res.status(409).json({ error: 'This request changed. Refresh this list.' })
      }
      res.json(await overview(s))
    })
}
