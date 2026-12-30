import { displayFeedback } from './evaluate.js'

export function averageScore(questions) {
  const scores = questions.map((question) => question.score || 0)
  const mean = scores.reduce((sum, score) => sum + score, 0) / scores.length
  return Math.round(mean * 10)
}

function hintLine(concepts) {
  const labels = (concepts || [])
    .map((concept) => String(concept.label || '').trim())
    .filter(Boolean)
    .slice(0, 3)
  if (!labels.length) return ''
  if (labels.length === 1) return `Cover ${labels[0]}.`
  return `Cover ${labels.slice(0, -1).join(', ')}, and ${labels[labels.length - 1]}.`
}

export function publicInterview(interview) {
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
      templateId: question.templateId,
      position: question.position,
      skill: question.skill,
      topic: question.topic,
      prompt: question.prompt,
      hint: hintLine(question.concepts),
      isFollowUp: question.isFollowUp,
      refs: question.refs,
      answer: question.answer,
      score: question.score,
      feedback: displayFeedback(question, interview.round),
    })),
  }
}
