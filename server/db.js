import pg from 'pg'
import { loadEnv } from './env.js'

loadEnv()

const { Pool } = pg

if (!process.env.DATABASE_URL) {
  throw new Error(
    'DATABASE_URL is required. Use a local PostgreSQL database, for example postgresql://localhost:5432/interviewer_planner'
  )
}

const connectionString = process.env.DATABASE_URL
const localDatabase = /\/\/(?:[^@/]+@)?(localhost|127\.0\.0\.1)(?::|\/|$)/.test(connectionString)
const pool = new Pool({
  connectionString,
  ssl: localDatabase ? false : { rejectUnauthorized: false },
})

export { q, one, many }

function sql(text) {
  let index = 0
  return text.replace(/\?/g, () => `$${++index}`)
}

function q(text, params = []) {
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

export const ready = q(`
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
  `)
)

export async function recentTemplateIds(userId) {
  const latest = await one(
    'SELECT id FROM interviews WHERE user_id = ? ORDER BY created_at DESC LIMIT 1',
    [userId]
  )
  if (!latest) return []
  const rows = await many('SELECT template_id FROM questions WHERE interview_id = ?', [latest.id])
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
      ]
    )
    for (const question of questions) {
      await query(
        `INSERT INTO questions (
          id, interview_id, position, template_id, skill, topic, prompt,
          concepts, refs, stretch
        ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
        [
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
        ]
      )
    }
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
  const row = await one('SELECT * FROM interviews WHERE id = ?', [id])
  if (!row) return null
  const questions = (await many(
    'SELECT * FROM questions WHERE interview_id = ? ORDER BY position ASC',
    [id]
  )).map(parseQuestion)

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
    [userId]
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
     LIMIT 12`
  )
}

export async function adminTotals() {
  const row = await one(
    `SELECT
       (SELECT COUNT(*)::int FROM users) AS accounts,
       (SELECT COUNT(*)::int FROM interviews) AS mocks,
       (SELECT COUNT(*)::int FROM interviews WHERE status = 'completed') AS finished`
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
     ORDER BY u.created_at DESC`
  )
}

export async function saveAnswer(questionId, answer, score, feedback) {
  await q(
    'UPDATE questions SET answer = ?, score = ?, feedback = ? WHERE id = ?',
    [answer, score, JSON.stringify(feedback), questionId]
  )
}

export async function createUser(user) {
  await q(
    `INSERT INTO users (
      id, email, name, password_hash, password_salt, created_at
    ) VALUES (?, ?, ?, ?, ?, ?)`,
    [user.id, user.email, user.name, user.passwordHash, user.passwordSalt, user.createdAt]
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
    ]
  )
}

export async function insertFollowUp(interviewId, afterPosition, question) {
  await withTx(async (query) => {
    await query(
      `UPDATE questions SET position = position + 1
       WHERE interview_id = ? AND position > ?`,
      [interviewId, afterPosition]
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
      ]
    )
  })
}

export async function skillProgress(userId) {
  const interviews = (await many(
    `SELECT id, created_at, overall_score
     FROM interviews
     WHERE user_id = ? AND status = 'completed' AND overall_score IS NOT NULL
     ORDER BY created_at DESC LIMIT 5`,
    [userId]
  )).reverse()
  const scores = await many(
    `SELECT q.skill, q.score, i.created_at
     FROM questions q
     JOIN interviews i ON i.id = q.interview_id
     WHERE i.user_id = ? AND i.status = 'completed' AND q.score IS NOT NULL
     ORDER BY i.created_at ASC, q.position ASC`,
    [userId]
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
  await q(
    'INSERT INTO sessions (token_hash, user_id, expires_at) VALUES (?, ?, ?)',
    [tokenHash, userId, expiresAt]
  )
}

export async function findSession(tokenHash) {
  return one('SELECT * FROM sessions WHERE token_hash = ?', [tokenHash])
}

export async function deleteSession(tokenHash) {
  await q('DELETE FROM sessions WHERE token_hash = ?', [tokenHash])
}

export async function completeInterview(id, overallScore, summary) {
  await q(
    `UPDATE interviews
     SET status = 'completed', overall_score = ?, summary = ?
     WHERE id = ?`,
    [overallScore, summary, id]
  )
}
