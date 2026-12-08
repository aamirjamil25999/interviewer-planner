import fs from 'node:fs'
import path from 'node:path'
import { DatabaseSync } from 'node:sqlite'

const dataDir = process.env.VERCEL
  ? path.join('/tmp', 'interviewer-planner')
  : path.join(import.meta.dirname, 'data')
fs.mkdirSync(dataDir, { recursive: true })

const db = new DatabaseSync(path.join(dataDir, 'interview.db'))
db.exec(`
  PRAGMA journal_mode = WAL;
  PRAGMA foreign_keys = ON;

  CREATE TABLE IF NOT EXISTS interviews (
    id TEXT PRIMARY KEY,
    created_at TEXT NOT NULL,
    candidate_name TEXT NOT NULL,
    role TEXT NOT NULL,
    level TEXT NOT NULL,
    experience_years REAL NOT NULL,
    skills TEXT NOT NULL,
    cv_text TEXT NOT NULL DEFAULT '',
    domain TEXT NOT NULL DEFAULT '',
    status TEXT NOT NULL,
    overall_score REAL,
    summary TEXT
  );

  CREATE TABLE IF NOT EXISTS questions (
    id TEXT PRIMARY KEY,
    interview_id TEXT NOT NULL,
    position INTEGER NOT NULL,
    template_id TEXT NOT NULL,
    skill TEXT NOT NULL,
    topic TEXT NOT NULL,
    prompt TEXT NOT NULL,
    concepts TEXT NOT NULL,
    refs TEXT NOT NULL,
    stretch TEXT NOT NULL DEFAULT '',
    answer TEXT,
    score REAL,
    feedback TEXT,
    FOREIGN KEY (interview_id) REFERENCES interviews(id)
  );
`)

const interviewColumns = new Set(
  db.prepare('PRAGMA table_info(interviews)').all().map((column) => column.name)
)
if (!interviewColumns.has('goal')) {
  db.exec(`ALTER TABLE interviews ADD COLUMN goal TEXT NOT NULL DEFAULT ''`)
}
if (!interviewColumns.has('question_source')) {
  db.exec(`ALTER TABLE interviews ADD COLUMN question_source TEXT NOT NULL DEFAULT 'built-in'`)
}
if (!interviewColumns.has('user_id')) {
  db.exec(`ALTER TABLE interviews ADD COLUMN user_id TEXT`)
}
if (!interviewColumns.has('company')) {
  db.exec(`ALTER TABLE interviews ADD COLUMN company TEXT NOT NULL DEFAULT ''`)
}
if (!interviewColumns.has('job_description')) {
  db.exec(`ALTER TABLE interviews ADD COLUMN job_description TEXT NOT NULL DEFAULT ''`)
}
if (!interviewColumns.has('round_type')) {
  db.exec(`ALTER TABLE interviews ADD COLUMN round_type TEXT NOT NULL DEFAULT 'technical'`)
}

const questionColumns = new Set(
  db.prepare('PRAGMA table_info(questions)').all().map((column) => column.name)
)
if (!questionColumns.has('is_followup')) {
  db.exec(`ALTER TABLE questions ADD COLUMN is_followup INTEGER NOT NULL DEFAULT 0`)
}

db.exec(`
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

  CREATE TABLE IF NOT EXISTS sessions (
    token_hash TEXT PRIMARY KEY,
    user_id TEXT NOT NULL,
    expires_at TEXT NOT NULL,
    FOREIGN KEY (user_id) REFERENCES users(id)
  );
`)

const userColumns = new Set(
  db.prepare('PRAGMA table_info(users)').all().map((column) => column.name)
)
if (!userColumns.has('company')) {
  db.exec(`ALTER TABLE users ADD COLUMN company TEXT NOT NULL DEFAULT ''`)
}
if (!userColumns.has('job_description')) {
  db.exec(`ALTER TABLE users ADD COLUMN job_description TEXT NOT NULL DEFAULT ''`)
}
if (!userColumns.has('round_id')) {
  db.exec(`ALTER TABLE users ADD COLUMN round_id TEXT NOT NULL DEFAULT 'technical'`)
}

export function recentTemplateIds(userId) {
  const latest = db
    .prepare('SELECT id FROM interviews WHERE user_id = ? ORDER BY created_at DESC LIMIT 1')
    .get(userId)
  if (!latest) return []
  return db
    .prepare('SELECT template_id FROM questions WHERE interview_id = ?')
    .all(latest.id)
    .map((row) => row.template_id)
}

