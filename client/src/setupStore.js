const KEY = 'interviewer-planner-setup'

export function loadSetup() {
  try {
    const data = JSON.parse(localStorage.getItem(KEY) || 'null')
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
  localStorage.setItem(KEY, JSON.stringify(setup))
}
