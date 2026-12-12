export const setup =
  "CREATE TABLE applicants(id INTEGER PRIMARY KEY,name TEXT,role TEXT,score INTEGER); INSERT INTO applicants VALUES (1,'Asha','Design',81),(2,'Riya','QA',79),(3,'Farah','QA',92),(4,'Vikram','Design',72),(5,'Neel','QA',85); PRAGMA query_only = ON;"
export const exercises = [
  [
    'Return name and score for applicants scoring at least 80, highest score first.',
    'SELECT name, score FROM applicants WHERE score >= 80 ORDER BY score DESC',
  ],
  [
    'Count applicants per role. Return role and the count, ordered by role.',
    'SELECT role, COUNT(*) AS total FROM applicants GROUP BY role ORDER BY role',
  ],
  [
    'Return just the name of the top QA applicant.',
    "SELECT name FROM applicants WHERE role = 'QA' ORDER BY score DESC LIMIT 1",
  ],
  [
    'Return role and the average score rounded to one decimal place. Order by role.',
    'SELECT role, ROUND(AVG(score), 1) AS average FROM applicants GROUP BY role ORDER BY role',
  ],
]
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
    const expected = db.exec(exercises[index][1])[0].values
    return {
      rows: rows.slice(0, 50),
      columns,
      passed: JSON.stringify(rows) === JSON.stringify(expected),
      limited: rows.length > 50,
    }
  } finally {
    stmt.free()
  }
}
