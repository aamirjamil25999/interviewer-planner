import init from 'sql.js'
import sqlWasm from 'sql.js/dist/sql-wasm.wasm?url'
import { gradeSql } from './sqlRunner.js'

self.onmessage = async ({ data: { code, cases } }) => {
  try {
    const SQL = await init({ locateFile: () => sqlWasm })
    self.postMessage({ ready: true })
    self.postMessage({ results: gradeSql(SQL, code, cases) })
  } catch (e) {
    self.postMessage({ error: String(e?.message || 'Unable to run query.').slice(0, 250) })
  }
}
