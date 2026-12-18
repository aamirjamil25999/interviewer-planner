export const paths = {
  javascript: ['JavaScript', 'JS', '#ffd064', 10],
  python: ['Python', 'Py', '#95baff', 10],
  sql: ['SQL', 'DB', '#72dbc0', 10],
  dsa: ['DSA', '[]', '#b99bff', 20],
  'html-css': ['HTML & CSS', '<>', '#ff9b79', 6],
  react: ['React', 'Re', '#7ad8f6', 8],
  java: ['Java', 'J', '#ef92ac', 10],
  cpp: ['C & C++', 'C+', '#a1d88a', 10],
  typescript: ['TypeScript', 'TS', '#90b5ff', 6],
  nodejs: ['Node.js', 'N', '#7ed4a5', 6],
  git: ['Git & GitHub', 'Git', '#ffb788', 4],
  debugging: ['Debugging', 'Dbg', '#f6a9cd', 3],
}
export const titleOf = (key) => paths[key]?.[0]
export const keyOf = (c) => c.track + '/' + c.slug
export const chapterUrl = (c) => '/learn/' + keyOf(c)
export const topicUrl = (track) => '#/courses/' + track
export const exerciseUrl = (id) => '#/study/' + id
export const courseTotal = Object.values(paths).reduce((total, p) => total + p[3] * 10, 0)
export const kinds = { code: 'Code', predict: 'Predict the output', bug: 'Bug hunter', quiz: 'Quiz' }

// Keep the original labs, saved drafts and URLs intact. Offer the related
// chapter and the wider course alongside each existing book.
export const relatedLessons = {
  js: 'javascript/variables',
  py: 'python/variables',
  sql: 'sql/select',
  'js-strings': 'javascript/strings',
  'py-strings': 'python/strings',
  'sql-distinct': 'sql/select',
  'js-arrays': 'javascript/arrays',
  'py-lists': 'python/lists',
  'sql-aggregates': 'sql/aggregates',
  'js-objects': 'javascript/objects',
  'py-loops': 'python/loops',
  'sql-joins': 'sql/left-joins',
  'js-functions': 'javascript/functions',
  'py-dictionaries': 'python/dictionaries',
  'sql-subqueries': 'sql/subqueries',
  'js-search': 'dsa/binary-search',
  'py-pointers': 'dsa/two-pointers',
  'js-bike-pass': 'javascript/conditions',
  'py-workshop-votes': 'python/dictionaries',
  'sql-coaching-project': 'sql/joins',
  'js-ticket-bugs': 'javascript/arrays',
  'py-debug-streaks': 'python/conditions',
  'sql-counting-bugs': 'sql/group-by',
}

export function matchesLesson(c, text) {
  const title = (
    titleOf(c.track) +
    ' ' +
    c.title +
    ' ' +
    c.slug.replaceAll('-', ' ') +
    ' ' +
    c.track
  ).toLowerCase()
  return text
    .toLowerCase()
    .trim()
    .split(/\s+/)
    .every((word) => title.includes(word))
}
