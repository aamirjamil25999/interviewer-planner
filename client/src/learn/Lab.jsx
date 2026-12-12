import { useState, useEffect, useRef } from 'react'
import { exercises } from './dataset'
import { record } from '../prep/logic'
export default function Lab() {
  const [index, I] = useState(0),
    [sql, S] = useState('SELECT * FROM applicants'),
    [result, R] = useState(null),
    [busy, B] = useState(false),
    pending = useRef()
  useEffect(() => () => pending.current?.(), [])
  function run() {
    R(null)
    let worker
    try {
      worker = new Worker(new URL('./sql.worker.js', import.meta.url), { type: 'module' })
    } catch {
      R({ error: 'This browser could not start the SQL worker.' })
      return
    }
    B('loading')
    let id = setTimeout(
      () => finish({ error: 'SQL download timed out. Check your connection and retry.' }),
      30000,
    )
    function stop() {
      worker.terminate()
      clearTimeout(id)
    }
    pending.current = stop
    function finish(data) {
      stop()
      B(false)
      R(data)
      if (data.passed) record('SQL exercise ' + (index + 1), 100, 'sql')
    }
    worker.onmessage = ({ data }) => {
      if (!data.ready) return finish(data)
      clearTimeout(id)
      B('running')
      id = setTimeout(() => finish({ error: 'Timed out. Try a smaller query.' }), 8000)
    }
    worker.onerror = () =>
      finish({ error: 'Could not load the local SQL engine. Reload and try again.' })
    worker.postMessage({ sql, index })
  }
  return (
    <div className="split">
      <section className="sheet">
        <label>
          Exercise
          <select
            value={index}
            disabled={!!busy}
            onChange={(e) => {
              I(+e.target.value)
              S('SELECT * FROM applicants')
              R(null)
            }}
          >
            {exercises.map((x, i) => (
              <option key={i} value={i}>
                Challenge {i + 1}
              </option>
            ))}
          </select>
        </label>
        <h3>{exercises[index][0]}</h3>
        <textarea
          aria-label="SQL query"
          className="code"
          rows={6}
          value={sql}
          disabled={!!busy}
          maxLength={3000}
          onChange={(e) => {
            S(e.target.value)
            R(null)
          }}
        />
        <button className="btn primary" disabled={!!busy} onClick={run}>
          {busy === 'loading' ? 'Loading SQL engine…' : busy ? 'Running…' : 'Run query'}
        </button>
        {busy && (
          <button
            className="text-btn"
            onClick={() => {
              pending.current?.()
              B(false)
            }}
          >
            Stop
          </button>
        )}
        {result?.error ? (
          <p role="alert">{result.error}</p>
        ) : (
          result && (
            <>
              <p role="status">
                {result.passed
                  ? 'Matches the expected rows.'
                  : 'Compare your columns, rows and order with the task.'}{' '}
                {result.limited ? 'First 50 rows shown.' : ''}
              </p>
              <div className="gridtable">
                <table>
                  <thead>
                    <tr>
                      {result.columns.map((c, i) => (
                        <th key={i}>{c}</th>
                      ))}
                    </tr>
                  </thead>
                  <tbody>
                    {result.rows.map((row, i) => (
                      <tr key={i}>
                        {row.map((v, j) => (
                          <td key={j}>{String(v)}</td>
                        ))}
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </>
          )
        )}
      </section>
      <aside className="sheet">
        <h2>applicants</h2>
        <code>id · name · role · score</code>
        <pre>
          {'1 Asha Design 81\n2 Riya QA 79\n3 Farah QA 92\n4 Vikram Design 72\n5 Neel QA 85'}
        </pre>
        <h3>interviews</h3>
        <code>applicant_id · round</code>
        <pre>{'1 HR\n1 Tech\n3 Tech\n5 HR'}</pre>
        {result?.expected && !result.passed && (
          <div className="hint">
            <strong>Expected rows</strong>
            <pre>{result.expected.map((row) => JSON.stringify(row)).join('\n')}</pre>
            <p>
              {exercises[index][2] ||
                'Compare column order, filtering and row order with your result.'}
            </p>
          </div>
        )}
        <small>
          One SQLite SELECT at a time. The sample database resets on each run. Results are checked
          against this sample only.
        </small>
        <details key={index}>
          <summary>Reference query</summary>
          <pre>{exercises[index][1]}</pre>
        </details>
        <a href="/interview-questions/sql">Practise SQL interview answers</a>
      </aside>
    </div>
  )
}
