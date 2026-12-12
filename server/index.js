import { loadEnv } from './env.js'
import {community} from './community.js'
import {q,one,many} from './db.js'
import express from 'express'
import cors from 'cors'
import crypto from 'node:crypto'
import { extractText, getDocumentProxy } from 'unpdf'
import {
  buildQuestions,
  detectDomain,
  ROLES,
  SKILL_LIST,
} from './questions.js'
import { aiEnabled, followUpWithGroq, generateWithGroq, reviewWithGroq } from './ai.js'
import { EXPERIENCE, GOALS } from './profile.js'
import { buildModelAnswer, evaluateAnswer, summarize, unknownAnswer } from './evaluate.js'
import { buildCodingQuestions } from './coding.js'
import { buildRoundQuestions, localFollowUp, ROUNDS } from './rounds.js'
import {
  checkPassword,
  hashPassword,
  hashToken,
  sessionToken,
} from './passwords.js'

loadEnv()
import {
  completeInterview,
  createSession,
  createUser,
  deleteSession,
  findSession,
  findUserByEmail,
  findUserById,
  getInterview,
  insertFollowUp,
  insertInterview,
  adminTotals,
  listInterviews,
  listRecentInterviewsForAdmin,
  listUsersForAdmin,
  recentTemplateIds,
  ready,
  saveAnswer,
  skillProgress,
  updateUserProfile,
} from './db.js'

const app = express()
app.use(cors())
app.use(express.json({ limit: '8mb' }))

const LEVELS = ['beginner', 'intermediate', 'advanced']
const COOKIE = 'ip_session'
const SESSION_MS = 14 * 24 * 60 * 60 * 1000

function readToken(req) {
  const raw = req.headers.cookie || ''
  const part = raw.split(';').map((item) => item.trim()).find((item) => item.startsWith(`${COOKIE}=`))
  return part ? decodeURIComponent(part.slice(COOKIE.length + 1)) : ''
}

function writeSession(res, token) {
  const secure = process.env.VERCEL ? '; Secure' : ''
  res.setHeader(
    'Set-Cookie',
    `${COOKIE}=${token}; HttpOnly; Path=/; Max-Age=${SESSION_MS / 1000}; SameSite=Lax${secure}`
  )
}

function clearSession(res) {
  res.setHeader('Set-Cookie', `${COOKIE}=; HttpOnly; Path=/; Max-Age=0; SameSite=Lax`)
}

function publicUser(row) {
  const skills = JSON.parse(row.skills || '[]')
  const experience = EXPERIENCE.find((item) => item.id === row.experience_id)
  const goal = GOALS.find((item) => item.id === row.goal_id)
  return {
    id: row.id,
    email: row.email,
    name: row.name,
    roleId: row.role_id || '',
    role: row.role_title || '',
    experienceId: row.experience_id || '',
    experience: experience?.label || '',
    goalId: row.goal_id || '',
    goal: goal?.label || '',
    skills,
    cvText: row.cv_text || '',
    company: row.company || '',
    jobDescription: row.job_description || '',
    roundId: row.round_id || 'technical',
    profileReady: Boolean(row.role_title && row.experience_id && row.goal_id && skills.length),
    admin: adminEmails().has(String(row.email || '').trim().toLowerCase()),
  }
}

function adminEmails() {
  return new Set(
    String(process.env.ADMIN_EMAILS || '')
      .split(',')
      .map((item) => item.trim().toLowerCase())
      .filter(Boolean)
  )
}

async function currentUser(req) {
  const token = readToken(req)
  if (!token) return null
  const session = await findSession(hashToken(token))
  if (!session || new Date(session.expires_at).getTime() < Date.now()) return null
  const user = await findUserById(session.user_id)
  return user ? { row: user, token } : null
}

async function requireUser(req, res) {
  const session = await currentUser(req)
  if (!session) {
    res.status(401).json({ error: 'Log in to continue.' })
    return null
  }
  return session
}

community(app,{q,one,many,requireUser,publicUser})

app.get('/api/health', (_req, res) => {
  res.json({ ok: true, ai: aiEnabled() })
})

app.get('/api/meta', (_req, res) => {
  res.json({
    skills: SKILL_LIST,
    roles: ROLES,
    levels: LEVELS,
    goals: GOALS,
    experience: EXPERIENCE,
    rounds: ROUNDS,
    ai: aiEnabled(),
  })
})

