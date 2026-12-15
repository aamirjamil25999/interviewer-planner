import { randomBytes, randomInt } from 'node:crypto'
import { one, many, withTx, temporary } from './db.js'
import { hashToken } from './passwords.js'

const saturday = Date.UTC(1970, 0, 3, 13, 30) // 7 pm IST
const week = 7 * 86400000
const duration = 300000
export function contestWeek(now) {
  const number = Math.floor((now - saturday) / week)
  const opens = saturday + number * week
  const closes = opens + 3600000
  return { number, opens, closes, next: opens + week, live: now < closes }
}

let ready
function initialise() {
  return (ready ??= withTx(async (query) => {
    await query('SELECT pg_advisory_xact_lock(7572478)')
    if ((await query("SELECT to_regclass('weekly_rounds') AS installed")).rows[0].installed) return
    await query(`CREATE TABLE weekly_rounds (
      member TEXT PRIMARY KEY REFERENCES users(id) ON DELETE CASCADE,
      edition INTEGER NOT NULL,
      alias TEXT UNIQUE NOT NULL,
      deadline BIGINT NOT NULL,
      paper JSONB NOT NULL,
      score SMALLINT CHECK (score BETWEEN 0 AND 5),
      published BOOLEAN NOT NULL DEFAULT FALSE CHECK (NOT published OR score IS NOT NULL)
    )`)
    await query('CREATE INDEX weekly_ranks ON weekly_rounds(edition,score DESC,alias) WHERE published')
  }).catch((err) => {
    ready = null
    throw err
  }))
}

// All players get the same five tasks for an edition. The server fixes answer order per entry.
function item([prompt, right, x, y, why]) {
  const options = [String(x), String(y)]
  if (randomInt(2)) options.reverse()
  const key = randomInt(3)
  options.splice(key, 0, String(right))
  return { prompt, options, key, why }
}
export function weeklyPaper(n) {
  const groups = 3 + (n % 10),
    batch = 5 + (n % 6),
    size = 2 ** (4 + (n % 6)),
    count = 3 + (n % 7)
  const variants = [
    [
      [
        'A class has ' +
          groups +
          ' teams of ' +
          batch +
          ' students each. Each student must review every other member of their own team once. How many reviews?',
        groups * batch * (batch - 1),
        groups * batch * batch,
        groups * batch,
        'Each of the ' +
          groups * batch +
          ' students reviews ' +
          (batch - 1) +
          ' teammates. Count both directions.',
      ],
      [
        'A job scans ' +
          (groups * batch + 1) +
          ' records in batches of ' +
          batch +
          '. How many batches are needed?',
        groups + 1,
        groups,
        groups + 2,
        'There are ' + groups + ' full batches plus one record in a partial batch.',
      ],
      [
        'One mentor reviews ' +
          batch +
          ' projects per hour. How many hours do ' +
          groups +
          ' mentors need to review ' +
          groups * batch * count +
          ' projects in parallel at that rate?',
        count,
        count - 1,
        count + 1,
        'Divide the number of projects by the team’s hourly capacity of ' + groups * batch + '.',
      ],
    ],
    [
      [
        'A table contains ' +
          size +
          ' rows, ' +
          count +
          ' with a missing (NULL) grade. What does COUNT(grade) return?',
        size - count,
        size,
        size + count,
        'COUNT(column) excludes null values. COUNT(*) includes every row.',
      ],
      [
        'A course has ' +
          count +
          ' students with two attempts each and one student without attempts. How many rows does a LEFT JOIN from students to attempts on student ID produce?',
        2 * count + 1,
        2 * count,
        count + 1,
        'Each attempt has a row. The student with no attempt contributes one unmatched row.',
      ],
      [
        'Two tables each contain ' +
          groups +
          ' rows. Every row has the same non-null campus code. How many pairs match on that code in an INNER JOIN?',
        groups * groups,
        groups,
        2 * groups,
        'Every left row matches every right row having this code.',
      ],
    ],
    [
      [
        'Start with ' +
          size +
          ' items. Halve the remaining count repeatedly until exactly one item remains. How many halvings?',
        Math.log2(size),
        Math.log2(size) + 1,
        size / 2,
        'The halving count is the base-two logarithm of the input size.',
      ],
      [
        'An empty queue receives the numbers 1 through ' +
          size +
          ' in order. Remove the first ' +
          count +
          ' items. Which number is now at the front?',
        count + 1,
        count,
        size + 1,
        'A queue serves the earliest arrival first. The smallest remaining value is next.',
      ],
      [
        'A prefix array P stores P[i] as the sum of the first i items. Which expression sums zero-based indices 2 through ' +
          batch +
          ' inclusive?',
        'P[' + (batch + 1) + '] − P[2]',
        'P[' + batch + '] − P[2]',
        'P[' + (batch + 1) + '] − P[1]',
        'Include the item at the right edge by taking one more item. Remove the first two.',
      ],
    ],
    [
      [
        'A search box receives results for an old query after the newest query finished. What prevents a stale display?',
        'Check a request sequence before applying results',
        'Render every response in arrival order',
        'Add a fixed delay to all requests',
        'Only the response for the latest query should be allowed to update the results.',
      ],
      [
        'A form reload loses the draft. Which storage fits a non-sensitive draft intended only for this browser tab until it closes?',
        'sessionStorage',
        'An in-memory variable',
        'A public URL parameter',
        'Session storage survives a reload in the same tab without putting the draft in a URL.',
      ],
      [
        'A page renders list items with editable fields. What should React use as a key when the list is reordered?',
        'A stable item ID',
        'The current array index',
        'A newly generated number on every render',
        'A stable identifier keeps each field associated with its item.',
      ],
    ],
    [
      [
        'A teammate reports an intermittent save failure. Which first response gives the most useful next step?',
        'Ask for reproduction steps, expected result and a redacted failure example',
        'Promise a fix before reproduction',
        'Ask for every private project file',
        'Reproduction evidence narrows down the problem without collecting unnecessary data.',
      ],
      [
        'Which project result is easiest for a reviewer to evaluate?',
        'On the same 500 rows, our median lookup fell from 80 ms to 25 ms',
        'Our new search feels fast',
        'We used a complex caching layer',
        'A comparable workload and a before-and-after measure make the claim testable.',
      ],
      [
        'A dependency delay puts Friday delivery at risk. What belongs in your status update?',
        'Impact, a smaller deliverable and next check-in time',
        'Only the name of the delayed team',
        'A revised date with no reasoning',
        'Give the team an actionable option and a time to revisit the decision.',
      ],
    ],
  ]
  return variants.map((pool, i) => item(pool[(n + Math.floor(n / 3 ** (i + 1))) % pool.length]))
}

