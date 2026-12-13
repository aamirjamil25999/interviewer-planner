// A fresh database for each run. Nothing here can address the server database.
export function runSheet(SQL, setup, query) {
  if (!query.trim() || setup.length + query.length > 12000)
    throw Error('Enter a query. The worksheet limit is 12,000 characters.')
  if (
    /\b(?:randomblob|zeroblob|printf|format|load_extension|writefile|readfile|sqlite_schema|pragma\w*|attach|detach|vacuum)\b/i.test(
      setup + ' ' + query,
    )
  )
    throw Error('Use a small in-memory table and simple expressions.')
  const db = new SQL.Database()
  try {
    let count = 0
    for (const s of db.iterateStatements(setup)) {
      try {
        if (
          ++count > 25 ||
          !/^(create\s+table|insert\s+into|update|delete\s+from)\b/i.test(s.getSQL().trim())
        )
          throw Error('Setup allows up to 25 CREATE TABLE, INSERT, UPDATE or DELETE statements.')
        s.step()
      } finally {
        s.free()
      }
    }
    db.run('PRAGMA query_only = ON')
    const sql = query.trim().replace(/;\s*$/, '')
    if (!/^select\b/i.test(sql) || sql.includes(';')) throw Error('Run one SELECT at a time.')
    const stmt = db.prepare(sql)
    try {
      const columns = stmt.getColumnNames()
      if (columns.length > 14) throw Error('Choose up to 14 columns.')
      const rows = []
      while (stmt.step()) {
        const row = stmt.get()
        if (JSON.stringify(row).length > 2400 || row.some((v) => v !== null && typeof v === 'object'))
          throw Error('Use short text and numeric columns.')
        if (rows.length === 60) return { rows, columns, more: true }
        rows.push(row)
      }
      return { columns, rows }
    } finally {
      stmt.free()
    }
  } finally {
    db.close()
  }
}
