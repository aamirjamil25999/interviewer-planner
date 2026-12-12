export const workshops = {
  'interview-readiness': [
    'Interview readiness checklist',
    'Check your preparation for a first interview. Pick the tasks you can do without notes and get a focused practice plan.',
  ],
  'star-answer-builder': [
    'STAR interview answer builder',
    'Turn a real experience into a behavioral interview answer. Draft the situation, task, action and result, then practise it out loud.',
  ],
  'cover-letter-generator': [
    'Free cover letter generator for freshers',
    'Create a short, editable application letter from a specific role, one relevant example and the result of your work.',
  ],
}
export const tasks = [
  [
    'I can introduce myself in a minute.',
    'Record a short introduction',
    '/self-introduction-for-interview',
  ],
  [
    'I can explain a project decision I made.',
    'Explain your own contribution',
    '/how-to-explain-a-project-in-interview',
  ],
  [
    'I can connect one skill to the job description.',
    'Match your resume to a job',
    '/resume-checker',
  ],
  [
    'I have a concrete example of solving a team problem.',
    'Write a STAR answer',
    '/star-answer-builder',
  ],
  [
    'I can answer a follow-up in my chosen subject.',
    'Pick a technical topic',
    '/interview-questions',
  ],
  ['I have tried a timed mock without notes.', 'Take a full mock', '/#practice'],
  [
    'I can explain a mistake and what I changed.',
    'Practise an HR round',
    '/interview-questions/hr',
  ],
  ['I have checked how fast and clearly I speak.', 'Try speaking practice', '/speaking'],
]
export const starFields = [
  ['Situation', 'Our group received two conflicting versions of a class timetable.'],
  ['Task', 'I was responsible for sending the final schedule to 40 students.'],
  ['Action', 'I checked the room bookings with the coordinator and shared one dated copy.'],
  [
    'Result',
    'Everyone arrived at the correct room, and our group adopted the same check next week.',
  ],
]
export const letterFields = [
  ['Your name', 'Asha Rao'],
  ['Job title', 'QA intern'],
  ['Company', 'Example Labs'],
  ['What draws you to the role?', 'I want to learn how your team tests forms on low-cost phones.'],
  [
    'What did you personally do?',
    'I tested our college registration form on three devices and documented a date format issue.',
  ],
  [
    'What changed as a result?',
    'After the fix I repeated each test and all three devices submitted the right date.',
  ],
]
export function compose(key, values) {
  const star = key === 'star-answer-builder'
  const data = (star ? starFields : letterFields).map(([label]) => values[label]?.trim())
  if (!data.every(Boolean)) return ''
  const finish = (s) => (/[.!?।]$/.test(s) ? s : s + '.')
  if (star) return data.map(finish).join(' ')
  const [name, role, company, why, action, result] = data
  return [
    'Dear ' + company + ' hiring team,',
    'I am applying for the ' + role + ' position at ' + company + '. ' + finish(why),
    finish(action) + ' ' + finish(result),
    'I would welcome the opportunity to discuss how I could contribute to your team. Thank you for your time.',
    'Kind regards,\n' + name,
  ].join('\n\n')
}
export function readiness(checked) {
  const remaining = tasks.filter(([label]) => !checked.includes(label))
  return { remaining, score: Math.round((1 - remaining.length / tasks.length) * 100) }
}