app.post('/api/cv', async (req, res) => {
  try {
    const name = String(req.body.filename || 'cv.pdf').toLowerCase()
    const payload = String(req.body.data || '')
    const base64 = payload.includes(',') ? payload.split(',').pop() : payload
    if (!base64) return res.status(400).json({ error: 'Choose a CV file.' })
    if (!name.endsWith('.pdf')) {
      return res.status(400).json({ error: 'Upload a PDF, or paste the CV text.' })
    }
    const bytes = new Uint8Array(Buffer.from(base64, 'base64'))
    if (bytes.length > 4 * 1024 * 1024) {
      return res.status(400).json({ error: 'CV file must be under 4 MB.' })
    }
    const pdf = await getDocumentProxy(bytes)
    const extracted = await extractText(pdf, { mergePages: true })
    const text = (Array.isArray(extracted.text) ? extracted.text.join('\n') : String(extracted.text || ''))
      .replace(/\s+\n/g, '\n')
      .trim()
      .slice(0, 15000)
    if (text.length < 20) {
      return res.status(422).json({
        error: 'This PDF has no selectable text. Paste the CV text instead.',
      })
    }
    res.json({ text })
  } catch {
    res.status(422).json({ error: 'Could not read that PDF. Paste the CV text instead.' })
  }
})

app.post('/api/auth/signup', async (req, res) => {
  const name = String(req.body.name || '').trim()
  const email = String(req.body.email || '').trim().toLowerCase()
  const password = String(req.body.password || '')
  if (name.length < 2 || name.length > 80) {
    return res.status(400).json({ error: 'Name must be between 2 and 80 characters.' })
  }
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    return res.status(400).json({ error: 'Enter a valid email address.' })
  }
  if (password.length < 8) {
    return res.status(400).json({ error: 'Password must be at least 8 characters.' })
  }
  if (await findUserByEmail(email)) {
    return res.status(409).json({ error: 'An account with this email already exists. Log in instead.' })
  }
  const { salt, hash } = hashPassword(password)
  const id = crypto.randomUUID()
  await createUser({
    id,
    email,
    name,
    passwordHash: hash,
    passwordSalt: salt,
    createdAt: new Date().toISOString(),
  })
  const invite=String(req.body.invite || '')
  if (/^[0-9a-f]{24}$/.test(invite)) {
    await q('INSERT INTO prep_referrals(invited,sponsor) SELECT ?,member FROM prep_invites WHERE invite=? ON CONFLICT DO NOTHING',[id,invite]).catch(()=>{})
  }
  const token = sessionToken()
  await createSession(hashToken(token), id, new Date(Date.now() + SESSION_MS).toISOString())
  writeSession(res, token)
  res.status(201).json({ user: publicUser(await findUserById(id)) })
})

app.post('/api/auth/login', async (req, res) => {
  const email = String(req.body.email || '').trim().toLowerCase()
  const password = String(req.body.password || '')
  const user = await findUserByEmail(email)
  if (!user || !checkPassword(password, user.password_salt, user.password_hash)) {
    return res.status(401).json({ error: 'Email or password is incorrect.' })
  }
  const token = sessionToken()
  await createSession(hashToken(token), user.id, new Date(Date.now() + SESSION_MS).toISOString())
  writeSession(res, token)
  res.json({ user: publicUser(user) })
})

app.post('/api/auth/logout', async (req, res) => {
  const token = readToken(req)
  if (token) await deleteSession(hashToken(token))
  clearSession(res)
  res.json({ ok: true })
})

app.get('/api/auth/me', async (req, res) => {
  const session = await currentUser(req)
  if (!session) return res.status(401).json({ error: 'Log in to continue.' })
  res.json({ user: publicUser(session.row) })
})