const guard = (session) => hashToken('weekly-round:' + session.token)
async function state(session, now) {
  const window = contestWeek(now)
  const board = await many(
    'SELECT alias,score FROM weekly_rounds WHERE published AND edition=? ORDER BY score DESC, alias LIMIT 50',
    [window.number],
  )
  const state = { now, ...window, board, temporary, signedIn: !!session }
  if (!session) return state
  state.guard = guard(session)
  const row = await one(
    'SELECT alias,deadline,paper,score,published FROM weekly_rounds WHERE edition=? AND member=?',
    [window.number, session.row.id],
  )
  if (!row) return state
  const deadline = Number(row.deadline)
  if (row.score === null && deadline > now) {
    state.active = { deadline, questions: row.paper.map(({ prompt, options }) => ({ prompt, options })) }
  } else if (row.score === null) {
    state.expired = true
  } else {
    state.result = { alias: row.alias, score: row.score, published: row.published }
  }
  if (!window.live)
    state.review = row.paper.map(({ prompt, options, key, why, ok }) => ({
      prompt,
      right: options[key],
      why,
      ok,
    }))
  return state
}

export function growthContestRoutes(api, { currentUser, requireUser }, clock = Date.now) {
  const path = '/api/live-contest'
  api.get(path, async (req, res) => {
    await initialise()
    res.json(await state(await currentUser(req), clock()))
  })
  api.post(path, async (req, res) => {
    const session = await requireUser(req, res)
    if (!session) return
    const { action, edition, answers, publish } = req.body || {}
    if (req.body?.guard !== guard(session))
      return res.status(409).json({ error: 'Account changed. Refresh the contest.' })
    const base = ['guard', 'edition', 'action']
    const validAnswers =
      Array.isArray(answers) &&
      answers.length === 5 &&
      answers.every((n) => Number.isInteger(n) && n >= -1 && n < 3)
    const keys =
      action === 'start'
        ? base
        : action === 'finish' && validAnswers
          ? [...base, 'answers']
          : action === 'visibility' && typeof publish === 'boolean'
            ? [...base, 'publish']
            : null
    if (!keys || !Number.isInteger(edition) || Object.keys(req.body).some((k) => !keys.includes(k)))
      return res.status(400).json({ error: 'Invalid contest entry.' })
    await initialise()
    const member = session.row.id
    const error = await withTx(async (query) => {
      // Lock the account before checking the single entry, even on concurrent first attempts.
      const owner = await query('SELECT id FROM users WHERE id=? FOR UPDATE', [member])
      if (!owner.rows.length) return 'Account unavailable.'
      const now = clock()
      const window = contestWeek(now)
      if (edition !== window.number) return 'The next edition has started. Refresh the contest.'
      const row = (
        await query('SELECT * FROM weekly_rounds WHERE member=? AND edition=? FOR UPDATE', [member, edition])
      ).rows[0]
      if (action === 'start') {
        if (!window.live) return 'This live round is closed.'
        if (row) return
        const alias = 'Player ' + randomBytes(5).toString('hex').toUpperCase()
        await query(
          `INSERT INTO weekly_rounds(member,edition,alias,deadline,paper)
          VALUES(?,?,?,?,?::jsonb)
          ON CONFLICT(member) DO UPDATE SET edition=EXCLUDED.edition,alias=EXCLUDED.alias,deadline=EXCLUDED.deadline,
          paper=EXCLUDED.paper,score=NULL,published=FALSE`,
          [
            member,
            edition,
            alias,
            Math.min(now + duration, window.closes),
            JSON.stringify(weeklyPaper(edition)),
          ],
        )
        return
      }
      if (!row) return 'Refresh the page and start a round.'
      if (action === 'visibility') {
        if (row.score === null) return 'Finish the contest first.'
        await query('UPDATE weekly_rounds SET published=? WHERE member=?', [publish, member])
        return
      }
      if (row.score !== null) return 'This score is locked. Refresh to see it.'
      if (!window.live || now >= Number(row.deadline))
        return 'Time expired. Refresh to view this week’s board.'
      let score = 0
      row.paper.forEach((q, i) => {
        q.ok = answers[i] === q.key
        if (q.ok) score++
      })
      await query('UPDATE weekly_rounds SET score=?,paper=?::jsonb WHERE member=?', [
        score,
        JSON.stringify(row.paper),
        member,
      ])
    })
    if (error) return res.status(409).json({ error })
    res.json(await state(session, clock()))
  })
}
