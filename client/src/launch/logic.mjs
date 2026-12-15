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
          !Number.isSafeInteger(item?.total) ||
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
    /(?:^|[^\w.])js\b|\b(java[ \t]*script|es6)\b/i,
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
    /\b(java(?![ \t]+script\b)|spring boot|jvm)\b/i,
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
    /\b(apis?|restful|graph[ -]?ql|backend)\b|\bREST\b(?!\s+of\b)/i,
    '/system-design-lab',
    'How would your service handle two identical requests arriving at once?',
    'Which result should be returned for a retry?',
  ],
  typescript: [
    'TypeScript',
    /\b(type[ -]?script|tsx?)\b/i,
    '/learn#/courses/typescript',
    'How did you model success and failure in a response without relying on optional fields?',
    'Where would you validate incoming JSON before treating it as a typed object?',
  ],
  'html-css': [
    'HTML & CSS',
    /\b(html5?|css3?|tailwind|sass|flexbox|accessibility|wcag)\b/i,
    '/learn#/courses/html-css',
    'Explain how a keyboard user can find and submit your form.',
    'How would you check the layout at twice the normal text size?',
  ],
  cpp: [
    'C & C++',
    /\bc\+\+(?!\+)|\b(cpp|c programming|c language)\b/i,
    '/learn#/courses/cpp',
    'When does a pointer into a local array stop being safe to use?',
    'How could you return the same result without a dangling pointer?',
  ],
  nodejs: [
    'Node.js',
    /\b(node[ .-]?js|express(?:\.js|js)?|nestjs|npm)\b/i,
    '/learn#/courses/nodejs',
    'Which part of a request handler can block other requests?',
    'How would you test two simultaneous slow requests?',
  ],
  mongodb: [
    'MongoDB',
    /\b(mongo(?:db)?|mongoose)\b/i,
    '/interview-questions/mongodb',
    'What would you embed in a profile and what would you store separately?',
    'What happens when one user has a million related records?',
  ],
  cloud: [
    'Cloud & deployment',
    /\b(aws|gcp|azure|docker|kubernetes|cloud|ci[ /-]?cd|terraform)\b/i,
    '/interview-questions/cloud',
    'How did you check that a release was working after deployment?',
    'Which change would force you to roll back?',
  ],
  design: [
    'System design',
    /\b(system design|load balanc\w+|microservices?|scalability|distributed systems?)\b/i,
    '/system-design-lab',
    'Sketch the path from a user clicking Save to a record reaching the database.',
    'Where would a timeout cause a duplicate write?',
  ],
  oop: [
    'OOP',
    /\b(oops?|object[ -]oriented|encapsulation|polymorphism)\b/i,
    '/interview-questions/oops',
    'Which operations should a caller be allowed to perform on an order?',
    'How would you prevent an invalid order state?',
  ],
}
function requirementGroups(jd) {
  const required = new Set(),
    optional = new Set()
  let section = 'mentioned'
  for (const line of jd.split(/\n|;|\.(?=\s|$)/)) {
    const text = line.trim()
    if (!text) continue
    const hint = /\b(nice[ -]to[ -]have|preferred|bonus|optional|desirable|not required|a plus)\b/i.test(text)
      ? 'optional'
      : /\b(required|mandatory|must|essential|minimum|requirements?)\b/i.test(text)
        ? 'required'
        : null
    if (hint) {
      const heading =
        /^[\s*#-]*(?:required|mandatory|must[ -]have|essential|minimum|requirements?|nice[ -]to[ -]have|preferred|bonus|optional|desirable)(?: skills?| requirements?| qualifications?)?\s*:?\s*$/i
      section = heading.test(text) ? hint : 'mentioned'
    } else if (text.endsWith(':')) section = 'mentioned'
    const bucket =
      (hint || section) === 'required' ? required : (hint || section) === 'optional' ? optional : null
    if (bucket) for (const [id, [, rx]] of Object.entries(topics)) if (rx.test(text)) bucket.add(id)
  }
  return { required: [...required], optional: [...optional].filter((k) => !required.has(k)) }
}
export function match(cv, jd) {
  const ids = Object.keys(topics)
  const skills = ids.filter((k) => topics[k][1].test(cv)),
    needs = ids.filter((k) => topics[k][1].test(jd))
  const shared = needs.filter((k) => skills.includes(k)),
    missing = needs.filter((k) => !skills.includes(k))
  const { required, optional } = requirementGroups(jd)
  const focus = [
    ...missing.filter((k) => required.includes(k)),
    ...missing.filter((k) => !required.includes(k) && !optional.includes(k)),
    ...shared,
    ...missing.filter((k) => optional.includes(k)),
  ]
  const lines = cv.split(/\n|;|\.(?=\s|$)/)
  const evidence = skills.filter((k) =>
    lines.some(
      (line) =>
        topics[k][1].test(line) &&
        /\b(built|created|designed|implemented|reduced|tested|added|maintained|wrote|improved|shipped|reviewed|developed|analysed|analyzed|deployed|debugged|banaya|kiya)\b/i.test(
          line,
        ),
    ),
  )
  return {
    required,
    optional,
    focus,
    evidence,
    skills,
    needs,
    shared,
    missing,
    drill: [...new Set([...focus, ...skills, 'communication'])],
  }
}
export const roles = {
  'Frontend developer': ['javascript', 'react', 'testing', 'git', 'api', 'dsa', 'communication'],
  'Data analyst': ['sql', 'excel', 'python', 'aptitude', 'communication', 'testing', 'git'],
  'Backend developer': ['api', 'sql', 'dsa', 'java', 'testing', 'git', 'communication'],
  'QA engineer': ['testing', 'api', 'sql', 'javascript', 'git', 'python', 'communication'],
  'Full-stack developer': ['javascript', 'react', 'nodejs', 'sql', 'api', 'testing', 'git'],
  'Cloud engineer': ['cloud', 'git', 'python', 'design', 'testing', 'api', 'communication'],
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
  const selected = new Set(priorities)
  const sorted = available.sort(
    (a, b) => Number(selected.has(b)) - Number(selected.has(a)) || rank(a) - rank(b),
  )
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
    for (const k of [
      'javascript',
      'python',
      'sql',
      'react',
      'java',
      'git',
      'dsa',
      'cpp',
      'nodejs',
      'html-css',
      'typescript',
    ]) {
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