app.put('/api/profile', async (req, res) => {
  const session = await requireUser(req, res)
  if (!session) return
  const name = String(req.body.name || '').trim()
  const roleId = String(req.body.roleId || '')
  const customRole = String(req.body.customRole || '').trim()
  const experienceId = String(req.body.experienceId || '')
  const goalId = String(req.body.goalId || '')
  const skills = Array.isArray(req.body.skills) ? req.body.skills : []
  const cvText = String(req.body.cvText || '').slice(0, 15000)
  const company = String(req.body.company || '').trim().slice(0, 80)
  const jobDescription = String(req.body.jobDescription || '').slice(0, 4000)
  const roundId = ROUNDS.some((item) => item.id === req.body.roundId) ? req.body.roundId : 'technical'
  const role = ROLES.find((item) => item.id === roleId)
  const roleTitle = roleId === 'other' ? customRole : role?.label || ''
  const experience = EXPERIENCE.find((item) => item.id === experienceId)
  const goal = GOALS.find((item) => item.id === goalId)
  const known = new Set(SKILL_LIST.map((skill) => skill.id))
  const cleanSkills = [...new Set(skills.map(String))].filter((id) => known.has(id))

  if (name.length < 2 || name.length > 80) {
    return res.status(400).json({ error: 'Name must be between 2 and 80 characters.' })
  }
  if (!roleTitle || roleTitle.length > 80) {
    return res.status(400).json({ error: 'Choose a role.' })
  }
  if (!experience) return res.status(400).json({ error: 'Choose your experience.' })
  if (!goal) return res.status(400).json({ error: 'Choose a goal.' })
  if (!cleanSkills.length) return res.status(400).json({ error: 'Choose at least one skill.' })

  await updateUserProfile(session.row.id, {
    name,
    roleId: role ? roleId : 'other',
    roleTitle,
    experienceId,
    goalId,
    skills: cleanSkills,
    cvText,
    company,
    jobDescription,
    roundId,
  })
  res.json({ user: publicUser(await findUserById(session.row.id)) })
})

app.get('/api/interviews', async (req, res) => {
  const session = await requireUser(req, res)
  if (!session) return
  res.json({ interviews: await listInterviews(session.row.id) })
})

app.get('/api/progress', async (req, res) => {
  const session = await requireUser(req, res)
  if (!session) return
  res.json(await skillProgress(session.row.id))
})

app.get('/api/admin/users', async (req, res) => {
  const session = await requireUser(req, res)
  if (!session) return
  if (!publicUser(session.row).admin) {
    return res.status(403).json({ error: 'Only an admin can see accounts.' })
  }
  const experience = new Map(EXPERIENCE.map((item) => [item.id, item.label]))
  const goals = new Map(GOALS.map((item) => [item.id, item.label]))
  const totals = await adminTotals()
  const recent = (await listRecentInterviewsForAdmin()).map((row) => ({
    id: row.id,
    name: row.account_name || row.candidate_name,
    email: row.email || '',
    role: row.role,
    level: row.level,
    round: row.round_type || 'technical',
    status: row.status,
    score: row.overall_score,
    createdAt: row.created_at,
  }))
  const users = (await listUsersForAdmin()).map((row) => ({
    id: row.id,
    name: row.name,
    email: row.email,
    role: row.role_title || '',
    experience: experience.get(row.experience_id) || '',
    goal: goals.get(row.goal_id) || '',
    company: row.company || '',
    createdAt: row.created_at,
    interviews: row.interviews,
    completed: row.completed,
  }))
  const activity=await many("SELECT event,sum(total)::int AS count FROM prep_events WHERE day>=CURRENT_DATE-6 GROUP BY event ORDER BY event")
  res.json({ totals, recent, users,activity })
})

