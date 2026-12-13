import { many, one, q, temporary, withTx } from './db.js'
import { hashToken } from './passwords.js'

const capacities = new Map(Object.entries({
  javascript: 10, python: 10, sql: 10, dsa: 20, 'html-css': 6, react: 8,
  java: 10, cpp: 10, typescript: 6, nodejs: 6, git: 4,
}))

const record = (value) => value && typeof value === 'object' && !Array.isArray(value)
const only = (obj, keys) => record(obj) && Object.keys(obj).every((k) => keys.includes(k))
const fields = ['solved', 'interviews', 'activity', 'won']

// No code, free text, notes, user identifiers or review answers cross devices.
// Scores are self-reported practice counts, never a verified exam result.
function validHistory(data) {
  if (!only(data, fields) || !fields.every((f) => record(data[f]))) return false
  const topics = new Map()
  const deadline = Date.now() + 86400000
  for (const group of ['solved', 'interviews']) {
    for (const [key, timestamp] of Object.entries(data[group])) {
      const [track, slug, number, ...extra] = key.split('/')
      if (!capacities.has(track) || !slug || !/^[a-z0-9][a-z0-9-]{0,55}$/.test(slug)) return false
      if (extra.length || (group === 'solved' ? !/^([1-9]|10)$/.test(number) : number !== undefined))
        return false
      if (!Number.isSafeInteger(timestamp) || timestamp < 1 || timestamp > deadline) return false
      if (!topics.has(track)) topics.set(track, new Set())
      if (topics.get(track).add(slug).size > capacities.get(track)) return false
    }
  }
  if (Object.keys(data.activity).length > 1826 || Object.keys(data.won).length > 55) return false
  for (const [day, count] of Object.entries(data.activity)) {
    if (!/^\d{4}-\d{2}-\d{2}$/.test(day) || !Number.isInteger(count) || count < 0 || count > 10000)
      return false
    const ms = Date.parse(day)
    if (!Number.isFinite(ms) || ms > deadline || new Date(ms).toISOString().slice(0, 10) !== day) return false
  }
  return Object.entries(data.won).every(([key, won]) =>
    /^(js|py|sql)(-[a-z0-9-]{1,35})?:[0-3]$/.test(key) && won === true,
  )
}

function mergeHistory(saved, incoming) {
  const merged = { won: { ...saved.won, ...incoming.won } }
  for (const field of ['solved', 'interviews', 'activity']) {
    const values = { ...saved[field] }
    for (const [key, value] of Object.entries(incoming[field])) {
      // Keep the first completion. Never double-count a repeated sync.
      values[key] = values[key] == null ? value : field === 'activity'
        ? Math.max(values[key], value)
        : Math.min(values[key], value)
    }
    merged[field] = values
  }
  return merged
}

async function sync(member, incoming) {
  return withTx(async (query) => {
    await query('INSERT INTO academy_progress(member) VALUES(?) ON CONFLICT DO NOTHING', [member])
    const saved = await query('SELECT history FROM academy_progress WHERE member=? FOR UPDATE', [member])
    const merged = mergeHistory(saved.rows[0].history, incoming)
    if (!validHistory(merged)) return null
    const score = Object.keys(merged.solved).length + Object.keys(merged.won).length
    await query('UPDATE academy_progress SET history=?::jsonb,score=? WHERE member=?',
      [JSON.stringify(merged), score, member])
    return merged
  })
}

// Bind consent to the session that opened the panel. Another tab switching
// accounts must not redirect a requested upload to the new account.
const guard = ({ token }) => hashToken('bookshelf-sync:' + token)
const changed = (res) =>
  res.status(409).json({ error: 'Your account, group or score changed. Refresh before continuing.' })
const invalid = (res) => res.status(400).json({ error: 'Check the completion data and try again.' })

async function overview(session) {
  const member = session.row.id
  const self = await one(
    `SELECT m.alias,p.score,s.score AS shared
     FROM users u LEFT JOIN prep_members m ON m.member=u.id
     LEFT JOIN academy_progress p ON p.member=u.id
     LEFT JOIN academy_scores s ON s.member=m.member AND s.alias=m.alias WHERE u.id=?`,
    [member],
  )
  const rows = self.alias ? await many(
    `SELECT m.alias,s.score,rank() OVER(ORDER BY s.score DESC)::int AS position
     FROM prep_members me JOIN prep_members m ON m.code=me.code
     JOIN academy_scores s ON s.member=m.member AND s.alias=m.alias
     WHERE me.member=? AND me.alias=? ORDER BY s.score DESC,m.alias LIMIT 100`,
    [member, self.alias],
  ) : []
  return {
    signedIn: true, temporary, guard: guard(session), owner: hashToken('bookshelf-owner:' + member),
    name: session.row.name, ...self, rows,
  }
}

export function academyRoutes(api, { currentUser, requireUser }) {
  api.get('/api/academy', async (req, res) => {
    const session = await currentUser(req)
    res.json(session ? await overview(session) : { signedIn: false })
  })

  api.post('/api/academy/sync', async (req, res) => {
    const session = await requireUser(req, res)
    if (!session) return
    const body = req.body
    if (body?.guard !== guard(session)) return changed(res)
    if (!only(body, ['guard', 'history']) || !validHistory(body.history)) return invalid(res)
    const history = await sync(session.row.id, body.history)
    if (!history) return invalid(res)
    res.json({ history, overview: await overview(session) })
  })

  api.post('/api/academy/board', async (req, res) => {
    const session = await requireUser(req, res)
    if (!session) return
    const body = req.body
    if (body?.guard !== guard(session)) return changed(res)
    if (!only(body, ['guard', 'action', 'alias', 'score']) || typeof body.alias !== 'string')
      return invalid(res)
    const member = session.row.id
    if (body.action === 'share' && Number.isInteger(body.score) && body.score > 0 && body.score <= 1055) {
      // Publish exactly the count shown when the learner pressed Share.
      const row = await one(
        `INSERT INTO academy_scores(member,alias,score)
         SELECT m.member,m.alias,p.score FROM prep_members m JOIN academy_progress p ON p.member=m.member
         WHERE m.member=? AND m.alias=? AND p.score=?
         ON CONFLICT(member) DO UPDATE SET alias=excluded.alias,score=excluded.score RETURNING score`,
        [member, body.alias, body.score],
      )
      if (!row) return changed(res)
    } else if (body.action === 'hide') {
      await q('DELETE FROM academy_scores WHERE member=? AND alias=?', [member, body.alias])
    } else return invalid(res)
    res.json(await overview(session))
  })
}
