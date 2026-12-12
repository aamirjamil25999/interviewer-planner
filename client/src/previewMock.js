// Temporary previews only. The latest guest mock lives in this tab and cannot enter a leaderboard.
import { buildQuestions, detectDomain } from '../../server/questions.js'
import { buildCodingQuestions } from '../../server/coding.js'
import { buildRoundQuestions, localFollowUp } from '../../server/rounds.js'
import { EXPERIENCE, GOALS } from '../../server/profile.js'
import { evaluateAnswer, unknownAnswer, summarize } from '../../server/evaluate.js'
import { publicInterview, averageScore } from '../../server/interviewView.js'

const key = 'preview-guest'
function write(mock) {
  sessionStorage.setItem(key, JSON.stringify(mock))
  return publicInterview(mock)
}
function load(id) {
  const data = JSON.parse(sessionStorage.getItem(key) || 'null')
  if (!data || data.id !== id) throw Error('Start a new preview mock in this tab.')
  return data
}
export function readMock(id) {
  return publicInterview(load(id))
}
export function start(body) {
  const { role, candidateName, level, round = 'technical', company = '' } = body
  const experienceYears = EXPERIENCE.find((e) => e.id === body.experienceId)?.years
  const goal = GOALS.find((e) => e.id === body.goal)?.label
  const skills = body.focusSkills?.length ? body.focusSkills : body.skills
  if (
    !goal ||
    experienceYears === undefined ||
    !skills?.length ||
    !role?.trim() ||
    candidateName.trim().length < 2
  )
    throw Error('Complete your name, role, experience, goal and skills.')
  const cvText = [body.cvText, body.jobDescription].filter(Boolean).join('\n')
  const options = { role, level, experienceYears, skills, company, cvText, round }
  const bank =
    round === 'technical'
      ? buildQuestions(options)
      : round === 'coding'
        ? buildCodingQuestions(options)
        : buildRoundQuestions(options)
  return write({
    ...options,
    id: 'preview-' + crypto.randomUUID(),
    createdAt: new Date().toISOString(),
    candidateName,
    goal,
    domain: detectDomain(cvText) || company || bank.domain,
    questionSource: 'built-in',
    status: 'in_progress',
    questions: bank.questions.map((q, i) => ({ ...q, id: crypto.randomUUID(), position: i + 1 })),
  })
}
export function submit(id, questionId, text, unknown) {
  const mock = load(id)
  const index = mock.questions.findIndex((q) => q.id === questionId)
  const question = mock.questions[index]
  if (!question || question.answer) throw Error('Question unavailable.')
  const answer = unknown ? "I don't know." : text.trim().slice(0, 8000)
  if (answer.length < 2) throw Error('Please enter an answer.')
  const context = {
    round: mock.round,
    coding: mock.round === 'coding' && !question.isFollowUp,
    cvText: mock.cvText,
  }
  const feedback = unknown
    ? unknownAnswer(question, context)
    : { ...evaluateAnswer(question, answer, mock.level, context), source: 'Expected points' }
  Object.assign(question, { answer, feedback, score: feedback.score })
  if (!unknown && !question.isFollowUp) {
    const mode = feedback.score < 5 ? 'narrow' : feedback.score < 8 ? 'probe' : 'tradeoff'
    mock.questions.splice(index + 1, 0, {
      ...localFollowUp({ question, feedback, mode }),
      id: crypto.randomUUID(),
    })
    mock.questions.forEach((q, i) => (q.position = i + 1))
  }
  if (mock.questions.every((q) => q.answer)) {
    mock.status = 'completed'
    mock.overallScore = averageScore(mock.questions)
    mock.summary = summarize(mock.overallScore)
    mock.cvText = ''
  }
  return write(mock)
}
