import { useState, useRef, useEffect } from 'react'
import { Play, RotateCcw, Copy, Swords } from 'lucide-react'
import { seed } from '../sql.mjs'
import { starter, languages } from '../../prep/languages.js'

function useWorker() {
  const ref = useRef()
  const [busy, setBusy] = useState(false),
    [result, show] = useState(null)
  function cancel() {
    if (ref.current) {
      clearTimeout(ref.current.timer)
      ref.current.terminate()
      ref.current = null
    }
  }
  useEffect(() => () => cancel(), [])
  function stop() {
    cancel()
    setBusy(false)
    show(null)
  }
  function run(message, onFinish) {
    stop()
    setBusy(true)
    try {
      const w =
        message.language === 'sql'
          ? new Worker(new URL('../sql.worker.js', import.meta.url), { type: 'module' })
          : new Worker(new URL('../../prep/runner.js', import.meta.url), { type: 'module' })
      ref.current = w
      function finish(data) {
        if (ref.current !== w) return
        stop()
        show(data)
        if (data.results)
          onFinish?.(data.results.length === message.cases.length && data.results.every((c) => c.ok))
      }
      w.onerror = () => finish({ error: 'Could not load the runner. Try a reload.' })
      w.timer = setTimeout(() => finish({ error: 'Download timed out. Check your connection.' }), 30000)
      w.onmessage = ({ data }) => {
        if (data.ready) {
          clearTimeout(w.timer)
          w.timer = setTimeout(
            () => finish({ error: 'Time limit reached. Check your loop or use a smaller dataset.' }),
            ['py', 'cpp', 'ts'].includes(message.language) ? 15000 : 6000,
          )
        } else finish(data)
      }
      w.postMessage(message)
    } catch {
      stop()
      show({ error: 'Cannot start a worker in this browser.' })
    }
  }
  return { run, result, busy, stop }
}
const initialQuery =
  'SELECT s.name, SUM(p.minutes) AS minutes\nFROM students s LEFT JOIN sessions p\nON p.student_id = s.id\nGROUP BY s.id ORDER BY minutes DESC, s.name;'
