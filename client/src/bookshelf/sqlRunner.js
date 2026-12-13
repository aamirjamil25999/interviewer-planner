import { seed } from './sql.mjs'

// Each case has its own in-memory database. Only lesson fixtures are applied
// before SQLite switches to query-only mode.
export function gradeSql(SQL, code, cases) {
  const query = code.trim().replace(/;\s*$/, '')
  if (code.length > 12000 || !/^(SELECT|WITH)\b/i.test(query) || query.includes(';'))
    throw Error('Use a single SELECT query of up to 12,000 characters.')
  return cases.map(([input, expected]) => {
    const db = new SQL.Database()
    try {
      db.run(seed)
      if (input) db.run(input)
      db.run('PRAGMA query_only = ON')
      const cursor = db.prepare(query)
      const rows = []
      try {
        if (cursor.getColumnNames().length > 12) throw Error('Choose at most 12 columns.')
        while (cursor.step()) {
          if (rows.length >= 40) throw Error('Too many results. Check your joins and filters.')
          const row = cursor.get()
          if (
            row.some((v) => v !== null && typeof v === 'object') ||
            JSON.stringify(row).length > 1000
          )
            throw Error('Select short text and numeric values.')
          rows.push(row)
        }
      } finally {
        cursor.free()
      }
      const actual = JSON.stringify(rows)
      return { ok: actual === JSON.stringify(expected), actual }
    } finally {
      db.close()
    }
  })
}
