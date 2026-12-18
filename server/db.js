import { maxAcademyScore } from './academy-limits.js'
import { isPreview } from './runtime.js'
import pg from 'pg'
import { loadEnv } from './env.js'

loadEnv()

const { Pool } = pg

const preview = isPreview()
const url = preview ? process.env.PREVIEW_DATABASE_URL : process.env.DATABASE_URL
export const temporary = preview && !url

function postgres(value) {
  if (!value) throw new Error('DATABASE_URL is required.')
  const dbUrl = new URL(value)
  const local = ['localhost', '127.0.0.1', '[::1]'].includes(dbUrl.hostname)
  for (const key of ['sslmode', 'ssl', 'sslcert', 'sslkey', 'sslrootcert'])
    dbUrl.searchParams.delete(key)
  return new Pool({
    connectionString: dbUrl.href,
    max: 5,
    connectionTimeoutMillis: 8000,
    ssl: local ? false : { rejectUnauthorized: true, ca: process.env.DATABASE_CA || undefined },
  })
}
const pool = temporary ? null : postgres(url)
let memory
export { q, one, many, withTx }

function sql(text) {
  let index = 0
  return text.replace(/\?/g, () => `$${++index}`)
}

async function q(text, params = []) {
  if (temporary) {
    if (!params.length && text.trim().includes(';')) return memory.exec(text)
    const result = await memory.query(sql(text), params)
    return { ...result, rowCount: result.affectedRows }
  }
  return pool.query(sql(text), params)
}

async function one(text, params) {
  const result = await q(text, params)
  return result.rows[0] || null
}

async function many(text, params) {
  const result = await q(text, params)
  return result.rows
}

async function withTx(run) {
  if (temporary)
    return memory.transaction((tx) => run((text, params = []) => tx.query(sql(text), params)))
  const client = await pool.connect()
  const query = (text, params = []) => client.query(sql(text), params)
  try {
    await client.query('BEGIN')
    const result = await run(query)
    await client.query('COMMIT')
    return result
  } catch (error) {
    await client.query('ROLLBACK')
    throw error
  } finally {
    client.release()
  }
}