export function Playground() {
  const [setup, write] = useState(seed.trim()),
    [query, set] = useState(initialQuery)
  const { run, result, busy, stop } = useWorker()
  return (
    <section className="ac-lab">
      <h1>SQL playground</h1>
      <p>Build a table or edit the sample data. Each run creates a fresh SQLite database here in your tab.</p>
      <div className="ac-pair">
        <label>
          1. Tables and data
          <textarea
            spellCheck={false}
            rows={18}
            value={setup}
            onChange={(e) => {
              stop()
              write(e.target.value)
            }}
          />
        </label>
        <div>
          <label>
            2. Query
            <textarea
              spellCheck={false}
              rows={7}
              value={query}
              onChange={(e) => {
                stop()
                set(e.target.value)
              }}
            />
          </label>
          <div className="ac-row">
            <button
              className="ac-btn"
              onClick={() => (busy ? stop() : run({ language: 'sql', setup, code: query }))}
            >
              <Play size={15} />
              {busy ? 'Stop' : 'Run SQL'}
            </button>
            <button
              className="ac-btn alt"
              onClick={() => {
                stop()
                write(seed.trim())
                set(initialQuery)
              }}
            >
              <RotateCcw size={15} />
              Reset sample
            </button>
          </div>
          <div aria-live="polite">
            {result?.error && <p className="ac-error">{result.error}</p>}
            {result?.rows && (
              <>
                <h3>{result.more ? 'First 60' : result.rows.length} rows</h3>
                <div className="ac-scroll">
                  <table>
                    <thead>
                      <tr>
                        {result.columns.map((x, i) => (
                          <th key={i}>{x}</th>
                        ))}
                      </tr>
                    </thead>
                    <tbody>
                      {result.rows.map((r, i) => (
                        <tr key={i}>
                          {r.map((x, j) => (
                            <td key={j}>{x ?? 'NULL'}</td>
                          ))}
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </>
            )}
          </div>
        </div>
      </div>
      <a className="ac-link" href="#/courses/sql">
        Practise SQL with checked exercises →
      </a>
    </section>
  )
}
export function ShareChallenge({ link, children }) {
  const [copied, copy] = useState(false)
  return (
    <>
      <p>Only the challenge and your score are in this link. Scores are self-reported.</p>
      <input aria-label="Challenge link" value={link} readOnly onFocus={(e) => e.target.select()} />
      <div className="ac-row">
        <button
          className="ac-btn"
          onClick={async () => {
            try {
              await navigator.clipboard.writeText(link)
              copy(true)
            } catch {
              copy('manual')
            }
          }}
        >
          <Copy size={16} />
          {copied === 'manual' ? 'Select and copy the link above' : copied ? 'Copied' : 'Copy challenge link'}
        </button>
        {children}
      </div>
      {['localhost', '127.0.0.1'].includes(location.hostname) && (
        <small>Local preview links open on this computer only.</small>
      )}
    </>
  )
}
export function Coding({ track, q, draft, onDraft, grade, id, target }) {
  const primary = { javascript: 'js', python: 'py', sql: 'sql', dsa: 'js' }[track]
  const available = track === 'dsa' ? ['js', 'py', 'ts', ...(q.cppSolution ? ['cpp'] : [])] : [primary]
  const [lang, language] = useState(available.includes(draft?.lang) ? draft.lang : primary)
  const refLang = lang === 'cpp' ? lang : primary
  const first = lang === primary ? q.starter : starter(lang, [q.cases[0].input, q.cases[0].expected])
  const code = draft?.lang === lang ? draft.code : first
  const { run, result, busy, stop } = useWorker()
  function update(text, l = lang) {
    stop()
    onDraft({ code: text, lang: l, other: l === lang ? draft?.other : { ...draft?.other, [lang]: code } })
  }
  const sql = track === 'sql'
  const test = q.cases[0]
  const count = result?.results?.filter((t) => t.ok).length
  const competing = Number.isInteger(target) && target >= 0 && target <= q.cases.length
  return (
    <div className="ac-lab">
      {competing && (
        <p className="ac-hi">
          A friend passed {target} of {q.cases.length} tests.{' '}
          {count == null
            ? 'Try the same problem.'
            : count === target
              ? 'You tied.'
              : count > target
                ? 'You beat their score!'
                : 'Keep going. You passed ' + count + '.'}
        </p>
      )}
      {sql ? (
        <details>
          <summary>Sample tables and data</summary>
          <pre>{seed.trim()}</pre>
        </details>
      ) : (
        <p>
          Example input <code>{JSON.stringify(test.input)}</code>
        </p>
      )}
      <p>
        Expected <code>{JSON.stringify(test.expected)}</code>
      </p>
      <div className="ac-row">
        {track === 'dsa' ? (
          <label>
            Language{' '}
            <select
              value={lang}
              onChange={(e) => {
                const l = e.target.value
                language(l)
                update(
                  draft?.other?.[l] ?? (l === primary ? q.starter : starter(l, [test.input, test.expected])),
                  l,
                )
              }}
            >
              {available.map((l) => (
                <option key={l} value={l}>
                  {languages[l][0]}
                </option>
              ))}
            </select>
          </label>
        ) : (
          <strong>{sql ? 'SQLite' : languages[lang][0]}</strong>
        )}
        <button onClick={() => update(first)}>
          <RotateCcw size={14} />
          Reset
        </button>
      </div>
      {track === 'dsa' && (
        <small>
          {languages[lang][1]} {lang === 'py' && 'Use None for null.'}
        </small>
      )}
      <textarea
        aria-label="Your solution"
        maxLength={12000}
        spellCheck={false}
        rows={8}
        value={code}
        onChange={(e) => update(e.target.value)}
      />
      <button
        className="ac-btn"
        onClick={() =>
          busy
            ? stop()
            : run(
                { language: lang, code, cases: q.cases.map(({ input, expected }) => [input, expected]) },
                grade,
              )
        }
      >
        <Play size={15} />
        {busy ? 'Stop' : 'Run tests'}
      </button>
      <div aria-live="polite">
        {result?.error && <p className="ac-error">{result.error}</p>}
        {result?.results?.map((r, i) => (
          <div key={i} className={'ac-case ' + (r.ok ? 'correct' : '')}>
            <b>
              {r.ok ? '✓ Passed' : 'Check'} · Test {i + 1}
            </b>{' '}
            {r.ok ? null : (
              <span>
                Expected {JSON.stringify(q.cases[i].expected)} · Got {r.actual}
              </span>
            )}
          </div>
        ))}
      </div>
      {count != null && (
        <details key={count}>
          <summary>
            <Swords size={16} />
            Challenge a friend · {count}/{q.cases.length}
          </summary>
          <ShareChallenge link={location.origin + '/learn#/study/' + id + '?target=' + count} />
        </details>
      )}
      <details>
        <summary>Show reference solution · {sql ? 'SQLite' : languages[refLang][0]}</summary>
        <pre>{refLang === 'cpp' ? q.cppSolution : q.solution}</pre>
        <p>{q.explain}</p>
      </details>
    </div>
  )
}
