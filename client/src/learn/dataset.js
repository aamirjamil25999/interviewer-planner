export { setup } from './sqlData.js'
import { sqlGroups } from './sqlExercises.js'
export const sqlExamples = [0, 4, 14, 23, 35, 43, 54, 67, 71, 82, 94]
const foundations = [
  [
    'Return name and score for applicants scoring at least 80, highest score first.',
    'SELECT name, score FROM applicants WHERE score >= 80 ORDER BY score DESC',
    'Apply the threshold before sorting. Remember to include a score of exactly 80.',
  ],
  [
    'Count applicants per role. Return role and the count, ordered by role.',
    'SELECT role, COUNT(*) AS total FROM applicants GROUP BY role ORDER BY role',
    'Each role gets one group. Count rows within each group.',
  ],
  [
    'Return just the name of the top QA applicant.',
    "SELECT name FROM applicants WHERE role = 'QA' ORDER BY score DESC LIMIT 1",
    'Filter for QA first, then take the first row in descending score order.',
  ],
  [
    'Return role and the average score rounded to one decimal place. Order by role.',
    'SELECT role, ROUND(AVG(score), 1) AS average FROM applicants GROUP BY role ORDER BY role',
    'Average the individual scores first and round each resulting mean once.',
  ],
  [
    'Show applicant name and round for booked interviews. Sort by applicant ID, then round.',
    'SELECT a.name, i.round FROM applicants a JOIN interviews i ON a.id=i.applicant_id ORDER BY a.id,i.round',
    'One applicant can book two rounds. Expect four rows, including Asha twice.',
  ],
  [
    'Return the names of applicants without bookings in ID order.',
    'SELECT a.name FROM applicants a LEFT JOIN interviews i ON a.id=i.applicant_id WHERE i.applicant_id IS NULL ORDER BY a.id',
    'An inner join loses Riya and Vikram. Keep unmatched applicants first, then test the right key for NULL.',
  ],
  [
    'List every name and its booking count in ID order, including zero.',
    'SELECT a.name, COUNT(i.round) FROM applicants a LEFT JOIN interviews i ON a.id=i.applicant_id GROUP BY a.id,a.name ORDER BY a.id',
    'COUNT(*) includes the placeholder row for a missing booking. Count the non-null round instead.',
  ],
  [
    'Return each role and its highest-scoring applicant name in role order. Keep ties in ID order.',
    'SELECT a.role,a.name FROM applicants a WHERE a.score=(SELECT MAX(b.score) FROM applicants b WHERE b.role=a.role) ORDER BY a.role,a.id',
    'A global maximum returns only Farah. Compare each applicant against their own role.',
  ],
  [
    'Show the two highest distinct scores, highest first.',
    'SELECT DISTINCT score FROM applicants ORDER BY score DESC LIMIT 2',
    'Eliminate duplicate scores before applying the row limit.',
  ],
  [
    'For each applicant below 85, return the name and extra points needed to reach 85. Order by ID.',
    'SELECT name, 85-score AS gap FROM applicants WHERE score<85 ORDER BY id',
    'Subtract the score from the target. Exclude applicants who already met it.',
  ],
]
export const exercises = [
  ['First queries', ['applicants', 'interviews'], foundations],
  ...sqlGroups,
].flatMap(([topic, tables, items]) =>
  items.map(([task, sql, hint, used = tables]) => [task, sql, hint, topic, used]),
)

export function query(db, sql, index) {
  if (sql.length > 3000 || !/^\s*select\s/i.test(sql) || sql.replace(/;\s*$/, '').includes(';'))
    throw Error('Use one SELECT statement.')
  const stmt = db.prepare(sql)
  try {
    const columns = stmt.getColumnNames(),
      rows = []
    if (columns.length > 12) throw Error('Choose at most 12 columns.')
    while (stmt.step() && rows.length < 51) {
      const row = stmt.get()
      if (row.some((x) => (typeof x === 'object' && x !== null) || String(x).length > 1000))
        throw Error('Select short text and numeric values.')
      rows.push(row)
    }
    const { values: expected, columns: expectedColumns } = db.exec(exercises[index][1])[0]
    return {
      rows: rows.slice(0, 50),
      columns,
      expected,
      expectedColumns,
      passed: JSON.stringify(rows) === JSON.stringify(expected),
      limited: rows.length > 50,
    }
  } finally {
    stmt.free()
  }
}

export const sqlTopics = [...new Set(exercises.map((e) => e[3]))]
export function exerciseIndex(value) {
  const n = Number(value)
  return Number.isInteger(n) && n >= 1 && n <= exercises.length ? n - 1 : 0
}
export function searchExercises(topic, term) {
  const key = term.trim().toLowerCase()
  return exercises.flatMap(([prompt, sql, hint, group, names], index) => {
    if (topic && topic !== group) return []
    if (!key) return [index]
    if (/^#?\d+$/.test(key)) return index + 1 === Number(key.replace('#', '')) ? [index] : []
    const text = [prompt, sql, hint, group, ...names].join(' ').toLowerCase()
    return key.split(/\s+/).every((word) => text.includes(word)) ? [index] : []
  })
}
