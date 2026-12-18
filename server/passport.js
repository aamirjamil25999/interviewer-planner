import { randomBytes, randomInt } from 'node:crypto'
import { exerciseCount, lessonCount, trackCount } from './academy-limits.js'
import { one, temporary, withTx } from './db.js'
import { hashToken } from './passwords.js'

// A single private record per member. Only "snapshot" is publicly readable.
// Names, contact details, resume text and answers never go in that column.
let init
export async function initPassport() {
  init ??= withTx(async (query) => {
    // Separate serverless instances can initialise together on a first visit.
    await query('SELECT pg_advisory_xact_lock(7572462)')
    const installed = await query("SELECT to_regclass('placement_passports') AS installed")
    if (!installed.rows[0].installed)
      await query(`CREATE TABLE IF NOT EXISTS placement_passports (
        member TEXT PRIMARY KEY REFERENCES users(id) ON DELETE CASCADE,
        active JSONB,
        result JSONB,
        alias TEXT UNIQUE,
        snapshot JSONB,
        CHECK ((alias IS NULL) = (snapshot IS NULL))
      )`)
  }).catch((err) => {
    init = undefined
    throw err
  })
  await init
}

// Share the same India calendar date shown in the consent form. Exact
// completion times belong to the private result, including on older links.
const day = (value) =>
  typeof value === 'number' ? new Date(value + 330 * 60_000).toISOString().slice(0, 10) : value
const shared = ({ scores, at, published, practice, projects }) => ({
  scores,
  at: day(at),
  published: day(published),
  practice,
  projects,
})

const areas = ['javascript', 'python', 'sql', 'aptitude', 'communication']
const projectIDs = ['fares', 'votes', 'coach', 'dashboard', 'tracker', 'quiz']
const invalid = (res) =>
  res.status(400).json({ error: 'Check the selected answers and try again.' })
const stale = (res) =>
  res.status(409).json({ error: 'Your account or passport changed. Reload before continuing.' })
const fields = (v, keys) =>
  v &&
  typeof v === 'object' &&
  !Array.isArray(v) &&
  Object.keys(v).length === keys.length &&
  keys.every((k) => Object.hasOwn(v, k))
const guard = (session) => hashToken('placement-passport:' + session.token)
const token = () => randomBytes(12).toString('hex')
const duration = 600000

