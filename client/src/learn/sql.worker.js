import init from 'sql.js'
import sqlWasm from 'sql.js/dist/sql-wasm.wasm?url'
import { setup, query } from './dataset'
self.onmessage = async ({ data: { sql, index } }) => {
  let db
  try {
    const SQL = await init({ locateFile: () => sqlWasm })
    self.postMessage({ ready: true })
    db = new SQL.Database()
    db.run(setup)
    self.postMessage(query(db, sql, index))
  } catch (e) {
    self.postMessage({ error: String(e.message || 'Unable to run query.').slice(0, 240) })
  } finally {
    db?.close()
  }
}
