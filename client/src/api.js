export async function request(path, options) {
  const response = await fetch(path, {
    credentials: 'include',
    headers: { 'Content-Type': 'application/json' },
    ...options,
  })
  const data = await response.json().catch(() => ({}))
  if (!response.ok || data.error) {
    throw new Error(data.error || 'The request failed.')
  }
  return data
}

export function signup(body) {
  let invite
  try {invite=sessionStorage.getItem('prep-invite')}catch{}
  return request('/api/auth/signup', {
    method: 'POST',
    body: JSON.stringify({ ...body, invite }),
  }).then(data=>{
    try {sessionStorage.removeItem('prep-invite')}catch{}
    return data
  })
}

export function login(body) {
  return request('/api/auth/login', { method: 'POST', body: JSON.stringify(body) })
}

export function logout() {
  return request('/api/auth/logout', { method: 'POST', body: '{}' })
}

export function currentUser() {
  return request('/api/auth/me')
}

export function saveProfile(body) {
  return request('/api/profile', { method: 'PUT', body: JSON.stringify(body) })
}

export function getMeta() {
  return request('/api/meta')
}

export function listInterviews() {
  return request('/api/interviews')
}

export function listUsers() {
  return request('/api/admin/users')
}

export function getProgress() {
  return request('/api/progress')
}

export function uploadCv(filename, data) {
  return request('/api/cv', {
    method: 'POST',
    body: JSON.stringify({ filename, data }),
  })
}

export function createInterview(body) {
  if (__PREVIEW__ && body.candidateName) return import('./previewMock.js').then((m) => m.start(body))
  return request('/api/interviews', {
    method: 'POST',
    body: JSON.stringify(body),
  })
}

export function getInterview(id) {
  if (__PREVIEW__ && id.startsWith('preview-'))
    return import('./previewMock.js').then((m) => m.readMock(id))
  return request(`/api/interviews/${id}`)
}

export function submitAnswer(interviewId, questionId, answer, extra = {}) {
  if (__PREVIEW__ && interviewId.startsWith('preview-'))
    return import('./previewMock.js').then((m) =>
      m.submit(interviewId, questionId, answer, extra.unknown),
    )
  return request(`/api/interviews/${interviewId}/answers`, {
    method: 'POST',
    body: JSON.stringify({ questionId, answer, ...extra }),
  })
}