// The first option here is the answer. Shuffle before sending to the client.
// Two questions per area keep the weighting fixed across different attempts.
const pool = {
  javascript: [
    [
      'What does [4, 11, 2].sort()[0] evaluate to?',
      '11',
      '2',
      '4',
      'The default sort compares strings. Use (a, b) => a - b for numbers.',
    ],
    [
      'const a = {n: 1}; const b = a; b.n++; What is a.n?',
      '2',
      '1',
      'A TypeError is thrown',
      'Both bindings still point at the same object.',
    ],
    [
      'A script logs A, schedules a resolved Promise callback to log B, then logs C. In what order do the letters appear?',
      'A C B',
      'A B C',
      'B A C',
      'A promise callback runs after the current synchronous work.',
    ],
    [
      'A price can be zero. Which expression defaults only when the price is null or undefined?',
      'price ?? 99',
      'price || 99',
      'price && 99',
      'Nullish coalescing preserves zero and false.',
    ],
  ],
  python: [
    [
      'In Python 3 what is len(list(range(2, 11, 3)))?',
      '3',
      '4',
      '9',
      'The stop value is excluded, leaving 2, 5 and 8.',
    ],
    [
      'With d = {"ok": 0}, what does d.get("ok", 9) return?',
      '0',
      '9',
      'None',
      'The key exists. A falsy value does not trigger the default.',
    ],
    [
      'What does [n*n for n in range(4) if n%2] produce?',
      '[1, 9]',
      '[0, 4]',
      '[1, 4, 9]',
      'Only odd numbers leave a nonzero remainder.',
    ],
    [
      'What is the result of "campus"[-3:]?',
      '"pus"',
      '"mpu"',
      '"cam"',
      'The slice starts three characters from the end and includes the rest.',
    ],
  ],
  sql: [
    [
      'Three orders have discounts 0, NULL and 5. What does COUNT(discount) return?',
      '2',
      '3',
      '1',
      'COUNT(column) skips NULL, while COUNT(*) counts all rows.',
    ],
    [
      'Show every account and any matching orders, including accounts with no orders. Which join fits?',
      'accounts LEFT JOIN orders',
      'accounts INNER JOIN orders',
      'orders LEFT JOIN accounts',
      'A LEFT JOIN keeps every row on its left side.',
    ],
    [
      'Which clause keeps only groups with five or more purchases?',
      'HAVING COUNT(*) >= 5',
      'WHERE COUNT(*) >= 5',
      'ORDER BY COUNT(*) >= 5',
      'HAVING filters aggregated groups.',
    ],
    [
      'A book has two authors and three reviews. Both tables join independently by book ID. How many rows are returned for that book?',
      '6',
      '5',
      '3',
      'The join pairs every matching author with each matching review.',
    ],
  ],
  aptitude: [
    [
      'At 80% attendance, a batch has 48 attendees. How many students were absent?',
      '12',
      '10',
      '16',
      '48 divided by 0.8 gives 60 students. Subtract 48.',
    ],
    [
      'A price rises 20% and falls 20% from that new level. How does it compare to the original?',
      '4% lower',
      'Unchanged',
      '4% higher',
      'Multiplying by 1.2 then 0.8 gives 0.96.',
    ],
    [
      'Four equal printers finish 60 forms in five minutes. At the same rate, how many forms can six print in ten minutes?',
      '180',
      '120',
      '90',
      'Each printer produces three forms per minute.',
    ],
    [
      'A lab has testers and developers in a 2 to 5 ratio. With 28 people, how many are developers?',
      '20',
      '10',
      '14',
      'Seven parts make 28, so the five developer parts make 20.',
    ],
  ],
  communication: [
    [
      'An interviewer asks about a project you built as a team. Which answer best clarifies your contribution?',
      'I added retry limits and tested the timeout cases.',
      'We used a modern framework.',
      'Our project got strong feedback.',
      'Name the specific work you personally owned and how you checked it.',
    ],
    [
      'A requirement says “return the top items” without further details. What is the best first response?',
      'Should I rank by revenue or units, and how should I break ties?',
      'I will use a heap.',
      'I will start with ten items.',
      'Confirm the desired result before choosing the algorithm.',
    ],
    [
      'Your test fails shortly before a team demo. Which update is most useful?',
      'Checkout still fails offline. I am checking the retry path and will update in 15 minutes.',
      'There is a small issue.',
      'The test passed yesterday.',
      'Share impact, action and timing.',
    ],
    [
      'You do not know the exact runtime of a library call. What is the clearest response?',
      'I need to check the implementation. I can explain what changes if it scans the list.',
      'It is constant because it is one line.',
      'The library should be fast enough.',
      'Separate your assumptions from what you can establish.',
    ],
  ],
}
function shuffle(source) {
  const items = [...source]
  for (let i = items.length - 1; i > 0; i--) {
    const j = randomInt(i + 1)
    ;[items[i], items[j]] = [items[j], items[i]]
  }
  return items
}
function attempt() {
  const questions = shuffle(
    areas.flatMap((area) =>
      shuffle(pool[area])
        .slice(0, 2)
        .map(([prompt, right, b, c, why]) => {
          const options = shuffle([right, b, c])
          return { area, prompt, options, key: options.indexOf(right), why }
        }),
    ),
  )
  return { id: token(), until: Date.now() + duration, questions }
}
function openTest(active) {
  if (!active || active.until <= Date.now()) return null
  return {
    id: active.id,
    until: active.until,
    questions: active.questions.map(({ area, prompt, options }) => ({ area, prompt, options })),
  }
}
function grade(active, answers) {
  const scores = Object.fromEntries(areas.map((k) => [k, 0]))
  const review = active.questions.map(({ area, prompt, options, key, why }, i) => {
    const ok = answers[i] === key
    if (ok) scores[area]++
    return { prompt, why, ok, right: options[key] }
  })
  return { id: active.id, scores, review, at: Date.now() }
}