let pending
export function ready() {
  if (!pending)
    pending = initialize().catch((error) => {
      pending = null
      throw error
    })
  return pending
}
async function initialize() {
  if (temporary) {
    const { PGlite } = await import('@electric-sql/pglite')
    memory = await PGlite.create()
  }
  const schema = await one(`SELECT to_regclass('account_links') AS installed,
    to_regclass('prep_contest') AS contest, to_regclass('academy_progress') AS academy,
    to_regclass('academy_scores') AS academy_scores,
    (SELECT count(*) FROM pg_constraint
     WHERE (conrelid=to_regclass('academy_progress') AND conname='academy_progress_score_v2')
        OR (conrelid=to_regclass('academy_scores') AND conname='academy_scores_score_v2'))::int AS updated_bounds`)
  if (!schema.installed) await q(`
  CREATE TABLE IF NOT EXISTS users (
    id TEXT PRIMARY KEY,
    email TEXT NOT NULL UNIQUE,
    name TEXT NOT NULL,
    password_hash TEXT NOT NULL,
    password_salt TEXT NOT NULL,
    role_id TEXT NOT NULL DEFAULT '',
    role_title TEXT NOT NULL DEFAULT '',
    experience_id TEXT NOT NULL DEFAULT '',
    goal_id TEXT NOT NULL DEFAULT '',
    skills TEXT NOT NULL DEFAULT '[]',
    cv_text TEXT NOT NULL DEFAULT '',
    company TEXT NOT NULL DEFAULT '',
    job_description TEXT NOT NULL DEFAULT '',
    round_id TEXT NOT NULL DEFAULT 'technical',
    created_at TEXT NOT NULL
  );

  CREATE TABLE IF NOT EXISTS prep_events (
    day DATE NOT NULL DEFAULT CURRENT_DATE,
    event TEXT NOT NULL,
    total BIGINT NOT NULL DEFAULT 1,
    PRIMARY KEY(day,event)
  );
  CREATE TABLE IF NOT EXISTS prep_invites (
    member TEXT PRIMARY KEY REFERENCES users(id),
    invite TEXT NOT NULL UNIQUE
  );
  CREATE TABLE IF NOT EXISTS prep_referrals (
    invited TEXT PRIMARY KEY REFERENCES users(id),
    sponsor TEXT NOT NULL REFERENCES users(id),
    CHECK (sponsor <> invited)
  );
  CREATE TABLE IF NOT EXISTS prep_stories (
    id TEXT PRIMARY KEY,
    author TEXT NOT NULL REFERENCES users(id),
    parent TEXT REFERENCES prep_stories(id) ON DELETE CASCADE,
    company TEXT NOT NULL,
    role TEXT NOT NULL,
    outcome TEXT NOT NULL,
    body TEXT NOT NULL,
    status TEXT NOT NULL DEFAULT 'pending',
    created TIMESTAMPTZ NOT NULL DEFAULT now()
  );
  CREATE TABLE IF NOT EXISTS prep_votes (
    story TEXT REFERENCES prep_stories(id) ON DELETE CASCADE,
    voter TEXT REFERENCES users(id),
    PRIMARY KEY(story,voter)
  );
  CREATE TABLE IF NOT EXISTS prep_members (
    member TEXT PRIMARY KEY REFERENCES users(id),
    code TEXT NOT NULL,
    alias TEXT NOT NULL,
    joined TIMESTAMPTZ NOT NULL DEFAULT now()
  );
  CREATE INDEX IF NOT EXISTS prep_members_code ON prep_members(code);

  CREATE TABLE IF NOT EXISTS sessions (
    token_hash TEXT PRIMARY KEY,
    user_id TEXT NOT NULL REFERENCES users(id),
    expires_at TEXT NOT NULL
  );

  CREATE TABLE IF NOT EXISTS interviews (
    id TEXT PRIMARY KEY,
    created_at TEXT NOT NULL,
    candidate_name TEXT NOT NULL,
    role TEXT NOT NULL,
    level TEXT NOT NULL,
    experience_years DOUBLE PRECISION NOT NULL,
    skills TEXT NOT NULL,
    cv_text TEXT NOT NULL DEFAULT '',
    domain TEXT NOT NULL DEFAULT '',
    status TEXT NOT NULL,
    overall_score DOUBLE PRECISION,
    summary TEXT,
    goal TEXT NOT NULL DEFAULT '',
    question_source TEXT NOT NULL DEFAULT 'built-in',
    user_id TEXT,
    company TEXT NOT NULL DEFAULT '',
    job_description TEXT NOT NULL DEFAULT '',
    round_type TEXT NOT NULL DEFAULT 'technical'
  );

  CREATE TABLE IF NOT EXISTS questions (
    id TEXT PRIMARY KEY,
    interview_id TEXT NOT NULL REFERENCES interviews(id),
    position INTEGER NOT NULL,
    template_id TEXT NOT NULL,
    skill TEXT NOT NULL,
    topic TEXT NOT NULL,
    prompt TEXT NOT NULL,
    concepts TEXT NOT NULL,
    refs TEXT NOT NULL,
    stretch TEXT NOT NULL DEFAULT '',
    answer TEXT,
    score DOUBLE PRECISION,
    feedback TEXT,
    is_followup BOOLEAN NOT NULL DEFAULT FALSE
  );
`).then(() =>
          q(`
    ALTER TABLE interviews ADD COLUMN IF NOT EXISTS goal TEXT NOT NULL DEFAULT '';
    ALTER TABLE interviews ADD COLUMN IF NOT EXISTS question_source TEXT NOT NULL DEFAULT 'built-in';
    ALTER TABLE interviews ADD COLUMN IF NOT EXISTS user_id TEXT;
    ALTER TABLE interviews ADD COLUMN IF NOT EXISTS company TEXT NOT NULL DEFAULT '';
    ALTER TABLE interviews ADD COLUMN IF NOT EXISTS job_description TEXT NOT NULL DEFAULT '';
    ALTER TABLE interviews ADD COLUMN IF NOT EXISTS round_type TEXT NOT NULL DEFAULT 'technical';
    ALTER TABLE questions ADD COLUMN IF NOT EXISTS is_followup BOOLEAN NOT NULL DEFAULT FALSE;
    ALTER TABLE users ADD COLUMN IF NOT EXISTS company TEXT NOT NULL DEFAULT '';
    ALTER TABLE users ADD COLUMN IF NOT EXISTS job_description TEXT NOT NULL DEFAULT '';
    ALTER TABLE users ADD COLUMN IF NOT EXISTS round_id TEXT NOT NULL DEFAULT 'technical';
    CREATE INDEX IF NOT EXISTS questions_by_interview ON questions(interview_id,position);
    CREATE INDEX IF NOT EXISTS stories_by_state ON prep_stories(status,created DESC);
    CREATE INDEX IF NOT EXISTS interviews_by_member_date ON interviews(user_id,created_at DESC);
    ALTER TABLE users ADD COLUMN IF NOT EXISTS verified_at TIMESTAMPTZ;
    CREATE INDEX IF NOT EXISTS sessions_by_user ON sessions(user_id);
    CREATE TABLE IF NOT EXISTS account_links(
      member TEXT REFERENCES users(id) ON DELETE CASCADE,
      purpose TEXT CHECK(purpose IN ('verify','reset')),
      digest TEXT NOT NULL UNIQUE,
      expires_at TIMESTAMPTZ NOT NULL,
      PRIMARY KEY(member,purpose)
    );
  `),
        )
  // One optional weekly score per current group member. Never store submitted code.
  if (!schema.contest) await q(`
    CREATE TABLE IF NOT EXISTS prep_contest (
      member TEXT PRIMARY KEY REFERENCES prep_members(member) ON DELETE CASCADE,
      alias TEXT NOT NULL,
      week_start TEXT NOT NULL,
      score SMALLINT NOT NULL CHECK(score BETWEEN 0 AND 100)
    )`)
  // A private sync never publishes a score. Sharing creates an independent
  // snapshot scoped to the current membership, cleared on leaving the group.
  if (!schema.academy || !schema.academy_scores || schema.updated_bounds !== 2) await withTx(async query => {
    await query('SELECT pg_advisory_xact_lock(7572463)')
    await query(`
    CREATE TABLE IF NOT EXISTS academy_progress (
      member TEXT PRIMARY KEY REFERENCES users(id) ON DELETE CASCADE,
      history JSONB NOT NULL DEFAULT '{}',
      score SMALLINT NOT NULL DEFAULT 0
    )`)
    await query(`CREATE TABLE IF NOT EXISTS academy_scores (
      member TEXT PRIMARY KEY REFERENCES prep_members(member) ON DELETE CASCADE,
      alias TEXT NOT NULL,
      score SMALLINT NOT NULL
    )`)
    // Widen the original 1055 bounds once, under the same transaction as
    // table creation. Preserve every learner's saved history and shared score.
    for (const [table, minimum] of [['academy_progress', 0], ['academy_scores', 1]]) {
      const updated = await query(
        "SELECT 1 FROM pg_constraint WHERE conrelid=to_regclass(?) AND conname=?",
        [table, table + '_score_v2'],
      )
      if (!updated.rows.length)
        await query(`ALTER TABLE ${table}
          DROP CONSTRAINT IF EXISTS ${table}_score_check,
          ADD CONSTRAINT ${table}_score_v2 CHECK(score BETWEEN ${minimum} AND ${maxAcademyScore})`)
    }
  })
}