app.post('/api/interviews', async (req, res) => {
  const session = await currentUser(req)
  const profile = session ? publicUser(session.row) : null
  const level = String(req.body.level || '')
  const round = ROUNDS.some((item) => item.id === req.body.round) ? req.body.round : ''
  if (!LEVELS.includes(level)) {
    return res.status(400).json({ error: 'Level must be beginner, intermediate, or advanced.' })
  }

  let name
  let role
  let experienceYears
  let cleanSkills
  let cvText
  let goal
  const userId = session ? session.row.id : null

  if (profile?.profileReady && !String(req.body.candidateName || '').trim()) {
    const experienceChoice = EXPERIENCE.find((item) => item.id === profile.experienceId)
    goal = GOALS.find((item) => item.id === profile.goalId)
    name = profile.name
    role = profile.role
    experienceYears = experienceChoice.years
    cleanSkills = profile.skills
    cvText = profile.cvText
  } else {
    name = String(req.body.candidateName || '').trim()
    role = String(req.body.role || '').trim()
    const goalId = String(req.body.goal || '')
    const experienceId = String(req.body.experienceId || '')
    const experienceChoice = EXPERIENCE.find((item) => item.id === experienceId)
    goal = GOALS.find((item) => item.id === goalId)
    experienceYears = experienceChoice ? experienceChoice.years : Number(req.body.experienceYears)
    const skills = Array.isArray(req.body.skills) ? req.body.skills : []
    cvText = String(req.body.cvText || '').slice(0, 15000)
    if (name.length < 2 || name.length > 80) {
      return res.status(400).json({ error: 'Name must be between 2 and 80 characters.' })
    }
    if (!role || role.length > 80) {
      return res.status(400).json({ error: 'Choose a role.' })
    }
    if (!experienceChoice) {
      return res.status(400).json({ error: 'Choose your experience.' })
    }
    if (!goal) {
      return res.status(400).json({ error: 'Choose a goal.' })
    }
    const known = new Set(SKILL_LIST.map((skill) => skill.id))
    cleanSkills = [...new Set(skills.map(String))].filter((id) => known.has(id))
    if (!cleanSkills.length) {
      return res.status(400).json({ error: 'Choose at least one skill.' })
    }
  }

  const roundId = round || (ROUNDS.some((item) => item.id === profile?.roundId) ? profile.roundId : 'technical')
  const company = String(req.body.company || profile?.company || '').trim().slice(0, 80)
  const jobDescription = String(req.body.jobDescription || profile?.jobDescription || '').slice(0, 4000)
  const knownSkills = new Set([...SKILL_LIST.map((skill) => skill.id), 'screen', 'behavioral'])
  const focusSkills = [...new Set((Array.isArray(req.body.focusSkills) ? req.body.focusSkills : []).map(String))]
    .filter((id) => knownSkills.has(id))
  const focusTopics = (Array.isArray(req.body.focusTopics) ? req.body.focusTopics : [])
    .map((topic) => String(topic).replace(/\s+/g, ' ').trim().slice(0, 80))
    .filter((topic) => topic && !/[\u0900-\u097F]/.test(topic))
    .slice(0, 8)
  if (Array.isArray(req.body.focusSkills) && req.body.focusSkills.length && !focusSkills.length) {
    return res.status(400).json({ error: 'Choose a skill to retry.' })
  }
  if (focusSkills.length) cleanSkills = focusSkills

  const contextText = `${cvText}\n${jobDescription}`
  const local = roundId === 'technical'
    ? buildQuestions({
        skills: cleanSkills,
        level,
        experienceYears,
        cvText: contextText,
        avoidIds: userId ? await recentTemplateIds(userId) : [],
      })
    : roundId === 'coding'
      ? buildCodingQuestions({ skills: cleanSkills, level, company })
      : buildRoundQuestions({ round: roundId, role, level, company, cvText: contextText })
  let questions = local.questions
  let questionSource = 'built-in'
  if (aiEnabled()) {
    try {
      const generated = await generateWithGroq({
        role,
        level,
        experienceYears,
        skills: roundId === 'technical' || roundId === 'coding'
          ? cleanSkills
          : [roundId === 'behavioral' ? 'behavioral' : 'screen'],
        cvText,
        goal: goal.label,
        domain: company || local.domain,
        count: local.questions.length,
        focusTopics,
        round: ROUNDS.find((item) => item.id === roundId)?.label || roundId,
        company,
        jobDescription,
      })
      if (generated.length) {
        questions = generated
        questionSource = 'ai'
      }
    } catch (error) {
      console.error('Question generation failed:', error.message)
    }
  }

  const interview = {
    id: crypto.randomUUID(),
    createdAt: new Date().toISOString(),
    candidateName: name,
    role,
    level,
    experienceYears,
    skills: roundId === 'technical' || roundId === 'coding' ? local.skills : cleanSkills,
    cvText,
    domain: detectDomain(contextText) || (company ? company.toLowerCase() : local.domain),
    goal: goal.label,
    questionSource,
    userId,
    company,
    jobDescription,
    round: roundId,
  }

  const storedQuestions = questions.map((question, index) => ({
    ...question,
    id: crypto.randomUUID(),
    position: index + 1,
  }))

  try {
    await insertInterview(interview, storedQuestions)
    res.status(201).json(publicInterview(await getInterview(interview.id)))
  } catch (error) {
    console.error(error)
    res.status(500).json({ error: 'Could not start the interview.' })
  }
})

async function canReadInterview(req, interview) {
  if (!interview) return false
  if (!interview.userId) return true
  const session = await currentUser(req)
  return Boolean(session && session.row.id === interview.userId)
}

app.get('/api/interviews/:id', async (req, res) => {
  const interview = await getInterview(req.params.id)
  if (!(await canReadInterview(req, interview))) {
    return res.status(404).json({ error: 'Interview not found.' })
  }
  res.json(publicInterview(interview))
})

