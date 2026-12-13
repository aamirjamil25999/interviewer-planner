import { randomBytes, randomInt, randomUUID } from 'node:crypto'
import { many, one, q, withTx, temporary } from './db.js'
import { hashToken } from './passwords.js'

// Quiz keys never go to the browser until an answer is submitted.
const papers = [
  {
    title: 'SQL • Read a report',
    questions: [
      [
        'A class has quiz scores [8, NULL, 4]. What does AVG(score) return?',
        ['4', '6', '12'],
        1,
        'AVG ignores missing values, so divide 12 by 2.',
      ],
      [
        'List every student, even those without a score. Which join starts from students?',
        ['LEFT JOIN', 'INNER JOIN', 'CROSS JOIN'],
        0,
        'A left join retains unmatched rows on its left.',
      ],
      [
        'Keep groups with at least four attempts. Which clause follows GROUP BY?',
        ['WHERE COUNT(*) >= 4', 'ORDER BY 4', 'HAVING COUNT(*) >= 4'],
        2,
        'HAVING filters the grouped results.',
      ],
      [
        'Two classes have the same total. How do you order their rows deterministically?',
        ['LIMIT 1', 'Add a unique class ID as the second sort key', 'Sort only by total'],
        1,
        'A unique tie-breaker gives each row a stable position.',
      ],
    ],
  },
  {
    title: 'DSA • Pick an approach',
    questions: [
      [
        'Which method looks for an exact ID in a sorted array in O(log n)?',
        ['Binary search', 'Linear search', 'Bubble sort'],
        0,
        'Binary search halves the remaining range.',
      ],
      [
        'Which data structure serves messages in arrival order?',
        ['Stack', 'Max heap', 'Queue'],
        2,
        'A queue processes the oldest message first.',
      ],
      [
        'How many pair comparisons does a direct scan of every unordered pair among 5 items make?',
        ['5', '10', '25'],
        1,
        '5 × 4 counts each pair twice, so divide by 2.',
      ],
      [
        'Which case breaks an implementation that reads array[0] before checking its size?',
        ['All entries equal', 'One item', 'Empty array'],
        2,
        'The first position is missing when length is zero.',
      ],
    ],
  },
  {
    title: 'Web • Debug the checkout',
    questions: [
      [
        'A save request is pending. What reduces repeat clicks?',
        ['Disable the submit button while waiting', 'Reload immediately', 'Clear all fields'],
        0,
        'Temporarily disable submission and restore it when the request finishes.',
      ],
      [
        'Which HTTP response indicates a successful request with no response body?',
        ['400', '204', '503'],
        1,
        '204 No Content is a successful result with no body.',
      ],
      [
        'What should the page do when save fails?',
        ['Clear the form', 'Show success anyway', 'Preserve input and offer retry'],
        2,
        'Retain edits so the user can retry without retyping.',
      ],
      [
        'What makes a label activate an input in HTML?',
        ['A matching placeholder', 'A for attribute matching the input ID', 'A class named input'],
        1,
        'The label references that input by ID.',
      ],
    ],
  },
  {
    title: 'Aptitude • First round',
    questions: [
      [
        'A batch has 80 learners. 20% missed class. How many attended?',
        ['20', '60', '64'],
        2,
        '80% of 80 is 64.',
      ],
      [
        'A backpack costs ₹900 after a 10% discount. What was the list price?',
        ['₹1,000', '₹990', '₹810'],
        0,
        '₹900 is 90% of the original. Divide by 0.9.',
      ],
      [
        'A timer grows from 40 to 50 seconds. What is the percentage increase?',
        ['10%', '25%', '20%'],
        1,
        'Divide the change of 10 by the initial value of 40.',
      ],
      [
        'A price rises 10% and then drops 10%. What is the net change?',
        ['No change', 'Up 1%', 'Down 1%'],
        2,
        'Multiply 1.1 by 0.9 to get 0.99.',
      ],
    ],
  },
  {
    title: 'Aptitude • Retest',
    questions: [
      [
        'A server processed 72 orders in an hour after a 20% speed increase. What was the original hourly rate?',
        ['60', '52', '58'],
        0,
        '72 is 120% of the starting rate. Divide by 1.2.',
      ],
      [
        'An item costs ₹500. The store drops its price by 20%, then raises it by 20%. What is the new price?',
        ['₹500', '₹480', '₹520'],
        1,
        '₹500 × 0.8 × 1.2 = ₹480.',
      ],
      [
        'A trip now takes 24 minutes instead of 30. What percentage of time did you save?',
        ['6%', '25%', '20%'],
        2,
        'You saved six of the original thirty minutes.',
      ],
      [
        'A store sold 35% of its 200 notebooks. How many are unsold?',
        ['130', '70', '165'],
        0,
        '65% remain. Multiply 200 by 0.65.',
      ],
    ],
  },
]
const schema = `
CREATE TABLE IF NOT EXISTS league_sets (
 id text PRIMARY KEY, team text NOT NULL, week text NOT NULL, paper smallint NOT NULL,
 UNIQUE(team,week,paper)
);
CREATE TABLE IF NOT EXISTS league_attempts (
 task text REFERENCES league_sets(id) ON DELETE CASCADE,
 member text REFERENCES prep_members(member) ON DELETE CASCADE,
 alias text NOT NULL, points smallint NOT NULL CHECK(points BETWEEN 0 AND 4),
 shared boolean NOT NULL DEFAULT false, PRIMARY KEY(task,member)
);
CREATE TABLE IF NOT EXISTS league_submissions (
 task text REFERENCES league_sets(id) ON DELETE CASCADE,
 member text REFERENCES users(id) ON DELETE CASCADE,
 PRIMARY KEY(task,member)
);
CREATE TABLE IF NOT EXISTS league_posts (
 id text PRIMARY KEY, author text UNIQUE REFERENCES prep_members(member) ON DELETE CASCADE,
 alias text NOT NULL, week text NOT NULL, topic smallint NOT NULL, parts smallint[] NOT NULL
);
CREATE TABLE IF NOT EXISTS league_ratings (
 post text REFERENCES league_posts(id) ON DELETE CASCADE,
 member text REFERENCES prep_members(member) ON DELETE CASCADE,
 alias text NOT NULL, strength smallint NOT NULL, tip smallint NOT NULL, PRIMARY KEY(post,member)
);
CREATE TABLE IF NOT EXISTS league_matches (
 room text PRIMARY KEY, host_id text NOT NULL REFERENCES users(id) ON DELETE CASCADE,
 guest_id text REFERENCES users(id) ON DELETE CASCADE, problem smallint NOT NULL,
 created timestamptz NOT NULL DEFAULT now(), started timestamptz,
 a smallint CHECK(a BETWEEN 0 AND 100), b smallint CHECK(b BETWEEN 0 AND 100),
 cancelled boolean NOT NULL DEFAULT false
);
CREATE INDEX IF NOT EXISTS league_match_host ON league_matches(host_id,created);
CREATE INDEX IF NOT EXISTS league_match_guest ON league_matches(guest_id,created);
CREATE INDEX IF NOT EXISTS league_match_age ON league_matches(created);
CREATE INDEX IF NOT EXISTS league_set_week ON league_sets(week);
CREATE INDEX IF NOT EXISTS league_post_week ON league_posts(week);
`
let ready
export async function initLeague() {
  if (!ready)
    ready = withTx(async (query) => {
      await query('SELECT pg_advisory_xact_lock(7572461)')
      const installed = await query("SELECT to_regclass('league_submissions') AS installed")
      if (!installed.rows[0].installed) {
        for (const statement of schema.split(';').filter((s) => s.trim())) await query(statement)
        await query(
          'INSERT INTO league_submissions SELECT task,member FROM league_attempts ON CONFLICT DO NOTHING',
        )
      }
    }).catch((error) => {
      ready = null
      throw error
    })
  return ready
}
const digits = (n, max) => Number.isInteger(n) && n >= 0 && n < max
const validId = (id) => typeof id === 'string' && /^[0-9a-f-]{36}$/.test(id)
const shape = (body, ...fields) =>
  body &&
  typeof body === 'object' &&
  !Array.isArray(body) &&
  Object.keys(body).every((k) => ['action', 'guard', ...fields].includes(k))