export async function recentTemplateIds(userId) {
  const rows = await many(
    'SELECT template_id FROM questions WHERE interview_id=(SELECT id FROM interviews WHERE user_id=? ORDER BY created_at DESC LIMIT 1)',
    [userId],
  )
  return rows.map((row) => row.template_id)
}

export async function insertInterview(interview, questions) {
  await withTx(async (query) => {
    await query(
      `INSERT INTO interviews (
        id, created_at, candidate_name, role, level, experience_years,
        skills, cv_text, domain, status, goal, question_source, user_id,
        company, job_description, round_type
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, 'in_progress', ?, ?, ?, ?, ?, ?)`,
      [
        interview.id,
        interview.createdAt,
        interview.candidateName,
        interview.role,
        interview.level,
        interview.experienceYears,
        JSON.stringify(interview.skills),
        interview.cvText,
        interview.domain,
        interview.goal,
        interview.questionSource,
        interview.userId,
        interview.company || '',
        interview.jobDescription || '',
        interview.round || 'technical',
      ],
    )

    await query(
      `INSERT INTO questions (
          id, interview_id, position, template_id, skill, topic, prompt,
          concepts, refs, stretch
        ) VALUES ${questions.map(() => '(?,?,?,?,?,?,?,?,?,?)').join(',')}`,
      questions.flatMap((question) => [
        question.id,
        interview.id,
        question.position,
        question.templateId,
        question.skill,
        question.topic,
        question.prompt,
        JSON.stringify(question.concepts),
        JSON.stringify(question.refs),
        question.stretch || '',
      ]),
    )
  })
}