function canShare(b) {
  if (
    !fields(b, ['guard', 'consent', 'result', 'previous', 'practice', 'projects']) ||
    b.consent !== true
  )
    return false
  if (
    !Array.isArray(b.projects) ||
    b.projects.length > 3 ||
    b.projects.length !== new Set(b.projects).size ||
    !b.projects.every((v) => projectIDs.includes(v))
  )
    return false
  if (b.practice === null) return true
  const limits = { solved: exerciseCount, interviews: lessonCount, streak: 10000, certificates: trackCount }
  return (
    fields(b.practice, Object.keys(limits)) &&
    Object.entries(limits).every(
      ([k, max]) => Number.isInteger(b.practice[k]) && b.practice[k] >= 0 && b.practice[k] <= max,
    )
  )
}

async function account(session) {
  const row = await one(
    'SELECT active,result,alias,snapshot FROM placement_passports WHERE member=?',
    [session.row.id],
  )
  return {
    signedIn: true,
    temporary,
    guard: guard(session),
    now: Date.now(),
    active: openTest(row?.active),
    result: row?.result ?? null,
    alias: row?.alias ?? null,
    snapshot: row?.snapshot ?? null,
  }
}
export function passportRoutes(api, { currentUser, requireUser }) {
  api.get('/api/passport/public/:alias', async (req, res) => {
    res.set('X-Robots-Tag', 'noindex, nofollow')
    const alias = req.params.alias
    const missing = () =>
      res.status(404).json({ error: 'This passport is private or unavailable.' })
    if (!/^[a-f0-9]{24}$/.test(alias)) return missing()
    await initPassport()
    const row = await one('SELECT snapshot FROM placement_passports WHERE alias=?', [alias])
    if (!row?.snapshot) return missing()
    res.json(shared(row.snapshot))
  })
  api.get('/api/passport', async (req, res) => {
    const session = await currentUser(req)
    if (!session) return res.json({ signedIn: false })
    await initPassport()
    res.json(await account(session))
  })

  function mutate(operation, action) {
    api.post('/api/passport/' + operation, async (req, res) => {
      const session = await requireUser(req, res)
      if (!session) return
      if (req.body?.guard !== guard(session)) return stale(res)
      await initPassport()
      const status = await withTx(async (query) => {
        const id = session.row.id
        if (operation === 'start')
          await query('INSERT INTO placement_passports(member) VALUES(?) ON CONFLICT DO NOTHING', [
            id,
          ])
        const row = (
          await query('SELECT * FROM placement_passports WHERE member=? FOR UPDATE', [id])
        ).rows[0]
        if (!row) return 409
        return action(req.body, row, (sql, ...values) =>
          query('UPDATE placement_passports SET ' + sql + ' WHERE member=?', [...values, id]),
        )
      })
      if (status === 409) return stale(res)
      if (status === 410) return res.status(410).json({ error: 'Time is up. Start a fresh round.' })
      if (status === 400) return invalid(res)
      res.json(await account(session))
    })
  }
  mutate('start', async (body, row, update) => {
    if (!fields(body, ['guard'])) return 400
    if (!openTest(row.active)) await update('active=?::jsonb', JSON.stringify(attempt()))
  })
  mutate('submit', async (body, row, update) => {
    if (
      !fields(body, ['guard', 'attempt', 'answers']) ||
      !Array.isArray(body.answers) ||
      body.answers.length !== 10 ||
      !body.answers.every((v) => Number.isInteger(v) && v >= -1 && v <= 2)
    )
      return 400
    if (!row.active || body.attempt !== row.active.id) return 409
    if (row.active.until < Date.now()) return 410
    const result = grade(row.active, body.answers)
    await update('active=NULL,result=?::jsonb', JSON.stringify(result))
  })
  mutate('publish', async (body, row, update) => {
    if (!canShare(body)) return 400
    if (!row.result || body.result !== row.result.id || body.previous !== row.alias) return 409
    const { scores, at } = row.result
    const snapshot = shared({
      scores,
      at,
      published: Date.now(),
      practice: body.practice,
      projects: body.projects,
    })
    await update('alias=?,snapshot=?::jsonb', token(), JSON.stringify(snapshot))
  })
  mutate('revoke', async (body, row, update) => {
    if (!fields(body, ['guard', 'previous']) || !row.alias || body.previous !== row.alias)
      return 409
    await update('alias=NULL,snapshot=NULL')
  })
}