const refuse = (res, message = 'Check your selections.', status = 400) =>
  res.status(status).json({ error: message })
const changed = (res) => refuse(res, 'Account or group changed. Refresh the page.', 409)
const teamTag = (team, week) =>
  'Team ' +
  hashToken('league:' + week + ':' + team)
    .slice(0, 8)
    .toUpperCase()
async function membership(session) {
  const user = session.row.id
  const info = await one(
    `SELECT alias,code, (member=(SELECT member FROM prep_members WHERE code=m.code ORDER BY joined,member LIMIT 1)) AS captain,
 (SELECT count(*)::int FROM prep_members WHERE code=m.code) AS members,
 to_char(date_trunc('week',now() AT TIME ZONE 'Asia/Kolkata'),'YYYY-MM-DD') AS week
 FROM prep_members m WHERE member=?`,
    [user],
  )
  return info && { ...info, user, guard: hashToken('league:' + session.token + info.alias + info.week) }
}
async function dashboard(me) {
  if (!me) return { signedIn: true, group: false }
  const { user, alias, week, guard, members, captain, code } = me
  const [tasks, groupRows, posts, own] = await Promise.all([
    many(
      `SELECT s.id,s.paper,a.points,a.shared,tally.total,tally.average,
    a.task IS NULL AND EXISTS (SELECT 1 FROM league_submissions l WHERE l.task=s.id AND l.member=?) AS locked
   FROM league_sets s LEFT JOIN league_attempts a ON a.task=s.id AND a.member=? AND a.alias=?
   JOIN LATERAL (SELECT count(*)::int AS total,round(avg(x.points)*25)::int AS average FROM league_attempts x
    JOIN prep_members m ON x.member=m.member AND x.alias=m.alias AND m.code=s.team WHERE x.task=s.id) tally ON true
   WHERE s.team=? AND s.week=? ORDER BY s.paper`,
      [user, user, alias, code, week],
    ),
    many(
      `SELECT team,count(*)::int AS participants,round(avg(percent))::int AS average FROM
   (SELECT s.team,a.member,avg(a.points)*25 AS percent FROM league_attempts a
     JOIN league_sets s ON s.id=a.task JOIN prep_members m ON a.member=m.member AND m.alias=a.alias AND m.code=s.team
     WHERE s.week=? AND a.shared GROUP BY s.team,a.member) scores
   GROUP BY team HAVING count(*)>=3 ORDER BY average DESC,participants DESC,team LIMIT 50`,
      [week],
    ),
    many(
      `SELECT id,topic,parts,strength,tip FROM (
    SELECT p.id,p.topic,p.parts,r.strength,r.tip,
      row_number() OVER (PARTITION BY r.post IS NOT NULL ORDER BY p.id) AS position
    FROM league_posts p
    JOIN prep_members m ON p.author=m.member AND m.alias=p.alias AND m.code=?
    LEFT JOIN league_ratings r ON r.post=p.id AND r.member=? AND r.alias=?
    WHERE p.week=? AND p.author<>?
   ) AS answers WHERE strength IS NOT NULL OR position<=24 ORDER BY strength IS NOT NULL,id`,
      [code, user, alias, week, user],
    ),
    one(`SELECT id,topic,parts FROM league_posts WHERE author=? AND alias=? AND week=?`, [user, alias, week]),
  ])
  if (own)
    own.feedback = await many(
      `SELECT strength,tip,count(*)::int AS votes FROM league_ratings r
   JOIN prep_members m ON r.member=m.member AND m.alias=r.alias AND m.code=? WHERE r.post=? GROUP BY strength,tip`,
      [code, own.id],
    )
  return {
    signedIn: true,
    group: true,
    temporary,
    alias,
    week,
    guard,
    members,
    captain,
    team: teamTag(code, week),
    board: groupRows.map(({ team, ...row }) => ({ ...row, team: teamTag(team, week) })),
    posts,
    own,
    cards: papers.map((p) => p.title),
    tasks: tasks.map((t) => ({
      ...t,
      questions: papers[t.paper].questions.map(([prompt, choices]) => ({ prompt, choices })),
    })),
  }
}
const teamCheck = 'SELECT 1 FROM prep_members WHERE member=? AND alias=? AND code=?'
async function updateGroup(req, res, session) {
  const me = await membership(session)
  const data = req.body
  if (!me || data?.guard !== me.guard) return changed(res)
  const { user, code, alias, week } = me
  const { action, id } = data
  let review
  if (action === 'assign' && shape(data, 'paper') && digits(data.paper, papers.length)) {
    if (!me.captain) return refuse(res, 'Only the team lead can assign sets.', 403)
    await q(
      `INSERT INTO league_sets(id,team,week,paper) SELECT ?::text,?::text,?::text,?::smallint
      WHERE ?::text=(SELECT member FROM prep_members WHERE code=? ORDER BY joined,member LIMIT 1) ON CONFLICT DO NOTHING`,
      [randomUUID(), code, week, data.paper, user, code],
    )
    await q('DELETE FROM league_sets WHERE week < ?', [week])
  } else if (action === 'attempt' && shape(data, 'id', 'answers') && validId(id)) {
    const task = await one('SELECT paper FROM league_sets WHERE id=? AND week=? AND team=?', [id, week, code])
    if (!task) return refuse(res, 'Assignment unavailable.', 404)
    const rows = papers[task.paper].questions
    if (
      !Array.isArray(data.answers) ||
      data.answers.length !== rows.length ||
      !data.answers.every((i) => digits(i, 3))
    )
      return refuse(res)
    const points = rows.reduce((sum, row, i) => sum + Number(row[2] === data.answers[i]), 0)
    // Leaving removes the score. Keep just a submission marker until the weekly set expires.
    const result = await one(
      `WITH submitted AS (
        INSERT INTO league_submissions(task,member)
        SELECT ?::text,?::text WHERE EXISTS(${teamCheck})
        ON CONFLICT DO NOTHING RETURNING task,member
      )
      INSERT INTO league_attempts(task,member,alias,points)
      SELECT task,member,?::text,?::smallint FROM submitted RETURNING points`,
      [id, user, user, alias, code, alias, points],
    )
    if (!result) return refuse(res, 'This assignment has already been submitted.', 409)
    review = {
      id,
      items: rows.map(([, choices, k, why], i) => ({ pass: k === data.answers[i], answer: choices[k], why })),
    }
  } else if (
    action === 'share' &&
    shape(data, 'id', 'enabled') &&
    validId(id) &&
    typeof data.enabled === 'boolean'
  ) {
    const result = await one(
      `UPDATE league_attempts SET shared=? WHERE member=? AND alias=? AND task=? AND task IN
      (SELECT id FROM league_sets WHERE week=? AND team=?) RETURNING points`,
      [data.enabled, user, alias, id, week, code],
    )
    if (!result) return refuse(res, 'Attempt this set first.', 409)
  } else if (
    action === 'post' &&
    shape(data, 'parts', 'topic', 'consent') &&
    data.consent === true &&
    digits(data.topic, 3) &&
    Array.isArray(data.parts) &&
    data.parts.length === 3 &&
    data.parts.every((i) => digits(i, 3))
  ) {
    await q('DELETE FROM league_posts WHERE author=? AND (alias<>? OR week<>?)', [user, alias, week])
    const item = await one(
      `INSERT INTO league_posts(id,author,alias,week,topic,parts)
      SELECT ?::text,?::text,?::text,?::text,?::smallint,?::smallint[] WHERE EXISTS(${teamCheck})
      ON CONFLICT(author) DO NOTHING RETURNING id`,
      [randomUUID(), user, alias, week, data.topic, data.parts, user, alias, code],
    )
    if (!item) return refuse(res, 'Withdraw your current answer before posting again.', 409)
    await q('DELETE FROM league_posts WHERE week<?', [week])
  } else if (action === 'withdraw' && shape(data, 'id') && validId(id)) {
    await q('DELETE FROM league_posts WHERE id=? AND author=? AND alias=?', [id, user, alias])
  } else if (
    action === 'rate' &&
    shape(data, 'id', 'strength', 'tip') &&
    validId(id) &&
    digits(data.strength, 4) &&
    digits(data.tip, 4)
  ) {
    const row = await one(
      `INSERT INTO league_ratings (post,member,alias,strength,tip)
      SELECT p.id,?::text,?::text,?::smallint,?::smallint FROM league_posts p
      JOIN prep_members m ON m.member=p.author AND m.alias=p.alias
      WHERE p.id=? AND p.week=? AND p.author<>? AND m.code=? AND EXISTS(${teamCheck})
      ON CONFLICT(post,member) DO UPDATE SET alias=excluded.alias,strength=excluded.strength,tip=excluded.tip RETURNING post`,
      [user, alias, data.strength, data.tip, id, week, user, code, user, alias, code],
    )
    if (!row) return refuse(res, 'Review another current member’s answer.', 403)
  } else if (action === 'unrate' && shape(data, 'id') && validId(id)) {
    await q('DELETE FROM league_ratings WHERE post=? AND member=? AND alias=?', [id, user, alias])
  } else return refuse(res)
  res.json({ ...(await dashboard(me)), review })
}

