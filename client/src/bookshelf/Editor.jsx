import { useState, useRef, useEffect, useLayoutEffect } from 'react'
import {
  Clock,
  Target,
  CloudCheck,
  CloudOff,
  List,
  ChevronRight,
  Lightbulb,
  Eye,
  Plus,
  Minus,
  Check,
  Maximize,
  Minimize,
  RotateCcw,
  ArrowRight,
  Terminal,
  Play,
  CircleCheck,
  X,
  ArrowLeft,
  Square,
  CircleX,
  Table2,
  FileCode2,
} from 'lucide-react'
import { schema, seed } from './sql.mjs'
import { languageNames, href, lessonId, doneCount } from './books.mjs'

const pretty = (val) =>
  Array.isArray(val) ? '[' + val.map(pretty).join(', ') + ']' : JSON.stringify(val)
function rich(text) {
  return text.split('`').map((part, i) => (i % 2 ? <code key={i}>{part}</code> : part))
}
function Table({ rows, header }) {
  return (
    <div className="ed-table-scroll">
      <table>
        {header && (
          <thead>
            <tr>
              {header.map((h) => (
                <th key={h}>{h}</th>
              ))}
            </tr>
          </thead>
        )}
        <tbody>
          {rows.map((r, i) => (
            <tr key={i}>
              {r.map((c, j) => (
                <td key={j}>{c === null ? 'NULL' : String(c)}</td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}
function Fold({ name, Icon, children }) {
  return (
    <details className="ed-fold">
      <summary>
        <Icon size={22} />
        {name}
        <Plus className="ed-plus" size={19} />
        <Minus className="ed-minus" size={19} />
      </summary>
      {children}
    </details>
  )
}
function Lesson({ lesson, idx, language, locale, onInsert, total }) {
  const { title, minutes, concept, task, hint, why, cases, solution } = lesson
  const sql = language === 'sql'
  return (
    <section className="ed-lesson">
      <h1>{title}</h1>
      <div className="ed-metadata">
        <Clock size={18} />
        Chapter {idx + 1} of {total} <span>·</span> {minutes} min
      </div>
      <p className="ed-concept">{rich(concept[locale])}</p>
      <h2>
        <Target />
        Your task
      </h2>
      <p>{rich(task[locale])}</p>
      {sql ? (
        <div className="ed-example ed-sql">
          <div>
            Expected rows
            <Table rows={cases[0].expected} />
          </div>
        </div>
      ) : (
        <div className="ed-example">
          <div>
            Input<samp>{pretty(cases[0].input)}</samp>
          </div>
          <ArrowRight size={23} />
          <div>
            Expected<samp>{pretty(cases[0].expected)}</samp>
          </div>
        </div>
      )}
      {sql && (
        <Fold name="Sample tables" Icon={Table2}>
          {Object.entries(schema).map(([name, columns], i) => (
            <div className="ed-samples" key={name}>
              <b>{name}</b>
              <Table
                header={columns}
                rows={seed
                  .split('INSERT INTO ')
                  [i + 1].split('VALUES')[1]
                  .trim()
                  .replace(/;$/, '')
                  .split(/,\s*\n/)
                  .map((row) => row.trim().slice(1, -1).replaceAll("'", '').split(', '))}
              />
            </div>
          ))}
        </Fold>
      )}
      <Fold name="Hint" Icon={Lightbulb}>
        <p>{rich(hint[locale])}</p>
      </Fold>
      <Fold name="Solution" Icon={Eye}>
        <pre className="ed-answer">{solution}</pre>
        <button className="ed-insert" onClick={onInsert}>
          Try solution <ArrowRight size={16} />
        </button>
        <p>
          <b>Interview tip</b>
          <br />
          {rich(why[locale])}
        </p>
      </Fold>
    </section>
  )
}
const token =
  /(\/\/[^\n]*|#[^\n]*|--[^\n]*|"(?:[^"\\\n]|\\.)*"|'(?:[^'\\\n]|\\.)*'|\b(?:def|function|return|if|elif|else|const|let|var|for|of|in|not|while|true|false|from|select|as|where|order|by|join|on|asc|desc|group|having|and|or|limit|sum|count|avg|max|min)\b|\b\d+\b|\bsolve\b)/gi
function colors(code) {
  return code.split(token).map((s, i) => {
    if (i % 2 === 0) return s
    const cls = /^(#|--|\/\/)/.test(s)
      ? 'comment'
      : s === 'solve'
        ? 'fn'
        : /^['"]/.test(s)
          ? 'str'
          : /^\d/.test(s)
            ? 'num'
            : 'word'
    return (
      <span className={'ed-' + cls} key={i}>
        {s}
      </span>
    )
  })
}
function Source({ code, setCode, language, run, busy, editor }) {
  const paint = useRef(),
    lines = useRef()
  function sync() {
    const e = editor.current
    if (!e) return
    paint.current.style.transform = 'translate(' + -e.scrollLeft + 'px,' + -e.scrollTop + 'px)'
    lines.current.style.transform = 'translateY(' + -e.scrollTop + 'px)'
  }
  useLayoutEffect(sync, [code])
  function key(e) {
    if (e.key === 'Escape') {
      e.currentTarget.blur()
      return
    }
    if ((e.metaKey || e.ctrlKey) && e.key === 'Enter') {
      e.preventDefault()
      if (!busy) run(e.shiftKey)
      return
    }
    if (
      (e.key !== 'Tab' && e.key !== 'Enter') ||
      e.shiftKey ||
      e.ctrlKey ||
      e.altKey ||
      e.metaKey ||
      e.nativeEvent.isComposing
    )
      return
    const t = e.currentTarget
    const start = t.selectionStart
    const before = code.slice(0, start).split('\n').pop()
    const unit = language === 'py' ? '    ' : '  '
    const insert =
      e.key === 'Tab'
        ? unit
        : '\n' + before.match(/^\s*/)[0] + (/[:{]\s*$/.test(before) ? unit : '')
    e.preventDefault()
    if (code.length + insert.length - (t.selectionEnd - start) > 12000) return
    t.setRangeText(insert, start, t.selectionEnd, 'end')
    setCode(t.value)
    if (
      e.key === 'Enter' &&
      (code.slice(0, start).split('\n').length + 1) * parseFloat(getComputedStyle(t).lineHeight) >
        t.clientHeight + t.scrollTop - 16
    )
      t.scrollTop += parseFloat(getComputedStyle(t).lineHeight)
  }
  return (
    <div
      className="ed-source"
      style={{ '--digits': Math.max(2, String(code.split('\n').length).length) }}
    >
      <div className="ed-numbers" aria-hidden="true" ref={lines}>
        {code
          .split('\n')
          .map((_, i) => i + 1)
          .join('\n')}
      </div>
      <div className="ed-editarea">
        <pre aria-hidden="true" ref={paint}>
          {colors(code)}
          {'\n'}
        </pre>
        <textarea
          aria-label={languageNames[language] + ' code editor'}
          value={code}
          maxLength={12000}
          wrap="off"
          autoComplete="off"
          autoCorrect="off"
          autoCapitalize="off"
          spellCheck={false}
          onChange={(e) => setCode(e.target.value)}
          onScroll={sync}
          onKeyDown={key}
          aria-describedby="code-keys"
          ref={editor}
        />
      </div>
    </div>
  )
}
function Output({ result, busy, lesson, locale, language }) {
  if (busy === 'loading') return <div>Loading the coding engine…</div>
  if (busy) return <div>Running locally…</div>
  if (!result) return <div>Run your code to see the result.</div>
  if (result.error)
    return (
      <div className="ed-fail">
        {result.error.includes('interrupted')
          ? 'Time limit reached. Check your loop.'
          : result.error}
      </div>
    )
  const { results, check } = result
  const passed = results.filter((r) => r.ok).length
  const success = passed === results.length
  const isSql = language === 'sql'
  return (
    <>
      <strong className={success ? 'ed-pass' : 'ed-fail'}>
        {success ? <CircleCheck size={16} /> : <CircleX size={16} />}
        {check
          ? passed +
            ' of ' +
            results.length +
            ' tests passed' +
            (success ? ' · Chapter complete' : '')
          : success
            ? 'Example passed · Check answer to finish'
            : 'Example needs work'}
      </strong>
      {results.map(({ actual, ok }, i) => {
        const c = lesson.cases[i]
        let value = actual
        try {
          value = pretty(JSON.parse(actual))
        } catch {}
        return (
          <div className="ed-test" key={i}>
            <span className={ok ? 'ed-pass' : 'ed-fail'}>
              {ok ? '✓' : '×'} {isSql ? 'Data ' + (i + 1) : pretty(c.input)}
            </span>{' '}
            → {value}
            {!ok && <> · Expected {pretty(c.expected)}</>}
            {isSql && i > 0 && !ok && <div>{c.input}</div>}
          </div>
        )
      })}
      {check && (
        <div className="ed-reason">
          <b>{success ? 'Interview tip' : 'Hint'}</b>{' '}
          {rich((success ? lesson.why : lesson.hint)[locale])}
        </div>
      )}
    </>
  )
}
export function Editor({ book, idx, info, patch, saved }) {
  const { language, lessons: all } = book
  const { locale, draft, won } = info
  const lesson = all[idx]
  const key = lessonId(book, idx)
  const done = doneCount(book, info)
  const code = draft[key] ?? lesson.starter
  const [result, show] = useState(null)
  const [busy, setBusy] = useState(false)
  const [zoom, expand] = useState(false)
  const [undo, remember] = useState(null)
  const menu = useRef(),
    editor = useRef(),
    job = useRef(),
    out = useRef()
  const file = language === 'sql' ? 'query.sql' : 'solve.' + language
  useLayoutEffect(() => () => dispose(), [])
  useEffect(() => {
    function escape(e) {
      if (e.key === 'Escape') expand(false)
    }
    document.addEventListener('keydown', escape)
    return () => document.removeEventListener('keydown', escape)
  }, [])
  useEffect(() => {
    if (out.current) out.current.scrollTop = 0
  }, [result, busy])
  function dispose() {
    const worker = job.current
    if (!worker) return
    job.current = null
    clearTimeout(worker.timer)
    worker.onerror = worker.onmessage = null
    worker.terminate()
  }
  function stop() {
    dispose()
    setBusy(false)
  }
  function setCode(value, prev = null) {
    stop()
    show(null)
    remember(prev)
    patch({ draft: { ...draft, [key]: value } })
  }
  function put(value, prev) {
    setCode(value, prev)
    requestAnimationFrame(() => {
      const t = editor.current
      if (!t) return
      t.focus()
      t.setSelectionRange(0, 0)
      t.scrollTop = 0
      t.scrollLeft = 0
    })
  }
  function run(check) {
    stop()
    if (!code.trim() || code.length > 12000) {
      show({ error: 'Enter a solution of up to 12,000 characters.' })
      return
    }
    setBusy('loading')
    show(null)
    try {
      const w =
        language === 'sql'
          ? new Worker(new URL('./sql.worker.js', import.meta.url), { type: 'module' })
          : new Worker(new URL('../prep/runner.js', import.meta.url), { type: 'module' })
      job.current = w
      function fail(error) {
        if (job.current !== w) return
        stop()
        show({ error })
      }
      w.timer = setTimeout(
        () => fail('Runner download timed out. Check your connection and retry.'),
        30000,
      )
      w.onmessage = ({ data }) => {
        if (job.current !== w) return
        if (data.ready) {
          clearTimeout(w.timer)
          setBusy('running')
          w.timer = setTimeout(
            () => fail('Time limit reached. Check your loop or query.'),
            language === 'py' ? 15000 : 7000,
          )
          return
        }
        stop()
        show({ ...data, check })
        if (
          check &&
          data.results?.length === lesson.cases.length &&
          data.results.every((x) => x.ok)
        )
          patch({ won: { ...won, [key]: true } })
      }
      w.onerror = () => fail('Runner unavailable. Reload and try again.')
      const examples = check ? lesson.cases : lesson.cases.slice(0, 1)
      w.postMessage({
        language,
        code,
        cases: examples.map(({ input, expected }) => [input, expected]),
      })
    } catch {
      stop()
      show({ error: 'This browser could not start the coding worker.' })
    }
  }
  return (
    <div className="editor-shell">
      <div className="ed-tools" hidden={zoom}>
        <nav className="ed-crumb" aria-label="Course path">
          <a href="#/learn">Bookshelf</a>
          <ChevronRight size={14} />
          <a href={href(book)}>{book.title}</a>
          <ChevronRight size={14} />
          <a href={href(book, idx)}>Chapter {idx + 1}</a>
        </nav>
        <div className="ed-seg" role="group" aria-label="Lesson language">
          {['en', 'hi'].map((k) => (
            <button key={k} aria-pressed={k === locale} onClick={() => patch({ locale: k })}>
              {k === 'hi' ? 'Hinglish' : 'English'}
            </button>
          ))}
        </div>
        <div className="ed-count">
          <progress value={done} max={all.length} aria-label="Chapters completed" />
          {done} of {all.length} complete
        </div>
        <button
          className="ed-chapters"
          aria-haspopup="dialog"
          onClick={() => menu.current.showModal()}
        >
          <List size={16} />
          Chapters
        </button>
      </div>
      <div className={zoom ? 'ed-workspace ed-zoom' : 'ed-workspace'}>
        <Lesson
          {...{ lesson, idx, language, locale }}
          total={all.length}
          onInsert={() => put(lesson.solution, code)}
        />
        <section className="ed-panel" aria-label="Coding workspace">
          <div className="ed-panelhead">
            <FileCode2 size={17} />
            <b>{file}</b>
            <button
              className="ed-reset"
              title={undo !== null ? 'Undo last replacement' : 'Restore starter code'}
              onClick={() =>
                undo !== null
                  ? put(undo, null)
                  : put(lesson.starter, code === lesson.starter ? null : code)
              }
            >
              <RotateCcw size={15} />
              {undo !== null ? 'Undo' : 'Reset'}
            </button>
            <button
              className="ed-full"
              aria-label={zoom ? 'Exit expanded editor' : 'Expand editor'}
              onClick={() => expand(!zoom)}
            >
              {zoom ? <Minimize size={17} /> : <Maximize size={17} />}
            </button>
          </div>
          <Source {...{ code, setCode, language, run, busy, editor }} />
          <span id="code-keys" className="ed-sr">
            Tab indents. Escape leaves the editor. Control or Command and Enter runs the example.
            Add Shift to check all tests.
          </span>
          <div className="ed-output">
            <h3>
              <Terminal size={16} />
              Output
            </h3>
            <div className="ed-results" role="status" tabIndex={0} ref={out}>
              <Output {...{ result, busy, lesson, locale, language }} />
            </div>
          </div>
          <div className="ed-actions">
            <span className="ed-engine">
              {language === 'py' ? 'Skulpt' : language === 'sql' ? 'SQLite' : 'QuickJS'} · In
              browser
            </span>
            <button
              title="Ctrl or Cmd + Enter"
              onClick={
                busy
                  ? () => {
                      stop()
                      show({ error: 'Run stopped.' })
                    }
                  : () => run(false)
              }
            >
              {busy ? (
                <>
                  <Square size={14} />
                  Stop
                </>
              ) : (
                <>
                  <Play size={15} />
                  Run code
                </>
              )}
            </button>
            <button
              className="ed-check"
              title="Ctrl or Cmd + Shift + Enter"
              disabled={!!busy}
              onClick={() => run(true)}
            >
              <Check size={17} />
              Check answer
            </button>
          </div>
        </section>
      </div>
      <div className="ed-footer" hidden={zoom}>
        <span>
          {saved ? <CloudCheck size={17} /> : <CloudOff size={17} />}
          {saved ? 'Saved on this device' : 'Session only'}
        </span>
        {idx > 0 && (
          <a className="ed-prev" href={href(book, idx - 1, true)}>
            <ArrowLeft size={16} />
            Previous
          </a>
        )}
        {idx < all.length - 1 ? (
          <a href={href(book, idx + 1, true)}>
            Next chapter
            <ArrowRight size={16} />
          </a>
        ) : (
          <a href={href(book)}>
            Back to course
            <ArrowRight size={16} />
          </a>
        )}
      </div>
      <dialog
        ref={menu}
        className="ed-menu"
        aria-label="Chapters"
        onClick={(e) => {
          if (e.target === menu.current) menu.current.close()
        }}
      >
        <div className="ed-listbody">
          <div className="ed-listtitle">
            {book.title}
            <button aria-label="Close" onClick={() => menu.current.close()}>
              <X size={19} />
            </button>
          </div>
          {all.map((l, i) => (
            <a
              className="ed-item"
              href={href(book, i, true)}
              aria-current={idx === i ? 'step' : undefined}
              key={i}
              onClick={() => menu.current.close()}
            >
              {won[lessonId(book, i)] ? (
                <CircleCheck size={17} aria-label="Completed" />
              ) : (
                <span>{String(i + 1).padStart(2, '0')}</span>
              )}
              {l.title}
              <small>{l.minutes} min</small>
            </a>
          ))}
          <small>
            {language === 'py'
              ? 'Python basics · Skulpt'
              : language === 'sql'
                ? 'SQLite · One SELECT per run'
                : 'JavaScript · QuickJS'}{' '}
            · Runs on your device
          </small>
        </div>
      </dialog>
    </div>
  )
}