export function insertInterview(interview, questions) {
  db.exec('BEGIN')
  try {
    db.prepare(
      `INSERT INTO interviews (
        id, created_at, candidate_name, role, level, experience_years,
        skills, cv_text, domain, status, goal, question_source, user_id,
        company, job_description, round_type
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, 'in_progress', ?, ?, ?, ?, ?, ?)`
    ).run(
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
      interview.round || 'technical'
    )

    const insertQuestion = db.prepare(
      `INSERT INTO questions (
        id, interview_id, position, template_id, skill, topic, prompt,
        concepts, refs, stretch
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`
    )

    for (const question of questions) {
      insertQuestion.run(
        question.id,
        interview.id,
        question.position,
        question.templateId,
        question.skill,
        question.topic,
        question.prompt,
        JSON.stringify(question.concepts),
        JSON.stringify(question.refs),
        question.stretch || ''
      )
    }
    db.exec('COMMIT')
  } catch (error) {
    db.exec('ROLLBACK')
    throw error
  }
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

export function getInterview(id) {
  const row = db.prepare('SELECT * FROM interviews WHERE id = ?').get(id)
  if (!row) return null
  const questions = db
    .prepare(
      'SELECT * FROM questions WHERE interview_id = ? ORDER BY position ASC'
    )
    .all(id)
    .map(parseQuestion)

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

export function listInterviews(userId) {
  return db
    .prepare(
      `SELECT id, created_at, candidate_name, role, level, status, overall_score
       FROM interviews WHERE user_id = ? ORDER BY created_at DESC LIMIT 20`
    )
    .all(userId)
    .map((row) => ({
      id: row.id,
      createdAt: row.created_at,
      candidateName: row.candidate_name,
      role: row.role,
      level: row.level,
      status: row.status,
      overallScore: row.overall_score,
    }))
}

export function saveAnswer(questionId, answer, score, feedback) {
  db.prepare(
    `UPDATE questions SET answer = ?, score = ?, feedback = ? WHERE id = ?`
  ).run(answer, score, JSON.stringify(feedback), questionId)
}

export function createUser(user) {
  db.prepare(
    `INSERT INTO users (
      id, email, name, password_hash, password_salt, created_at
    ) VALUES (?, ?, ?, ?, ?, ?)`
  ).run(user.id, user.email, user.name, user.passwordHash, user.passwordSalt, user.createdAt)
}

export function findUserByEmail(email) {
  return db.prepare('SELECT * FROM users WHERE email = ?').get(email) || null
}

export function findUserById(id) {
  return db.prepare('SELECT * FROM users WHERE id = ?').get(id) || null
}

export function updateUserProfile(id, profile) {
  db.prepare(
    `UPDATE users SET
      name = ?, role_id = ?, role_title = ?, experience_id = ?,
      goal_id = ?, skills = ?, cv_text = ?,
      company = ?, job_description = ?, round_id = ?
     WHERE id = ?`
  ).run(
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
    id
  )
}

export function insertFollowUp(interviewId, afterPosition, question) {
  db.exec('BEGIN')
  try {
    db.prepare(
      `UPDATE questions SET position = position + 1
       WHERE interview_id = ? AND position > ?`
    ).run(interviewId, afterPosition)
    db.prepare(
      `INSERT INTO questions (
        id, interview_id, position, template_id, skill, topic, prompt,
        concepts, refs, stretch, is_followup
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 1)`
    ).run(
      question.id,
      interviewId,
      afterPosition + 1,
      question.templateId,
      question.skill,
      question.topic,
      question.prompt,
      JSON.stringify(question.concepts || []),
      JSON.stringify(question.refs || []),
      question.stretch || ''
    )
    db.exec('COMMIT')
  } catch (error) {
    db.exec('ROLLBACK')
    throw error
  }
}

export function skillProgress(userId) {
  const interviews = db
    .prepare(
      `SELECT id, created_at, overall_score
       FROM interviews
       WHERE user_id = ? AND status = 'completed' AND overall_score IS NOT NULL
       ORDER BY created_at DESC LIMIT 5`
    )
    .all(userId)
    .reverse()
  const scores = db
    .prepare(
      `SELECT q.skill, q.score, i.created_at
       FROM questions q
       JOIN interviews i ON i.id = q.interview_id
       WHERE i.user_id = ? AND i.status = 'completed' AND q.score IS NOT NULL
       ORDER BY i.created_at ASC, q.position ASC`
    )
    .all(userId)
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

export function createSession(tokenHash, userId, expiresAt) {
  db.prepare(
    `INSERT INTO sessions (token_hash, user_id, expires_at) VALUES (?, ?, ?)`
  ).run(tokenHash, userId, expiresAt)
}

export function findSession(tokenHash) {
  return db.prepare('SELECT * FROM sessions WHERE token_hash = ?').get(tokenHash) || null
}

export function deleteSession(tokenHash) {
  db.prepare('DELETE FROM sessions WHERE token_hash = ?').run(tokenHash)
}

export function completeInterview(id, overallScore, summary) {
  db.prepare(
    `UPDATE interviews
     SET status = 'completed', overall_score = ?, summary = ?
     WHERE id = ?`
  ).run(overallScore, summary, id)
}
