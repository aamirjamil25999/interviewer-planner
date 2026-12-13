import { js } from './javascript.mjs'
import { py } from './python.mjs'
import { sql } from './sql.mjs'
import { pyBooks } from './library/py-books.mjs'
import { jsBooks } from './library/js-books.mjs'
import { sqlBooks } from './library/sql-books.mjs'
const pair = (en, hi) => ({ en, hi })
const make = (title, minutes, concept, task, hint, why, starter, solution, tests) => ({
  title,
  minutes,
  concept,
  task,
  hint,
  why,
  starter,
  solution,
  cases: tests.map(([input, expected]) => ({ input, expected })),
})
const base = [
  {
    id: 'js',
    language: 'js',
    level: 'Beginner',
    section: 'core',
    title: 'JavaScript essentials',
    company: 'RoundOne · Interview practice',
    description: 'Turn a list of mock interview scores into a useful report.',
    story:
      'The placement team needs totals, cutoff checks and a way to find the best score in each batch.',
    lessons: js,
  },
  {
    id: 'py',
    language: 'py',
    level: 'Beginner',
    section: 'core',
    title: 'Python foundations',
    company: 'TalentLane · Campus recruitment',
    description: 'Use strings, conditions and loops to prepare for a campus drive.',
    story: 'A college needs to clean up a student list before recruiters arrive at the placement fair.',
    lessons: py,
  },
  {
    id: 'sql',
    language: 'sql',
    level: 'Beginner',
    section: 'core',
    title: 'SQL from scratch',
    company: 'Classroom · Study analytics',
    description: 'Read, filter and join two tables of student practice data.',
    story: 'A tutor needs to know who practised which topics and how much time the class spent on them.',
    lessons: sql,
  },
]
const dsa = [
  {
    id: 'js-search',
    title: 'Binary search',
    language: 'js',
    level: 'Intermediate',
    section: 'core',
    company: 'TrackSide · Rail operations',
    description: 'Find a train in a sorted timetable and handle the last departure of the day.',
    story: 'A commuter needs the next available train in a sorted schedule of departures.',
    lessons: [
      make(
        'Locate a departure',
        7,
        pair(
          'Compare the middle value with your target. For a sorted list, one comparison can rule out half the remaining entries.',
          'Sorted list ke beech ki value ko target se compare karo. Ek comparison mein aadhi list ko hata sakte ho.',
        ),
        pair(
          'The input is [sorted unique departure minutes, target minute]. Return the matching zero-based index or -1. Use binary search.',
          'Input mein [sorted unique departure minutes, target minute] hai. Matching index do, warna -1. Binary search lagao.',
        ),
        pair(
          'Start with the first and last indices. Move the left or right limit past the midpoint after each miss.',
          'Pehle aur aakhri index se shuru karo. Match na mile toh left ya right limit ko midpoint ke aage le jao.',
        ),
        pair(
          'Halving the search space gives O(log n) time. Bounds move past the middle so the loop terminates.',
          'Har step mein aadhe candidates bachte hain. Time O(log n) hai. Bounds mid se aage jaane par loop rukta hai.',
        ),
        'function solve(input) {\n  const [times, target] = input\n  return -1\n}',
        'function solve(input) {\n  const [times, target] = input\n  let lo = 0, hi = times.length - 1\n  while (lo <= hi) {\n    const mid = Math.floor((lo + hi) / 2)\n    if (times[mid] === target) return mid\n    if (times[mid] < target) lo = mid + 1\n    else hi = mid - 1\n  }\n  return -1\n}',
        [
          [[[10, 20, 40, 80], 40], 2],
          [[[], 30], -1],
          [[[5, 7], 5], 0],
        ],
      ),
      make(
        'Catch the next train',
        8,
        pair(
          'A lower bound is the first index whose value is at least the target. Equality can still have an earlier match.',
          'Lower bound pehla index hai jiski value target ya usse badi hai. Barabar milne par bhi pehle wala match ho sakta hai.',
        ),
        pair(
          'Given [sorted departure minutes, arrival minute], return the index of the first train you can board, or -1 if all have left.',
          '[Sorted departure minutes, arrival minute] se pehli available train ka index do. Sab nikal gayi hain toh -1 do.',
        ),
        pair(
          'Keep the upper limit exclusive. When the middle train is on time or later, keep that index as a candidate.',
          'Upper limit ko exclusive rakho. Agar mid wali train mil sakti hai toh us index ko candidate rakho.',
        ),
        pair(
          'Given duplicate times, an immediate return on equality might skip an earlier train.',
          'Agar times repeat hue, toh equality par turant return karne se pehli train miss ho sakti hai.',
        ),
        'function solve(input) {\n  const [times, target] = input\n  return -1\n}',
        'function solve(input) {\n  const [times, target] = input\n  let lo = 0, hi = times.length\n  while (lo < hi) {\n    const mid = Math.floor((lo + hi) / 2)\n    if (times[mid] < target) lo = mid + 1\n    else hi = mid\n  }\n  return lo < times.length ? lo : -1\n}',
        [
          [[[3, 10, 22], 6], 1],
          [[[5, 5, 10], 5], 0],
          [[[5], 9], -1],
        ],
      ),
    ],
  },
  {
    id: 'py-pointers',
    title: 'Two pointers',
    language: 'py',
    level: 'Intermediate',
    section: 'core',
    company: 'InkHouse · Publishing tools',
    description: 'Work from both ends of a sequence without building a second copy.',
    story: 'The print shop needs to check labels and pair items for dispatch.',
    lessons: [
      make(
        'Mirror labels',
        5,
        pair(
          'Two indices can walk toward the middle. If opposite letters differ, the label fails immediately.',
          'Do index dono ends se beech ki taraf chalte hain. Agar opposite letters alag hain toh label fail ho jaata hai.',
        ),
        pair(
          'Return 1 if the lowercase label reads the same in both directions, else 0. Treat the empty string as a match.',
          'Lowercase label dono taraf se ek jaisa padhe toh 1 do, warna 0. Khali string ko match maano.',
        ),
        pair(
          'Compare input[left] and input[right] while left is smaller than right.',
          'Jab tak left chhota ho tab tak input[left] aur input[right] compare karo.',
        ),
        pair(
          'This approach takes O(1) extra space and at most half as many comparisons as characters.',
          'Extra space O(1) hai aur comparisons letters ki ginti ke aadhe se zyada nahi hote.',
        ),
        'def solve(input):\n    return 0',
        'def solve(input):\n    left, right = 0, len(input) - 1\n    while left < right:\n        if input[left] != input[right]:\n            return 0\n        left += 1\n        right -= 1\n    return 1',
        [
          ['level', 1],
          ['book', 0],
          ['', 1],
        ],
      ),
      make(
        'Pack a ten kilo pair',
        7,
        pair(
          'In a sorted list, moving the lower pointer right raises the sum. Moving the upper pointer left lowers it.',
          'Sorted list mein left pointer aage badhane se sum badh sakta hai. Right ko peechhe laane se sum ghat sakta hai.',
        ),
        pair(
          'The input is a sorted list of package weights. Return 1 if two different packages total 10 kg, else 0.',
          'Sorted package weights ki list mein agar do alag packages ka total 10 kg hai toh 1, warna 0 do.',
        ),
        pair(
          'Start at opposite ends. Move the left pointer if the total is too small. Otherwise move the right pointer.',
          'Dono ends se shuru karo. Total chhota ho toh left badhao, zyada ho toh right ghatao.',
        ),
        pair(
          'Keep the indices distinct. A single 5 kg package cannot be used twice.',
          'Index alag rakho. Ek hi 5 kg package do baar use nahi ho sakta.',
        ),
        'def solve(input):\n    return 0',
        'def solve(input):\n    a, b = 0, len(input) - 1\n    while a < b:\n        total = input[a] + input[b]\n        if total == 10:\n            return 1\n        if total < 10:\n            a += 1\n        else:\n            b -= 1\n    return 0',
        [
          [[1, 3, 7, 8], 1],
          [[5], 0],
          [[2, 5, 5, 9], 1],
        ],
      ),
    ],
  },
]
const bySection = (group) => [...jsBooks, ...pyBooks, ...sqlBooks].filter((x) => x.section === group)
const core = bySection('core')
const ordered = [
  ...base,
  ...Array.from({ length: 4 }, (_, i) => [core[i], core[i + 4], core[i + 8]]).flat(),
  ...dsa,
  ...bySection('project'),
  ...bySection('bug'),
]
const swatches = [
  'ffe990',
  '9adefd',
  'b7f9e4',
  'e1bfff',
  'ffc2a6',
  '96ebed',
  'a1bffc',
  'debaf9',
  'ffc3d5',
  'ffd5a9',
  'bdffb3',
  'b4edfc',
  'ffd0b8',
  'eaceff',
  'b8e6ff',
  'c4fae6',
  'ffedb0',
  'c1d7ff',
  'e2bfff',
  'dcf6bd',
  'ffc3d5',
  'c7cfff',
  'ffd0a8',
  'bffadd',
]
export const books = ordered.map((b, i) => ({ ...b, art: i, tint: '#' + swatches[i] }))
export const sections = [
  ['core', 'Core skills', 'Learn JavaScript, Python and SQL by solving tasks for a fictional company.'],
  [
    'project',
    'Projects',
    'Build a small piece of software in stages, from the first rule to a working result.',
  ],
  ['bug', 'Debugging', 'Reproduce a failure, fix it and explain your reasoning to an interviewer.'],
]
export const tracks = [
  {
    id: 'software',
    title: 'Software Development',
    description: 'Start with JavaScript and Python, then practise search, projects and debugging.',
    books: books.filter((b) => b.language !== 'sql'),
  },
  {
    id: 'data',
    title: 'Data & SQL',
    description: 'Query a practice database, join tables and use the results to make decisions.',
    books: books.filter((b) => b.language === 'sql'),
  },
]
export const languageNames = { js: 'JavaScript', py: 'Python', sql: 'SQL' }
export const byId = Object.fromEntries(books.map((b) => [b.id, b]))
export const total = books.reduce((n, b) => n + b.lessons.length, 0)
export const lessonId = (b, i) => b.id + ':' + i
export const doneCount = (b, info) =>
  b.lessons.reduce((n, l, i) => n + Number(!!info.won[lessonId(b, i)]), 0)
export const resume = (b, info) => b.lessons.findIndex((l, i) => !info.won[lessonId(b, i)])
export const href = (b, i, practice = false) =>
  '#/learn/' + b.id + (i == null ? '' : '/' + (i + 1) + (practice ? '/practice' : ''))