app.post('/api/interviews/:id/answers', async (req, res) => {
  const interview = await getInterview(req.params.id)
  if (!(await canReadInterview(req, interview))) {
    return res.status(404).json({ error: 'Interview not found.' })
  }

  const question = interview.questions.find((item) => item.id === req.body.questionId)
  if (!question) return res.status(404).json({ error: 'Question not found.' })
  if (question.answer) {
    return res.status(409).json({ error: 'This question already has an answer.' })
  }

  const unknown = req.body.unknown === true
  const answer = unknown
    ? "I don't know."
    : String(req.body.answer || '').trim().slice(0, 8000)
  if (!unknown && answer.length < 2) {
    return res.status(400).json({ error: 'Say or type an answer, then submit.' })
  }

  const context = {
    round: interview.round,
    coding: interview.round === 'coding' && !question.isFollowUp,
    cvText: `${interview.cvText || ''}\n${interview.jobDescription || ''}`,
  }
  let feedback
  if (unknown) {
    feedback = unknownAnswer(question, context)
  } else if (aiEnabled()) {
    try {
      feedback = await reviewWithGroq({
        question,
        answer,
        level: interview.level,
        role: interview.role,
        goal: interview.goal,
        round: interview.round,
        company: interview.company,
        cvText: context.cvText,
      })
      if (!feedback.modelAnswer) feedback.modelAnswer = buildModelAnswer(question, context.cvText)
    } catch (error) {
      console.error('Review failed:', error.message)
      feedback = { ...evaluateAnswer(question, answer, interview.level, context), source: 'Expected points' }
    }
  } else {
    feedback = { ...evaluateAnswer(question, answer, interview.level, context), source: 'Expected points' }
  }
  await saveAnswer(question.id, answer, feedback.score, feedback)

  if (!unknown && !question.isFollowUp) {
    const mode = feedback.score < 5 ? 'narrow' : feedback.score < 8 ? 'probe' : 'tradeoff'
    let follow = localFollowUp({ question, feedback, mode })
    if (aiEnabled()) {
      try {
        follow = await followUpWithGroq({
          question,
          answer,
          feedback,
          mode,
          role: interview.role,
          round: interview.round,
          company: interview.company,
        })
      } catch (error) {
        console.error('Follow-up failed:', error.message)
      }
    }
    try {
      await insertFollowUp(interview.id, question.position, {
        ...follow,
        id: crypto.randomUUID(),
      })
    } catch (error) {
      console.error('Could not save follow-up:', error.message)
    }
  }

  const updated = await getInterview(interview.id)
  const answered = updated.questions.filter((item) => item.answer)
  if (answered.length === updated.questions.length) {
    const overall = averageScore(updated.questions)
    await completeInterview(updated.id, overall, summarize(overall))
  }

  res.json(publicInterview(await getInterview(interview.id)))
})

function averageScore(questions) {
  const scores = questions.map((question) => question.score || 0)
  const mean = scores.reduce((sum, score) => sum + score, 0) / scores.length
  return Math.round(mean * 10)
}

function hintLine(concepts) {
  const labels = (concepts || []).map((concept) => String(concept.label || '').trim()).filter(Boolean).slice(0, 3)
  if (!labels.length) return ''
  if (labels.length === 1) return `Cover ${labels[0]}.`
  return `Cover ${labels.slice(0, -1).join(', ')}, and ${labels[labels.length - 1]}.`
}

function publicInterview(interview) {
  const answered = interview.questions.filter((question) => question.score != null)
  const running = answered.length ? averageScore(answered) : null
  return {
    id: interview.id,
    createdAt: interview.createdAt,
    candidateName: interview.candidateName,
    role: interview.role,
    level: interview.level,
    experienceYears: interview.experienceYears,
    skills: interview.skills,
    domain: interview.domain,
    goal: interview.goal,
    company: interview.company || '',
    round: interview.round || 'technical',
    questionSource: interview.questionSource,
    status: interview.status,
    overallScore: interview.overallScore ?? running,
    summary: interview.summary,
    questions: interview.questions.map((question) => ({
      id: question.id,
      position: question.position,
      skill: question.skill,
      topic: question.topic,
      prompt: question.prompt,
      hint: hintLine(question.concepts),
      isFollowUp: question.isFollowUp,
      refs: question.refs,
      answer: question.answer,
      score: question.score,
      feedback: question.feedback,
    })),
  }
}

export default app

await ready

if (!process.env.VERCEL) {
  const port = process.env.PORT || 4000
  app.listen(port, () => {
    console.log(`interview api on http://localhost:${port}`)
  })
}
