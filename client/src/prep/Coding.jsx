import { useRunner } from './MockTests'
import { useState } from 'react'
import { record, read, save } from './logic'
import { problems } from '../student/more'
import { languages, starter, cppShape, firstExample } from './languages'
const tasks = problems.map((p) => p.slice(1))
// Keep drafts in page memory only. Exams always start with blank templates.
const drafts = new Map()
export default function Coding() {
  const [index, setIndex] = useState(0)
  return (
    <>
      <div className="row">
        <a href="/daily-coding-challenge">Today’s coding challenge</a>
        <a href="/weekly-coding-contest">Weekly contest</a>
        <a href="/dsa-sheet">Revision sheet</a>
      </div>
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
export function Editor({
  onResult,
  exam = false,
  onEdit,
  task: [name, prompt, cases, hint, answer, cost],
}) {
  const [lang, choose] = useState(() => {
    const pref = read('coding-language', 'js')
    return Object.hasOwn(languages, pref) ? pref : 'js'
  })
  const [edits, setEdits] = useState(() => (exam ? {} : drafts.get(name) || {}))
  const code = edits[lang] ?? starter(lang, cases[0])
  function edit(text) {
    const next = { ...edits, [lang]: text }
    setEdits(next)
    if (exam) (onEdit || onResult)(0)
    else drafts.set(name, next)
    clear()
  }
  const { report, clear, busy, run: execute } = useRunner()
  function run(full) {
    execute(
      code,
      full ? cases : cases.slice(0, 2),
      (results) => {
        if (full) {
          const percent = Math.round((100 * results.filter((r) => r.ok).length) / cases.length)
          onResult?.(percent)
          if (!exam) record('code-' + name, percent, 'dsa')
        }
      },
      lang,
    )
  }
  return (
    <div className="split">
      <section className="sheet">
        <h2>{name}</h2>
        <p>{prompt}</p>
        <div className="row between">
          <label>
            Language
            <select
              aria-label="Language"
              disabled={busy}
              value={lang}
              onChange={(e) => {
                choose(e.target.value)
                save('coding-language', e.target.value)
                if (exam) (onEdit || onResult)(0)
                clear()
              }}
            >
              {Object.entries(languages).map(([id, [label]]) => (
                <option value={id} key={id}>
                  {label}
                </option>
              ))}
            </select>
          </label>
          <button
            className="text-btn"
            disabled={busy || code === starter(lang, cases[0])}
            onClick={() => {
              if (window.confirm('Replace this draft with starter code?'))
                edit(starter(lang, cases[0]))
            }}
          >
            Reset code
          </button>
        </div>
        <small>
          {languages[lang][1]} {lang === 'cpp' && cppShape(cases[0]).help}
        </small>
        <textarea
          className="code"
          aria-label={languages[lang][0] + ' solution'}
          autoCapitalize="off"
          autoCorrect="off"
          rows={10}
          disabled={busy}
          maxLength={12000}
          spellCheck={false}
          value={code}
          onChange={(e) => edit(e.target.value)}
        />
        <div className="row">
          <button disabled={busy} className="btn primary" onClick={() => run(false)}>
            {busy ? 'Running…' : 'Run examples'}
          </button>
          <button disabled={busy} className="btn" onClick={() => run(true)}>
            Submit · all tests
          </button>
          {busy && (
            <button className="text-btn" onClick={clear}>
              Stop
            </button>
          )}
        </div>
        {report?.error && <p role="alert">{report.error}</p>}
        {report?.results && (
          <div role="status">
            <strong>
              {report.results.filter((r) => r.ok).length} / {report.results.length} passed
            </strong>
            {report.results.map(({ ok, actual }, i) => (
              <p key={i} className="case-line">
                {ok ? '✓' : '×'} Test {i + 1}{' '}
                {i < 2 || (!ok && !exam)
                  ? JSON.stringify(cases[i][0]) +
                    ' → ' +
                    actual +
                    (!ok ? ' · Expected ' + JSON.stringify(cases[i][1]) : '')
                  : ' · Extra case'}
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
              <summary>
                Reference solution · {name === tasks[0][0] ? languages[lang][0] : 'JavaScript'}
              </summary>
              <pre>{name === tasks[0][0] ? firstExample[lang] : answer}</pre>
              {name === tasks[0][0] && lang === 'cpp'
                ? 'O(n²) time, O(1) extra space excluding output'
                : cost}
              {name === tasks[0][0] && (
                <button
                  className="text-btn"
                  disabled={busy}
                  onClick={() => {
                    if (
                      code === starter(lang, cases[0]) ||
                      window.confirm('Replace your current draft with the example?')
                    )
                      edit(firstExample[lang])
                  }}
                >
                  Load example
                </button>
              )}
            </details>
          </>
        )}
        <small>
          Tests run in your browser with time and memory limits. Drafts stay on this page. Switching
          languages keeps each draft.
        </small>
        <small>
          <a href="/runner-licenses.txt">Interpreter licenses</a>
        </small>
        {!exam && <a href="/sql-lab">Practise SQL queries →</a>}
      </aside>
    </div>
  )
}
