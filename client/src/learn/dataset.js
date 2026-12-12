export const setup =
  "CREATE TABLE applicants(id INTEGER PRIMARY KEY,name TEXT,role TEXT,score INTEGER); INSERT INTO applicants VALUES (1,'Asha','Design',81),(2,'Riya','QA',79),(3,'Farah','QA',92),(4,'Vikram','Design',72),(5,'Neel','QA',85); CREATE TABLE interviews(applicant_id INTEGER, round TEXT); INSERT INTO interviews VALUES (1,'HR'),(1,'Tech'),(3,'Tech'),(5,'HR'); PRAGMA query_only = ON;"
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
      expected,
      passed: JSON.stringify(rows) === JSON.stringify(expected),
      limited: rows.length > 50,
    }
  } finally {
    stmt.free()
  }
}
