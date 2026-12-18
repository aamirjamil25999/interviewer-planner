import { read, streak, complete } from '../../bookshelf/academy/progress.mjs'
import { courseTotal, paths, keyOf } from '../../bookshelf/academy/tracks.mjs'
import lessons from '../../../node_modules/.practice/index.json' with { type: 'json' }

export const skills = {
  javascript: ['JavaScript', '/learn#/courses/javascript', 'Trace a value through an expression.'],
  python: ['Python', '/learn#/courses/python', 'Practise loops, lists and dictionaries.'],
  sql: ['SQL', '/learn#/courses/sql', 'Compare grouping with joins on sample tables.'],
  aptitude: ['Aptitude', '/aptitude', 'Set up the ratio before calculating.'],
  communication: ['Communication', '/speaking', 'Explain a decision in one minute.'],
}
export const projects = {
  fares: 'Cycle fare meter',
  votes: 'Workshop vote counter',
  coach: 'Coach outreach report',
  dashboard: 'Data dashboard',
  tracker: 'Job tracker',
  quiz: 'Quiz app',
}
export const count = (scores) => Object.values(scores).reduce((n, a) => n + a, 0)
export const date = (value) =>
  new Date(value).toLocaleDateString('en-IN', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
    timeZone: 'Asia/Kolkata',
  })
export function local(key) {
  try {
    return JSON.parse(localStorage.getItem(key))
  } catch {
    return null
  }
}

export function browserStats() {
  const p = read()
  const credits = Object.keys(paths).filter((track) => {
    const chapters = lessons.filter((c) => c.track === track)
    return chapters.length === paths[track][3] && chapters.every((c) => complete(p, keyOf(c)))
  })
  return {
    solved: Math.min(courseTotal, Object.keys(p.solved).length),
    interviews: Math.min(lessons.length, Object.keys(p.interviews).length),
    streak: streak(p.activity),
    certificates: credits.length,
  }
}

export function sprintSkills() {
  const rows = local('ip:sprint:v1')?.skills
  return Object.keys(skills).flatMap((id) => {
    const v = rows?.[id]
    return v &&
      Number.isInteger(v.total) &&
      v.total > 0 &&
      Number.isInteger(v.score) &&
      v.score >= 0 &&
      v.score <= v.total
      ? [[id, v.score, v.total]]
      : []
  })
}

// This short practice set runs on the device. The account round draws different
// questions and the browser never receives the scoring key for an open test.
const practice = [
  [
    'sql',
    'Which SQL keyword removes duplicate result rows?',
    ['DISTINCT', 'ORDER BY', 'LIMIT'],
    0,
    'DISTINCT keeps unique combinations of the selected columns.',
  ],
  [
    'aptitude',
    'A course costs ₹800 before a 15% discount. What is the sale price?',
    ['₹785', '₹720', '₹680'],
    2,
    'A 15% discount is ₹120. Subtract it from the original price.',
  ],
  [
    'javascript',
    'Which expression correctly checks whether items is an array?',
    ['typeof items === "array"', 'Array.isArray(items)', 'items === []'],
    1,
    'Array.isArray handles array identification even across different windows.',
  ],
  [
    'communication',
    'A recruiter asks for an example of resolving conflict. How should you respond?',
    [
      'Explain why your teammate was wrong.',
      'Describe one disagreement, what you did and the outcome.',
      'Describe teamwork in general.',
    ],
    1,
    'A specific action and outcome help the listener evaluate your contribution.',
  ],
  [
    'python',
    'What is the value of 17 // 5 in Python?',
    ['3', '2', '3.4'],
    0,
    'Floor division of positive numbers returns the whole quotient.',
  ],
  [
    'sql',
    'Which clause sorts scores from highest to lowest?',
    ['GROUP BY score', 'ORDER BY score ASC', 'ORDER BY score DESC'],
    2,
    'DESC means decreasing order.',
  ],
  [
    'communication',
    'What is a useful follow-up after a technical explanation?',
    [
      'Offer to walk through a small example.',
      'Switch immediately to a new subject.',
      'Repeat the same words faster.',
    ],
    0,
    'A small example makes your reasoning concrete.',
  ],
  [
    'javascript',
    'What does [2, 4, 6].map(n => n / 2) produce?',
    ['[2, 4, 6]', '6', '[1, 2, 3]'],
    2,
    'map returns a new array after transforming each element.',
  ],
  [
    'python',
    'With nums = [5, 7], which operation appends a single 9 in place?',
    ['nums + [9]', 'nums.append(9)', 'nums.add(9)'],
    1,
    'append updates the existing list. Addition creates a new list.',
  ],
  [
    'aptitude',
    'Two interviews last 25 and 35 minutes. With a ten-minute break between them, what is the total?',
    ['70 minutes', '60 minutes', '80 minutes'],
    0,
    'The interviews take one hour altogether. Count the break once.',
  ],
]
export function practiceTest() {
  return {
    id: 'guest',
    until: Date.now() + 600000,
    questions: practice.map(([area, prompt, options]) => ({ area, prompt, options })),
  }
}
export function checkPractice(answers) {
  const scores = Object.fromEntries(Object.keys(skills).map((s) => [s, 0]))
  const review = practice.map(([area, prompt, options, key, why], i) => {
    const ok = answers[i] === key
    if (ok) scores[area]++
    return { prompt, ok, right: options[key], why }
  })
  return { scores, review, at: Date.now() }
}

export async function qrFor(url) {
  const { default: qr } = await import('qrcode')
  return qr.toDataURL(url, { width: 280, margin: 4, errorCorrectionLevel: 'M' })
}

export async function saveCard(result, url, guest) {
  const canvas = document.createElement('canvas')
  canvas.width = 1200
  canvas.height = 840
  const ctx = canvas.getContext('2d')
  const text = (s, x, y, size, color = '#f7f5f0') => {
    ctx.fillStyle = color
    ctx.font = 'bold ' + size + 'px sans-serif'
    ctx.fillText(s, x, y)
  }
  ctx.fillStyle = '#11121a'
  ctx.fillRect(0, 0, 1200, 840)
  text('InterviewPlanner.top', 64, 82, 36, '#ffd398')
  text('Placement Passport', 64, 170, 68)
  text(date(result.at), 880, 79, 29)
  text(count(result.scores) * 10 + '%', 64, 300, 94, '#ffd398')
  text(guest ? 'Practice on this device' : 'Server-scored practice', 330, 284, 33)
  Object.entries(skills).forEach(([key, [label]], i) => {
    const y = 380 + i * 68
    text(label, 67, y, 29)
    ctx.fillStyle = '#30323e'
    ctx.fillRect(350, y - 21, 304, 18)
    ctx.fillStyle = '#94e0cb'
    ctx.fillRect(350, y - 21, 152 * result.scores[key], 18)
    text(result.scores[key] + ' / 2', 691, y, 27)
  })
  if (url) {
    const image = new Image()
    image.src = await qrFor(url)
    await image.decode()
    ctx.drawImage(image, 850, 350, 280, 280)
    text('Open this snapshot', 859, 674, 26)
  }
  text(
    '10 questions  ·  Self-study record  ·  No identity verification or accreditation',
    64,
    780,
    26,
    '#bbbfc9',
  )
  const a = document.createElement('a')
  a.download = 'Placement-Passport.png'
  a.href = canvas.toDataURL('image/png')
  a.click()
}
