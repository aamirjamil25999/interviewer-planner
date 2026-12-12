import { track as countPractice } from '../prep/tracking'
import { useEffect, useRef, useState } from 'react'
import { exerciseIndex, exercises, searchExercises, sqlExamples, sqlTopics } from './dataset'
import { tables } from './sqlData'
import { read, record, save } from '../prep/logic'
import './sql.css'

function priorResults() {
  const saved = read('sql-passed')
  const previous = read('activity')
  const ids = Array.isArray(saved) ? saved : []
  if (Array.isArray(previous))
    for (const row of previous) {
      const id = row?.id?.match?.(/^SQL exercise (\d+)$/)
      if (id && row.score === 100) ids.push(Number(id[1]))
    }
  return new Set(ids.filter((n) => Number.isInteger(n) && n >= 1 && n <= exercises.length))
}

function Grid({ columns, rows, label }) {
  if (!rows.length) return <p>No matching rows.</p>
  return (
    <div className="gridtable sql-grid" role="region" aria-label={label} tabIndex={0}>
      <table>
        <thead>
          <tr>
            {columns.map((col, i) => (
              <th scope="col" key={i}>
                {col}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {rows.map((row, i) => (
            <tr key={i}>
              {row.map((v, j) => (
                <td key={j}>{v === null ? <em>NULL</em> : String(v)}</td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}
function Results({ result }) {
  if (!result) return null
  if (result.error)
    return (
      <p className="error" role="alert">
        {result.error}
      </p>
    )
  return (
    <>
      <strong role="status">
        {result.passed
          ? 'Matches the expected rows.'
          : 'Compare the values, row order and column order.'}
        {result.limited ? ' First 50 rows shown.' : ''}
      </strong>
      <Grid columns={result.columns} rows={result.rows} label="Your results" />
      {!result.passed && (
        <>
          <strong>Expected rows</strong>
          <Grid columns={result.expectedColumns} rows={result.expected} label="Expected results" />
        </>
      )}
    </>
  )
}

export default function Lab() {
  const [index, pick] = useState(() =>
    exerciseIndex(new URLSearchParams(location.search).get('exercise')),
  )
  const [drafts, update] = useState({})
  const [passed, setPassed] = useState(priorResults)
  const [topic, setTopic] = useState('')
  const [term, setTerm] = useState('')
  const [result, setResult] = useState(null)
  const [busy, setBusy] = useState(false)
  const [localOnly, setLocalOnly] = useState(false)
  const pending = useRef()
  const [question, solution, hint, category, names] = exercises[index]
  const sql = drafts[index] ?? 'SELECT * FROM ' + names[0]
  const matches = searchExercises(topic, term)
  const position = matches.indexOf(index)
  const next =
    matches.find((i) => i > index && !passed.has(i + 1)) ?? matches.find((i) => !passed.has(i + 1))
  useEffect(() => () => pending.current?.(), [])
  function change(i) {
    if (i === index) return
    pick(i)
    setResult(null)
    const url = new URL(location.href)
    url.searchParams.set('exercise', i + 1)
    try {
      history.replaceState(history.state, '', url)
    } catch {
      // Navigation still works when an embedded browser disallows URL updates.
    }
  }
  function filter(group, text) {
    setTopic(group)
    setTerm(text)
    const list = searchExercises(group, text)
    if (list.length && !list.includes(index)) change(list[0])
  }
  function run() {
    if (busy || !sql.trim()) return
    setResult(null)
    let worker
    try {
      worker = new Worker(new URL('./sql.worker.js', import.meta.url), { type: 'module' })
    } catch {
      setResult({ error: 'This browser could not start the SQL worker.' })
      return
    }
    setBusy('loading')
    let timer = setTimeout(
      () => finish({ error: 'SQL download timed out. Check your connection and retry.' }),
      30000,
    )
    function stop() {
      pending.current = null
      worker.terminate()
      clearTimeout(timer)
    }
    pending.current = stop
    function finish(data) {
      if (pending.current !== stop) return
      stop()
      setBusy(false)
      setResult(data)
      if (data.passed) {
        if (!passed.has(index + 1)) countPractice('sql_pass')
        const progress = new Set(passed).add(index + 1)
        setPassed(progress)
        setLocalOnly(!save('sql-passed', [...progress]))
        record('SQL exercise ' + (index + 1), 100, 'sql')
      }
    }
    worker.onmessage = ({ data }) => {
      if (pending.current !== stop) return
      if (!data.ready) return finish(data)
      clearTimeout(timer)
      setBusy('running')
      timer = setTimeout(() => finish({ error: 'Timed out. Try a smaller query.' }), 8000)
    }
    worker.onerror = () =>
      finish({ error: 'Could not load the local SQL engine. Reload and try again.' })
    worker.postMessage({ sql, index })
  }

  return (
    <div className="sql-lab">
      <section className="sheet sql-library">
        <div className="row between">
          <strong>
            {passed.size} / {exercises.length} solved
          </strong>
          {next !== undefined && next !== index && (
            <button className="text-btn" disabled={!!busy} onClick={() => change(next)}>
              Next unsolved →
            </button>
          )}
          {localOnly && <small>Storage unavailable. Progress stays in this tab.</small>}
        </div>
        <progress value={passed.size} max={exercises.length} aria-label="SQL exercises solved" />
        <div className="sql-filters">
          <label>
            Topic
            <select value={topic} disabled={!!busy} onChange={(e) => filter(e.target.value, term)}>
              <option value="">All topics</option>
              {sqlTopics.map((group) => (
                <option key={group}>{group}</option>
              ))}
            </select>
          </label>
          <label>
            Find a challenge
            <input
              type="search"
              value={term}
              maxLength={90}
              disabled={!!busy}
              placeholder="Try JOIN, ranking or #42"
              onChange={(e) => filter(topic, e.target.value)}
            />
          </label>
          <label>
            Exercise
            <select
              value={matches.length ? index : ''}
              disabled={!!busy || !matches.length}
              onChange={(e) => change(Number(e.target.value))}
            >
              {!matches.length && <option value="">No results</option>}
              {matches.map((i) => (
                <option key={i} value={i}>
                  Challenge {i + 1}
                  {passed.has(i + 1) ? ' ✓' : ''}
                </option>
              ))}
            </select>
          </label>
        </div>
        {(topic || term) && (
          <div className="row between">
            <small role="status">
              {matches.length
                ? matches.length + ' of ' + exercises.length + ' challenges'
                : 'No matching challenges. Try another topic or clear filters.'}
            </small>
            <button className="text-btn" disabled={!!busy} onClick={() => filter('', '')}>
              Clear filters
            </button>
          </div>
        )}
      </section>
      {matches.length > 0 && (
        <div className="split">
          <section className="sheet">
            <div className="row between">
              <span className="eyebrow">
                #{index + 1} · {category}
              </span>
              {passed.has(index + 1) && <strong className="sql-solved">✓ Solved</strong>}
            </div>
            <h2 className="sql-task">{question}</h2>
            <textarea
              aria-label="SQL query"
              className="code"
              rows={7}
              spellCheck={false}
              autoCapitalize="off"
              autoCorrect="off"
              value={sql}
              disabled={!!busy}
              maxLength={3000}
              onChange={(e) => {
                update({ ...drafts, [index]: e.target.value })
                setResult(null)
              }}
              onKeyDown={(e) => {
                if ((e.metaKey || e.ctrlKey) && e.key === 'Enter') {
                  e.preventDefault()
                  run()
                }
              }}
            />
            <div className="row">
              <button className="btn primary" disabled={!!busy || !sql.trim()} onClick={run}>
                {busy === 'loading' ? 'Loading SQL engine…' : busy ? 'Running…' : 'Run query'}
              </button>
              {busy ? (
                <button
                  className="text-btn"
                  onClick={() => {
                    pending.current?.()
                    setBusy(false)
                  }}
                >
                  Stop
                </button>
              ) : (
                <small>Ctrl or ⌘ + Enter</small>
              )}
            </div>
            <Results result={result} />
            <div className="row between">
              <button
                className="btn"
                disabled={!!busy || position <= 0}
                onClick={() => change(matches[position - 1])}
              >
                ← Previous
              </button>
              <button
                className="btn"
                disabled={!!busy || position >= matches.length - 1}
                onClick={() => change(matches[position + 1])}
              >
                Next →
              </button>
            </div>
            <small>
              One SQLite SELECT at a time. The database resets each run. Checks compare values and
              order on this sample only. Progress is saved in this browser. Queries stay on this
              page.
            </small>
          </section>
          <aside className="sheet" key={index}>
            <h2>Sample tables</h2>
            {names.map((name, i) => (
              <details key={name} open={i === 0}>
                <summary>
                  {name} · {tables[name].rows.length} rows
                </summary>
                <Grid {...tables[name]} label={name + ' sample data'} />
              </details>
            ))}
            <details>
              <summary>Hint</summary>
              <p>{hint}</p>
            </details>
            <details>
              <summary>Reference query</summary>
              <pre>{solution}</pre>
            </details>
            <a href="/interview-questions/sql">Practise SQL interview answers</a>
          </aside>
        </div>
      )}
      <section className="sheet sql-examples">
        <h2>Worked SQL examples</h2>
        {sqlExamples.map((i) => {
          const [task, answer, note, group] = exercises[i]
          return (
            <details key={i}>
              <summary>
                #{i + 1} · {group}
              </summary>
              <p>{task}</p>
              <pre>{answer}</pre>
              <p>{note}</p>
              <a
                href={'/sql-lab?exercise=' + (i + 1)}
                onClick={(e) => {
                  if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return
                  e.preventDefault()
                  if (busy) return
                  setTopic('')
                  setTerm('')
                  change(i)
                  window.scrollTo(0, 0)
                }}
              >
                Try challenge {i + 1} →
              </a>
            </details>
          )
        })}
      </section>
    </div>
  )
}
