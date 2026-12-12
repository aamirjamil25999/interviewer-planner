import { questions, findQuestion, hr } from './catalog.js'
export function track(event) {
  if (navigator.doNotTrack === '1') return
  fetch('/api/activity', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ event }),
    credentials: 'omit',
    keepalive: true,
    referrerPolicy: 'no-referrer',
  }).catch(() => {})
}
export const dayKey = (date = new Date()) =>
  [
    date.getFullYear(),
    String(date.getMonth() + 1).padStart(2, '0'),
    String(date.getDate()).padStart(2, '0'),
  ].join('-')
export const dayNumber = (key) => Math.floor(Date.parse(key + 'T00:00:00Z') / 86400000)
export const daily = () => questions[dayNumber(dayKey()) % questions.length]
export function read(key, fallback = []) {
  try {
    return JSON.parse(localStorage.getItem('ip:' + key)) ?? fallback
  } catch {
    return fallback
  }
}
export function save(key, value) {
  try {
    localStorage.setItem('ip:' + key, JSON.stringify(value))
    return true
  } catch {
    return false
  }
}
export function record(id, score, skill) {
  const entries = read('activity').filter((e) => !(e.day === dayKey() && e.id === id))
  save('activity', [...entries, { day: dayKey(), id, score, skill }].slice(-400))
}
export function stats(entries = read('activity'), today = dayKey()) {
  const days = new Set(entries.map((e) => dayNumber(e.day)))
  let cursor = dayNumber(today),
    streak = 0
  if (!days.has(cursor)) cursor--
  while (days.has(cursor--)) streak++
  const last = entries.slice(-10)
  return {
    streak,
    xp: entries.length * 10,
    readiness: last.length ? Math.round(last.reduce((sum, e) => sum + e.score, 0) / last.length) : null,
  }
}
export function check(q, text) {
  const input = text.trim().toLowerCase()
  return q.concepts.map(({ label, fix, aliases }) => {
    const token = aliases.find((alias) => {
      const a = alias.trim().toLowerCase()
      if (!a) return false
      if (!/^[a-z]+$/.test(a)) return input.includes(a)
      return input.split(/[^a-z]+/).some((w) => w === a || (a.length > 3 && w.startsWith(a)))
    })
    const i = token ? input.indexOf(token.trim().toLowerCase()) : -1
    return {
      label,
      fix,
      quote: i < 0 ? '' : text.trim().slice(Math.max(0, i - 22), i + token.length + 32),
    }
  })
}
export function speechStats(text, seconds) {
  const words = text.trim().split(/\s+/).filter(Boolean)
  const fillers = text.match(/\b(um+|uh+|basically|actually|you know|matlab|umm+)\b|मतलब/gi) || []
  const suggestions = []
  if (/\bmyself\s+[A-Z]/.test(text))
    suggestions.push('For an introduction try “My name is …” instead of “Myself …”.')
  if (/\bi am agree\b/i.test(text)) suggestions.push('Say “I agree”.')
  if (/\bdiscuss about\b/i.test(text))
    suggestions.push('Use “discuss the project” or “talk about the project”.')
  if (words.length > 50 && !/[.!?।]/.test(text))
    suggestions.push('Add pauses between the problem, action and result.')
  return {
    words: words.length,
    fillers,
    suggestions,
    wpm: seconds >= 10 ? Math.round((words.length * 60) / seconds) : null,
  }
}
const tech = [
  'JavaScript',
  'TypeScript',
  'React',
  'Node.js',
  'Express',
  'SQL',
  'PostgreSQL',
  'MongoDB',
  'Java',
  'Python',
  'Git',
  'Docker',
  'AWS',
  'Redis',
  'C++',
  'C#',
  'CSS',
  'HTML',
  'Kubernetes',
  'Azure',
  'Django',
  'Spring',
  'Go',
  'Linux',
  'Excel',
  'Power BI',
  'REST',
  'API',
  'CI/CD',
  'Next.js',
  'Angular',
  'Selenium',
  'Figma',
  'Machine Learning',
  'MySQL',
  'GCP',
  'Terraform',
  'GraphQL',
  'Tailwind',
]
function extract(text) {
  const clean =
    ' ' +
    text
      .toLowerCase()
      .replace(/\b(node|next|react)[ .]?js\b/g, '$1')
      .replace(/\bpostgres\b/g, 'postgresql')
      .replace(/\bapis\b/g, 'api')
      .replace(/\bci[ /-]cd\b/g, 'ci/cd')
      .replace(/[^a-z0-9+#/]+/g, ' ') +
    ' '
  return tech.filter((k) => clean.includes(' ' + k.toLowerCase().replace('.js', '') + ' '))
}
export function resumeReview(cv, jd = '') {
  const skills = extract(cv),
    target = extract(jd)
  const missing = target.filter((k) => !skills.includes(k))
  const checks = [
    ['Contact email', /\S+@\S+\.\S+/.test(cv), 'Include a working email address.'],
    [
      'Education or training',
      /education|degree|university|college|certification|b\.?tech/i.test(cv),
      'Use a clear education or certification heading.',
    ],
    [
      'Experience or projects',
      /experience|projects?|internship/i.test(cv),
      'Describe a project or internship.',
    ],
    ['Skills', skills.length > 0, 'List tools you have actually used.'],
    [
      'Ownership',
      /\b(built|designed|improved|implemented|created|led|managed|wrote|reduced|delivered)\b/i.test(cv),
      'Start a bullet with an action you took.',
    ],
    [
      'Evidence',
      /\d+\s*(%|ms\b|users\b|hours\b|requests\b|customers\b|seconds\b|tests\b)/i.test(cv),
      'If available, add a real metric, such as time saved or tests run.',
    ],
  ]
  return {
    checks,
    skills,
    missing,
    score: Math.round((checks.filter((c) => c[1]).length * 100) / checks.length),
    match: target.length ? Math.round((1 - missing.length / target.length) * 100) : null,
  }
}
export const tracks = {
  Frontend: ['react', 'javascript', 'htmlcss', 'git'],
  Backend: ['node', 'sql', 'express', 'mongodb', 'systemdesign'],
  'Full stack': ['javascript', 'react', 'node', 'sql', 'express'],
  Java: ['java', 'oops', 'sql', 'dsa'],
  Python: ['python', 'sql', 'dsa', 'git'],
  QA: ['qa', 'sql', 'git'],
  Cloud: ['cloud', 'systemdesign', 'git'],
}
export function schedule(plan, entries) {
  const { role, days, ids = [] } = plan
  const pool = questions.filter((q) => tracks[role].includes(q.skill))
  const seen = new Set(entries.map((e) => e.id))
  const lastBySkill = new Map(entries.map((e) => [e.skill, e]))
  const weak = [...lastBySkill.values()]
    .filter((e) => e.score < 60 && pool.some((q) => q.skill === e.skill))
    .sort((a, b) => a.score - b.score)[0]
  const custom = ids.map(findQuestion).filter(Boolean)
  const ordered = [...new Set([...custom.filter((q) => q !== hr[1]), ...pool])]
  let next = 0,
    prioritised = false
  return Array.from({ length: days }, (_, i) => {
    const date = new Date((dayNumber(plan.start) + i) * 86400000).toISOString().slice(0, 10)
    const done = plan.done?.[i]
    const mock = i === days - 1 || (i + 1) % 7 === 0
    let question =
      i === 0 ? hr[1] : i % 5 === 0 ? hr[(i / 5 + 1) % hr.length] : ordered[next++ % ordered.length]
    if (!done && !mock && date >= dayKey() && weak && !prioritised && i > 0) {
      const pick = pool.find((q) => q.skill === weak.skill && !seen.has(q.id))
      if (pick) {
        question = pick
        prioritised = true
        if (i % 5 !== 0) next--
      }
    }
    if (!mock && !done && seen.has(question.id) && i > 0 && i % 5 !== 0)
      question = ordered.find((q) => !seen.has(q.id)) || question
    if (done && done !== true) question = findQuestion(done) || question
    if (!mock) seen.add(question.id)
    return { date, question, mock, done }
  })
}