// Only relative time, a fixed problem index and browser-reported scores leave a room.
// A second participant must explicitly redeem the random fragment before the clock starts.
const waiting = "created+interval '10 minutes'"
const playing = "started+interval '5 minutes'"
const active = `NOT cancelled AND ((guest_id IS NULL AND ${waiting}>now())
   OR (guest_id IS NOT NULL AND (a IS NULL OR b IS NULL) AND ${playing}>now()))`
const participant = '(host_id=? OR guest_id=?)'
const battleGuard = (session) => hashToken('battle:' + session.token)
async function battleState(session) {
  const member = session.row.id
  const row = await one(
    `SELECT room,problem,host_id=? AS host,guest_id IS NULL AS waiting,a,b,
   ceil(extract(epoch FROM (coalesce(${playing},${waiting})-now())))::int AS seconds
   FROM league_matches WHERE ${participant} AND NOT cancelled AND created>now()-interval '30 minutes'
   ORDER BY coalesce(started,created) DESC LIMIT 1`,
    [member, member, member],
  )
  let match = null
  if (row && (!row.waiting || row.seconds > 0)) {
    const { room, host, problem, waiting, seconds, a, b } = row
    match = {
      room,
      host,
      problem: waiting ? null : problem,
      waiting,
      seconds: Math.max(0, seconds),
      mine: host ? a : b,
      theirs: host ? b : a,
      finished: seconds <= 0 || (a !== null && b !== null),
    }
  }
  return { match, temporary, guard: battleGuard(session), signedIn: true }
}
async function updateBattle(req, res, session) {
  const member = session.row.id,
    data = req.body
  if (data?.guard !== battleGuard(session)) return changed(res)
  const { action, room, score } = data
  const valid = typeof room === 'string' && /^[a-f0-9]{32}$/.test(room)
  if ((action === 'create' && shape(data)) || (action === 'join' && shape(data, 'room') && valid)) {
    // Serialize a player's join/create requests, including concurrent tabs.
    const issue = await withTx(async (run) => {
      await run('SELECT id FROM users WHERE id=? FOR UPDATE', [member])
      const limits = (
        await run(
          `SELECT count(*)::int AS n,bool_or(${active}) AS busy FROM league_matches
      WHERE ${participant} AND created>now()-interval '24 hours'`,
          [member, member],
        )
      ).rows[0]
      if (limits.busy) return ['Finish your active room before joining another.', 409]
      if (limits.n >= 20) return ['You have reached 20 rooms in 24 hours. Please practise solo.', 429]
      if (action === 'create') {
        await run('INSERT INTO league_matches(room,host_id,problem) VALUES(?,?,?)', [
          randomBytes(16).toString('hex'),
          member,
          randomInt(6),
        ])
        await run("DELETE FROM league_matches WHERE created<now()-interval '24 hours'")
      } else {
        const joined = await run(
          `UPDATE league_matches SET guest_id=?,started=now() WHERE room=? AND guest_id IS NULL
        AND host_id<>? AND NOT cancelled AND ${waiting}>now() RETURNING room`,
          [member, room, member],
        )
        if (!joined.rows.length) return ['This invite is unavailable or expired.', 409]
      }
    })
    if (issue) return refuse(res, ...issue)
  } else if (action === 'cancel' && shape(data, 'room') && valid) {
    const item = await one(
      'UPDATE league_matches SET cancelled=true WHERE room=? AND host_id=? AND guest_id IS NULL RETURNING room',
      [room, member],
    )
    if (!item) return refuse(res, 'The match has already started.', 409)
  } else if (
    action === 'submit' &&
    shape(data, 'room', 'score') &&
    valid &&
    digits(score, 101) &&
    score % 20 === 0
  ) {
    const item = await one(
      `UPDATE league_matches SET a=CASE WHEN host_id=? THEN ?::smallint ELSE a END,
      b=CASE WHEN guest_id=? THEN ?::smallint ELSE b END WHERE room=? AND NOT cancelled AND ${playing}>now()
      AND ((host_id=? AND a IS NULL) OR (guest_id=? AND b IS NULL)) RETURNING room`,
      [member, score, member, score, room, member, member],
    )
    if (!item) return refuse(res, 'The clock expired, the score was already locked or the room changed.', 409)
  } else return refuse(res)
  res.json(await battleState(session))
}

export function leagueRoutes(api, { currentUser, requireUser }) {
  for (const [path, show, update] of [
    ['/api/league', async (session) => dashboard(await membership(session)), updateGroup],
    ['/api/battle', battleState, updateBattle],
  ]) {
    api.get(path, async (req, res) => {
      const session = await currentUser(req)
      if (!session) return res.json({ signedIn: false })
      await initLeague()
      res.json(await show(session))
    })
    api.post(path, async (req, res) => {
      const session = await requireUser(req, res)
      if (!session) return
      await initLeague()
      await update(req, res, session)
    })
  }
}
