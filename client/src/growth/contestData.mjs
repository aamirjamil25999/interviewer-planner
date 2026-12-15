import { quiz } from '../learn/questionSets.js'
import { hrBank } from '../prep/hrBank.js'
import { sets } from '../student/nqtQuestions.js'
import { patterns } from '../launch/labs/exercises.mjs'

const tools = [
  [
    'Which Git command lists unstaged changes line by line?',
    'git diff',
    'git status --short',
    'git branch',
    'The default diff compares the working tree with the staging area.',
  ],
  [
    'A React counter must increment twice in one handler. Which update can you call twice?',
    'setCount(c => c + 1)',
    'setCount(count + 1)',
    'setCount(1)',
    'Functional updates use the previous queued value instead of a fixed snapshot.',
  ],
  [
    'You have a commit ID and want to inspect its patch. Which command fits?',
    'git show ID',
    'git status ID',
    'git branch ID',
    'git show displays the selected commit’s message and changes.',
  ],
  [
    'A React component only needs a value derived from two props. Where can you calculate it?',
    'During render',
    'In a separate timer',
    'Only inside an effect',
    'Cheap derived values can be calculated directly from current props.',
  ],
  [
    'A table contains three rows for Delhi and two for Mumbai. What does COUNT(DISTINCT city) return?',
    '2',
    '3',
    '5',
    'Each distinct non-null value contributes once.',
  ],
  [
    'An API returns an empty array. What does [].length return in JavaScript?',
    '0',
    'undefined',
    'null',
    'An empty array has zero indexed positions.',
  ],
  [
    'A teammate wants one button to submit a form. Which control gives keyboard users native activation?',
    '<button type="submit">',
    '<span>',
    '<div>',
    'The submit button has built-in semantics, focus and keyboard behavior.',
  ],
  [
    'What does len(set([1, 1, 2, 2, 3])) return in Python?',
    '3',
    '2',
    '5',
    'A set holds one copy of each distinct value.',
  ],
  [
    'What command shows the list of local Git branches?',
    'git branch',
    'git diff',
    'git status',
    'With no arguments, git branch lists local branches and marks the current one.',
  ],
  [
    'What does [1,2,3].map(n => n * 2) return?',
    '[2,4,6]',
    '[1,2,3]',
    '12',
    'map builds a new array by applying the callback to each item.',
  ],
  [
    'Which SQL clause restricts rows before grouping?',
    'WHERE',
    'ORDER BY',
    'HAVING',
    'WHERE filters input rows. HAVING applies to groups.',
  ],
]
export const dayInIndia = (now) => Math.floor((now + 19800000) / 86400000)
export function localRound(day, warmup = false) {
  const n = day + (warmup ? 17 : 0)
  function tool(i) {
    const [prompt, right, b, c, why] = tools[i % tools.length]
    const options = [b, c]
    const key = i % 3
    options.splice(key, 0, right)
    return { prompt, options, key, why }
  }
  function aptitude(i) {
    const [prompt, options, key, why] = sets[i % 4][Math.floor(i / 4) % 4]
    return { prompt, options, key, why }
  }
  const [prompt, right, why, distractors] = patterns[n % patterns.length]
  const options = distractors.slice(0, 2)
  const key = (Math.floor(n / patterns.length) + n) % 3
  options.splice(key, 0, right)
  const questions = [
    tool(n),
    aptitude(n),
    { prompt: 'Choose an approach. ' + prompt, options, key, why },
  ]
  if (warmup) questions.push(tool(n + 4), aptitude(n + 7))
  else {
    for (const topic of ['CS fundamentals', n % 2 ? 'English grammar' : 'Workplace vocabulary']) {
      const bank = quiz[topic]
      const [prompt, options, key, why] = bank[n % bank.length]
      questions.push({ prompt, options, key, why })
    }
  }
  return { hr: hrBank[n % hrBank.length], questions }
}
export function localGrade(questions, picks) {
  const review = questions.map(({ prompt, options, key, why }, i) => ({
    prompt,
    right: options[key],
    ok: picks[i] === key,
    why,
  }))
  return { score: review.filter((q) => q.ok).length, review }
}