function parseQuestion(row) {
  return {
    id: row.id,
    interviewId: row.interview_id,
    position: row.position,
    templateId: row.template_id,
    skill: row.skill,
    topic: row.topic,
    prompt: row.prompt,
    concepts: JSON.parse(row.concepts),
    refs: JSON.parse(row.refs),
    stretch: row.stretch,
    isFollowUp: Boolean(row.is_followup),
    answer: row.answer,
    score: row.score,
    feedback: row.feedback ? JSON.parse(row.feedback) : null,
  }
}

export async function getInterview(id) {
  const row = await one(
    `SELECT i.*, (SELECT json_agg(q ORDER BY q.position) FROM questions q WHERE q.interview_id=i.id) AS items FROM interviews i WHERE i.id=?`,
    [id],
  )
  if (!row) return null
  const questions = (row.items || []).map(parseQuestion)
  return {
    id: row.id,
    createdAt: row.created_at,
    candidateName: row.candidate_name,
    role: row.role,
    level: row.level,
    experienceYears: row.experience_years,
    skills: JSON.parse(row.skills),
    cvText: row.cv_text,
    domain: row.domain,
    goal: row.goal || '',
    company: row.company || '',
    jobDescription: row.job_description || '',
    round: row.round_type || 'technical',
    questionSource: row.question_source || 'built-in',
    userId: row.user_id || '',
    status: row.status,
    overallScore: row.overall_score,
    summary: row.summary,
    questions,
  }
}

export async function listInterviews(userId) {
  const rows = await many(
    `SELECT id, created_at, candidate_name, role, level, status, overall_score
     FROM interviews WHERE user_id = ? ORDER BY created_at DESC LIMIT 20`,
    [userId],
  )
  return rows.map((row) => ({
    id: row.id,
    createdAt: row.created_at,
    candidateName: row.candidate_name,
    role: row.role,
    level: row.level,
    status: row.status,
    overallScore: row.overall_score,
  }))
}

export async function listRecentInterviewsForAdmin() {
  return many(
    `SELECT i.id, i.created_at, i.candidate_name, i.role, i.level, i.round_type,
            i.status, i.overall_score, u.email, u.name AS account_name
     FROM interviews i
     LEFT JOIN users u ON u.id = i.user_id
     ORDER BY i.created_at DESC
     LIMIT 12`,
  )
}

export async function adminTotals() {
  const row = await one(
    `SELECT
       (SELECT COUNT(*)::int FROM users) AS accounts,
       (SELECT COUNT(*)::int FROM interviews) AS mocks,
       (SELECT COUNT(*)::int FROM interviews WHERE status = 'completed') AS finished`,
  )
  return row || { accounts: 0, mocks: 0, finished: 0 }
}

export async function listUsersForAdmin() {
  return many(
    `SELECT u.id, u.email, u.name, u.role_title, u.experience_id, u.goal_id,
            u.company, u.created_at,
            COUNT(i.id)::int AS interviews,
            COUNT(i.id) FILTER (WHERE i.status = 'completed')::int AS completed
     FROM users u
     LEFT JOIN interviews i ON i.user_id = u.id
     GROUP BY u.id
     ORDER BY u.created_at DESC`,
  )
}

