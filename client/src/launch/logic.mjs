export const key = 'ip:sprint:v1'
export const blank = () => ({ completed: {}, projects: {}, skills: {} })
export function read() {
  try {
    const s = JSON.parse(localStorage.getItem(key))
    if (
      s &&
      [s.skills, s.projects, s.completed].every((v) => v && typeof v === 'object' && !Array.isArray(v))
    ) {
      for (const [topic, item] of Object.entries(s.skills)) {
        if (
          !Number.isInteger(item?.score) ||
          !Number.isInteger(item?.total) ||
          item.total <= 0 ||
          item.score < 0 ||
          item.score > item.total
        )
          delete s.skills[topic]
      }
      return s
    }
  } catch {}
  return blank()
}
export function record(id, fields = {}) {
  const s = read()
  s.completed[id] = Date.now()
  if (fields.skill) s.skills[fields.skill] = { score: fields.score, total: fields.total }
  if (fields.project) s.projects[fields.project] = true
  try {
    localStorage.setItem(key, JSON.stringify(s))
    return true
  } catch {
    return false
  }
}
export const topics = {
  javascript: [
    'JavaScript',
    /\b(java\s*script|js|es6)\b/i,
    '/learn/javascript/arrays',
    'You receive an array of orders. How would you deduplicate IDs without changing their first-seen order?',
    'What changes if IDs mix numbers and numeric strings?',
  ],
  sql: [
    'SQL',
    /\b(sql|postgres(?:ql)?|mysql|sqlite|dbms)\b/i,
    '/sql-visualizer',
    'Which rows did your query need to keep even if a related record was missing?',
    'How would you detect a one-to-many join inflating a count?',
  ],
  python: [
    'Python',
    /\b(python|django|flask|pandas)\b/i,
    '/python-visualizer',
    'How would you count repeated items in a file without reading every row into a list?',
    'What would you test for a blank file?',
  ],
  react: [
    'React',
    /\b(react(?:\.js|js)?|jsx|next\.js)\b/i,
    '/learn/react/hooks',
    'Which part of your screen should own the selected item and why?',
    'What happens if results return out of order?',
  ],
  git: [
    'Git',
    /\b(git|github|gitlab)\b/i,
    '/git-simulator',
    'Walk through one change from your branch to a reviewed merge.',
    'How would you undo an incorrect change already shared with your team?',
  ],
  java: [
    'Java',
    /\b(java(?!\s+script\b)|spring boot|jvm)\b/i,
    '/learn#/courses/java',
    'How did you decide which details of a class to expose?',
    'What invariant would you test at the public boundary?',
  ],
  dsa: [
    'Algorithms',
    /\b(algorithms?|data structures?|dsa|binary search)\b/i,
    '/dsa-patterns',
    'Which input bound shaped your algorithm choice?',
    'How would you test a one-item input?',
  ],
  excel: [
    'Excel',
    /\b(excel|spreadsheets?|vlookup|pivot tables?)\b/i,
    '/excel-interview-practice',
    'Describe a formula that caught a reporting mistake.',
    'How did you check for missing and repeated records?',
  ],
  aptitude: [
    'Aptitude',
    /\b(aptitude|reasoning|percentages?)\b/i,
    '/aptitude',
    'Explain a percentage change you reported.',
    'What baseline did you use and why?',
  ],
  communication: [
    'Communication',
    /\b(communication|support|customer|english|client)\b/i,
    '/english-interview-practice',
    'When did you explain a difficult decision to someone outside your team?',
    'How did you check what they understood?',
  ],
  testing: [
    'Testing',
    /\b(qa|quality assurance|tests?|testing|selenium)\b/i,
    '/review-code',
    'Describe a bug you could reproduce reliably.',
    'How would you make sure the same issue stays fixed?',
  ],
  api: [
    'APIs',
    /\b(apis?|rest|restful|node(\.js|js)?|backend)\b/i,
    '/system-design-lab',
    'How would your service handle two identical requests arriving at once?',
    'Which result should be returned for a retry?',
  ],
}
export function match(cv, jd) {
  const ids = Object.keys(topics)
  const skills = ids.filter((k) => topics[k][1].test(cv)),
    needs = ids.filter((k) => topics[k][1].test(jd))
  const shared = needs.filter((k) => skills.includes(k)),
    missing = needs.filter((k) => !skills.includes(k))
  return {
    skills,
    needs,
    shared,
    missing,
    drill: [...new Set([...shared, ...missing, ...skills, 'communication'])],
  }
}
export const roles = {
  'Frontend developer': ['javascript', 'react', 'testing', 'git', 'api', 'dsa', 'communication'],
  'Data analyst': ['sql', 'excel', 'python', 'aptitude', 'communication', 'testing', 'git'],
  'Backend developer': ['api', 'sql', 'dsa', 'java', 'testing', 'git', 'communication'],
  'Support & operations': ['communication', 'excel', 'aptitude', 'testing', 'sql', 'api', 'git'],
}
export function plan(role, priorities, state, days, mins) {
  const available = [
    ...new Set([...priorities, ...(Object.hasOwn(roles, role) ? roles[role] : Object.values(roles)[0])]),
  ].filter((k) => Object.hasOwn(topics, k))
  const rank = (k) => {
    const p = state.skills[k]
    return p?.total ? p.score / p.total : 0.55
  }
  const sorted = available.sort((a, b) => rank(a) - rank(b))
  const result = Array.from({ length: days }, (_, i) => {
    const k = sorted[i % sorted.length],
      t = topics[k]
    return {
      // A new score can reorder tomorrow's plan without invalidating completed sessions.
      id: 'study-' + role + '-' + Math.floor(i / sorted.length) + '-' + k,
      topic: k,
      title: t[0],
      url: t[2],
      prompt: i >= sorted.length ? t[4] : t[3],
      learn: Math.round(mins * 0.6),
      review: mins - Math.round(mins * 0.6),
    }
  })
  return result
}
export function coachState() {
  const s = read()
  try {
    const library = JSON.parse(localStorage.getItem('ip:academy:v1'))
    for (const k of ['javascript', 'python', 'sql', 'react', 'java', 'git', 'dsa']) {
      if (s.skills[k]) continue
      const attempted = [
        ...new Set([...Object.keys(library?.solved || {}), ...Object.keys(library?.reviews || {})]),
      ].filter((x) => x.startsWith(k + '/'))
      if (attempted.length)
        s.skills[k] = {
          score: attempted.filter((x) => !library?.reviews?.[x]).length,
          total: attempted.length,
        }
    }
  } catch {}
  return s
}
export function result(questions, answers) {
  return questions.reduce((sum, q, i) => sum + Number(answers[i] === q[2]), 0)
}
