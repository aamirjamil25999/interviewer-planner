import { useRunner } from './MockTests'
import { useState } from 'react'
import { record } from './logic'
import { tasks } from '../student/problems'
export default function Coding() {
  const [index, setIndex] = useState(0)
  return (
    <>
      <select aria-label="Problem" value={index} onChange={(e) => setIndex(+e.target.value)}>
        {tasks.map(([name], i) => (
          <option key={name} value={i}>
            {name}
          </option>
        ))}
      </select>
      <Editor key={index} task={tasks[index]} />
    </>
  )
}
export function Editor({ onResult, exam = false, task: [name, prompt, cases, hint, answer, cost] }) {
  const [code, setCode] = useState('function solve(input) {\n  // Your solution here\n}')
  const { report, clear, busy, run: execute } = useRunner()
  function run(full) {
    execute(code, full ? cases : cases.slice(0, 2), (results) => {
      if (full) {
        const percent = Math.round((100 * results.filter((r) => r.ok).length) / cases.length)
        onResult?.(percent)
        if (!exam) record('code-' + name, percent, 'dsa')
      }
    })
  }
  return (
    <div className="split">
      <section className="sheet">
        <h2>{name}</h2>
        <p>{prompt}</p>
        <textarea
          className="code"
          aria-label="JavaScript solution"
          disabled={busy}
          maxLength={12000}
          spellCheck={false}
          value={code}
          onChange={(e) => {
            if (exam) onResult(0)
            setCode(e.target.value)
            clear()
          }}
        />
        <div className="row">
          <button disabled={busy} className="btn primary" onClick={() => run(false)}>
            {busy ? 'Running…' : 'Run examples'}
          </button>
          <button disabled={busy} className="btn" onClick={() => run(true)}>
            Submit · all tests
          </button>
        </div>
        {report?.error && <p role="alert">{report.error}</p>}
        {report?.results && (
          <div role="status">
            <strong>
              {report.results.filter((r) => r.ok).length} / {report.results.length} passed
            </strong>
            {report.results.map(({ ok, actual }, i) => (
              <p key={i}>
                {ok ? '✓' : '×'} Test {i + 1} {i < 2 ? ' · Returned ' + actual : ' · Extra case'}
              </p>
            ))}
          </div>
        )}
      </section>
      <aside className="sheet">
        <h3>Examples</h3>
        {cases.slice(0, 2).map(([x, y], i) => (
          <code key={i}>
            {JSON.stringify(x)} → {JSON.stringify(y)}
          </code>
        ))}
        {!exam && (
          <>
            <details>
              <summary>Hint</summary>
              <p>{hint}</p>
            </details>
            <details>
              <summary>Reference solution</summary>
              <pre>{answer}</pre>
              {cost}
            </details>
          </>
        )}
        <small>
          QuickJS runs locally with time and memory limits. Extra cases are for self-practice only.
        </small>
      </aside>
    </div>
  )
}