export async function saveAnswer(questionId, answer, score, feedback) {
  return (
    (
      await q(
        'UPDATE questions SET answer = ?, score = ?, feedback = ? WHERE id = ? AND answer IS NULL',
        [answer, score, JSON.stringify(feedback), questionId],
      )
    ).rowCount === 1
  )
}

export async function createUser(user) {
  await q(
    `INSERT INTO users (
      id, email, name, password_hash, password_salt, created_at
    ) VALUES (?, ?, ?, ?, ?, ?)`,
    [user.id, user.email, user.name, user.passwordHash, user.passwordSalt, user.createdAt],
  )
}

export async function findUserByEmail(email) {
  return one('SELECT * FROM users WHERE email = ?', [email])
}

export async function findUserById(id) {
  return one('SELECT * FROM users WHERE id = ?', [id])
}

export async function updateUserProfile(id, profile) {
  await q(
    `UPDATE users SET
      name = ?, role_id = ?, role_title = ?, experience_id = ?,
      goal_id = ?, skills = ?, cv_text = ?,
      company = ?, job_description = ?, round_id = ?
     WHERE id = ?`,
    [
      profile.name,
      profile.roleId,
      profile.roleTitle,
      profile.experienceId,
      profile.goalId,
      JSON.stringify(profile.skills),
      profile.cvText,
      profile.company || '',
      profile.jobDescription || '',
      profile.roundId || 'technical',
      id,
    ],
  )
}

export async function insertFollowUp(interviewId, afterPosition, question) {
  await withTx(async (query) => {
    await query(
      `UPDATE questions SET position = position + 1
       WHERE interview_id = ? AND position > ?`,
      [interviewId, afterPosition],
    )
    await query(
      `INSERT INTO questions (
        id, interview_id, position, template_id, skill, topic, prompt,
        concepts, refs, stretch, is_followup
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, TRUE)`,
      [
        question.id,
        interviewId,
        afterPosition + 1,
        question.templateId,
        question.skill,
        question.topic,
        question.prompt,
        JSON.stringify(question.concepts || []),
        JSON.stringify(question.refs || []),
        question.stretch || '',
      ],
    )
  })
}

export async function skillProgress(userId) {
  const interviews = (
    await many(
      `SELECT id, created_at, overall_score
     FROM interviews
     WHERE user_id = ? AND status = 'completed' AND overall_score IS NOT NULL
     ORDER BY created_at DESC LIMIT 5`,
      [userId],
    )
  ).reverse()
  const scores = await many(
    `SELECT skill,score FROM (SELECT q.skill, q.score, row_number() OVER (PARTITION BY q.skill ORDER BY i.created_at DESC,q.position DESC) AS rank
     FROM questions q
     JOIN interviews i ON i.id = q.interview_id
     WHERE i.user_id = ? AND i.status = 'completed' AND q.score IS NOT NULL
     ) AS recent WHERE rank<=5 ORDER BY rank DESC`,
    [userId],
  )
  const bySkill = new Map()
  for (const row of scores) {
    const list = bySkill.get(row.skill) || []
    list.push(Math.round(row.score))
    bySkill.set(row.skill, list)
  }
  return {
    overall: interviews.map((row) => ({
      id: row.id,
      at: row.created_at,
      score: Math.round(row.overall_score),
    })),
    skills: [...bySkill.entries()].map(([skill, list]) => ({
      skill,
      scores: list.slice(-5),
    })),
  }
}

export async function createSession(tokenHash, userId, expiresAt) {
  await q('INSERT INTO sessions (token_hash, user_id, expires_at) VALUES (?, ?, ?)', [
    tokenHash,
    userId,
    expiresAt,
  ])
}

export async function findSession(tokenHash) {
  return one(
    'SELECT u.* FROM sessions s JOIN users u ON s.user_id=u.id WHERE token_hash = ? AND expires_at::timestamptz>now()',
    [tokenHash],
  )
}

export async function deleteSession(tokenHash) {
  await q('DELETE FROM sessions WHERE token_hash = ?', [tokenHash])
}

export async function completeInterview(id, overallScore, summary) {
  await q(
    `UPDATE interviews
     SET status = 'completed', overall_score = ?, summary = ?
     WHERE id = ?`,
    [overallScore, summary, id],
  )
}
