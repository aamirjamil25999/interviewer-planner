const KEY = 'interviewer-planner-setup'
const PROGRESS_KEY = 'interviewer-planner-progress'
const OPEN_KEY = 'interviewer-planner-open'

export function loadSetup() {
  try {
    localStorage.removeItem(KEY)
    const data = JSON.parse(sessionStorage.getItem(KEY) || 'null')
    if (!data || typeof data !== 'object') return null
    if (String(data.candidateName || '').trim().length < 2) return null
    if (!data.role || !data.experienceId || !data.goal) return null
    if (!Array.isArray(data.skills) || !data.skills.length) return null
    return data
  } catch {
    return null
  }
}

export function saveSetup(setup) {
  try { sessionStorage.setItem(KEY, JSON.stringify(setup)) } catch {}
}

export function loadOpenInterview() {
  try { return localStorage.getItem(OPEN_KEY) || '' } catch { return '' }
}

export function rememberOpenInterview(id) {
  try {
    if (!id) localStorage.removeItem(OPEN_KEY)
    else localStorage.setItem(OPEN_KEY, id)
  } catch {}
}

export function loadProgress() {
  try {
    const data = JSON.parse(localStorage.getItem(PROGRESS_KEY) || '[]')
    return Array.isArray(data) ? data : []
  } catch {
    return []
  }
}

export function rememberProgress(interview) {
  if (!interview?.id || interview.status !== 'completed') return
  const sessions = loadProgress().filter((item) => item.id !== interview.id)
  const bySkill = {}
  for (const question of interview.questions || []) {
    if (question.score == null) continue
    const list = bySkill[question.skill] || []
    list.push(Math.round(question.score))
    bySkill[question.skill] = list
  }
  sessions.push({
    id: interview.id,
    at: interview.createdAt,
    score: Math.round(interview.overallScore || 0),
    skills: bySkill,
  })
  try { localStorage.setItem(PROGRESS_KEY, JSON.stringify(sessions.slice(-8))) } catch {}
}

export function guestTrend() {
  const sessions = loadProgress()
  const bySkill = {}
  for (const session of sessions) {
    for (const [skill, scores] of Object.entries(session.skills || {})) {
      bySkill[skill] = [...(bySkill[skill] || []), ...scores]
    }
  }
  return {
    overall: sessions.slice(-5).map((session) => ({
      id: session.id,
      at: session.at,
      score: session.score,
    })),
    skills: Object.entries(bySkill).map(([skill, scores]) => ({
      skill,
      scores: scores.slice(-5),
    })),
  }
}
