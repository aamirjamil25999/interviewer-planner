import init from 'sql.js'
import sqlWasm from 'sql.js/dist/sql-wasm.wasm?url'
import { gradeSql } from './sqlRunner.js'
import { runSheet } from './academy/lab.mjs'

self.onmessage = async ({ data: { code, cases, setup } }) => {
  try {
    const SQL = await init({ locateFile: () => sqlWasm })
    self.postMessage({ ready: true })
    self.postMessage(typeof setup === 'string' ? runSheet(SQL, setup, code) : { results: gradeSql(SQL, code, cases) })
  } catch (e) {
    self.postMessage({ error: String(e?.message || 'Unable to run query.').slice(0, 250) })
  }
}
