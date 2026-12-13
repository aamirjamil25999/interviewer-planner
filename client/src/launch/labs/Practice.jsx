import { useRef, useState, useEffect } from 'react'
import { Play, Clock3, ArrowRight, CheckCircle2 } from 'lucide-react'
import { deck, machines } from './exercises.mjs'

export function DsaLab() {
  const [items, load] = useState(() => deck()),
    [answers, set] = useState([]),
    [pos, next] = useState(0)
  const q = items[pos],
    picked = answers[pos]
  const correct = answers.filter((s, i) => s === items[i].answer).length
  const mistakes = items.filter((q, i) => answers[i] && answers[i] !== q.answer)
  function restart(q) {
    load(q)
    set([])
    next(0)
  }
  if (!q)
    return (
      <section className="la-card">
        <h2>Pattern report</h2>
        <div className="ll-total">
          <strong>
            {correct}/{items.length}
          </strong>{' '}
          correct
        </div>
        {!mistakes.length && <p>You found every pattern. Try solving a coding problem without the label.</p>}
        {mistakes.map((item) => (
          <p key={item.slug}>
            <a href={'/learn/dsa/' + item.slug}>{item.answer} →</a> {item.why}
          </p>
        ))}
        <div className="ll-controls">
          {!!mistakes.length && (
            <button className="la-btn" onClick={() => restart(mistakes)}>
              Retry missed patterns
            </button>
          )}
          <button onClick={() => restart(deck())}>New round</button>
          <a href="/learn#/courses/dsa">Open DSA course →</a>
        </div>
      </section>
    )
  return (
    <section className="la-card">
      <div className="ll-head">
        <h2>
          Question {pos + 1} of {items.length}
        </h2>
        <span className="ll-chip">{correct} correct</span>
      </div>
      <p className="ll-prompt">{q.prompt}</p>
      <div className="ll-choices">
        {q.options.map((s, i) => (
          <button
            key={s}
            aria-pressed={picked === s}
            data-answer={picked && q.answer === s ? 'yes' : undefined}
            disabled={!!picked}
            onClick={() => set([...answers, s])}
          >
            <span>{String.fromCharCode(65 + i)}</span>
            {s}
            {picked && q.answer === s && <CheckCircle2 size={16} />}
          </button>
        ))}
      </div>
      {picked ? (
        <div aria-live="polite">
          <div className="ll-explainer">
            <strong>{q.answer === picked ? 'Correct' : 'Best fit · ' + q.answer}</strong>
            <p>{q.why}</p>
          </div>
          <div className="ll-head">
            <a href={'/learn/dsa/' + q.slug} target="_blank" rel="noreferrer">
              Read the lesson ↗
            </a>
            <button className="la-btn" onClick={() => next(pos + 1)}>
              {pos === items.length - 1 ? 'View report' : 'Next pattern'}
              <ArrowRight size={15} />
            </button>
          </div>
        </div>
      ) : (
        <p>Choose one approach. After each attempt, compare your reasoning with the explanation.</p>
      )}
    </section>
  )
}
function Timer() {
  const [remain, time] = useState(900),
    [end, run] = useState(null)
  useEffect(() => {
    if (!end) return
    function tick() {
      const n = Math.max(0, Math.ceil((end - Date.now()) / 1000))
      time(n)
      if (!n) run(null)
    }
    tick()
    const handle = setInterval(tick, 500)
    return () => clearInterval(handle)
  }, [end])
  return (
    <div className="ll-controls">
      <span className="ll-chip">
        <Clock3 size={15} />
        {Math.floor(remain / 60)}:{String(remain % 60).padStart(2, '0')}
      </span>
      <button disabled={!remain} onClick={() => run(end ? null : Date.now() + remain * 1000)}>
        {end ? 'Pause timer' : remain === 900 ? 'Start 15 min' : 'Resume timer'}
      </button>
      <button
        onClick={() => {
          run(null)
          time(900)
        }}
      >
        Reset timer
      </button>
      {!remain && <span role="status">Time’s up. You can keep practising.</span>}
    </div>
  )
}

export function MachineLab() {
  const [task, pick] = useState(0),
    [inputs, edit] = useState(() => machines.map((m) => m.seed)),
    [index, select] = useState(0)
  const [busy, spin] = useState(false),
    [result, show] = useState(null)
  const ref = useRef()
  const question = machines[task],
    solution = inputs[task]
  const [input, expected] = question.tests[index]
  const check = result?.results?.[index]
  function cancel() {
    if (ref.current) {
      clearTimeout(ref.current.timer)
      ref.current.worker.terminate()
      ref.current = null
    }
  }
  function clear() {
    cancel()
    spin(false)
    show(null)
  }
  useEffect(() => () => cancel(), [])
  function run() {
    clear()
    spin(true)
    try {
      const worker = new Worker(new URL('../../prep/runner.js', import.meta.url), { type: 'module' })
      function finish(data) {
        if (ref.current?.worker !== worker) return
        clear()
        show(data)
      }
      ref.current = {
        worker,
        timer: setTimeout(
          () => finish({ error: 'Could not start the runner in time. Check the connection and retry.' }),
          30000,
        ),
      }
      worker.onmessage = ({ data }) => {
        if (ref.current?.worker !== worker) return
        if (data.ready) {
          clearTimeout(ref.current.timer)
          ref.current.timer = setTimeout(
            () => finish({ error: 'Submission timed out. Check that every loop finishes.' }),
            5000,
          )
        } else finish(data)
      }
      worker.onerror = () => finish({ error: 'Worker unavailable. Reload to try again.' })
      worker.postMessage({ code: solution, cases: question.tests, language: 'js' })
    } catch {
      clear()
      show({ error: 'Could not start the sandbox.' })
    }
  }
  function replace(text) {
    clear()
    edit(inputs.map((value, i) => (i === task ? text : value)))
  }
  let actual
  if (check?.ok) actual = expected
  else if (check) {
    try {
      const value = JSON.parse(check.actual)
      if (Array.isArray(value) && value.every((x) => ['number', 'string'].includes(typeof x))) actual = value
    } catch {}
  }
  return (
    <>
      <div className="ll-head">
        <select
          value={task}
          aria-label="Challenge"
          onChange={(e) => {
            clear()
            pick(+e.target.value)
            select(0)
          }}
        >
          {machines.map(({ name }, i) => (
            <option key={name} value={i}>
              {name}
            </option>
          ))}
        </select>
        <Timer key={task} />
      </div>
      <div className="ll-pair">
        <section className="la-card">
          <h2>{question.name}</h2>
          <p>{question.spec}</p>
          <label>
            JavaScript
            <textarea
              className="ll-editor"
              aria-label="JavaScript solution"
              spellCheck={false}
              maxLength={12000}
              rows={12}
              value={solution}
              onChange={(e) => replace(e.target.value)}
            />
          </label>
          <div className="ll-controls">
            <button className="la-btn" onClick={busy ? clear : run}>
              <Play size={15} />
              {busy ? 'Stop' : 'Run tests'}
            </button>
            <button
              onClick={() => {
                if (
                  solution === question.seed ||
                  window.confirm('Replace this draft with the starting code?')
                )
                  replace(question.seed)
              }}
            >
              Reset code
            </button>
          </div>
          <small>
            The timer is optional. Code runs in an isolated browser worker. Drafts remain in this tab until
            you reload.
          </small>
        </section>
        <section className="la-card" key={task}>
          <h2>Preview the cases</h2>
          <div className="ll-controls" aria-label="Test case">
            {question.tests.map((_, i) => (
              <button
                key={i}
                aria-label={'Case ' + (i + 1)}
                aria-pressed={i === index}
                onClick={() => select(i)}
              >
                {i + 1}
                {result?.results && (result.results[i].ok ? ' ✓' : ' ×')}
              </button>
            ))}
          </div>
          <small>Input</small>
          <pre>{JSON.stringify(input)}</pre>
          <small>Expected interface</small>
          <Tiles data={expected} />
          <div aria-live="polite">
            {busy && <p>Checking five cases…</p>}
            {result?.error && <p role="alert">{result.error}</p>}
            {check && (
              <>
                <strong>
                  {result.results.filter((r) => r.ok).length} / {question.tests.length} passed
                </strong>
                <p>{check.ok ? 'This case passed.' : 'Check your returned array and its order.'}</p>
                <small>Your result</small>
                {actual ? <Tiles data={actual} /> : <pre>{check.actual || 'No value returned'}</pre>}
              </>
            )}
          </div>
          <details>
            <summary>Hint</summary>
            <p>{question.hint}</p>
          </details>
          <details>
            <summary>Reference solution</summary>
            <pre>{question.answer}</pre>
          </details>
        </section>
      </div>
    </>
  )
}
function Tiles({ data }) {
  return (
    <div className="ll-tiles">
      {!data.length && <span>No items</span>}
      {data.map((item, i) => (
        <span key={i}>
          <strong>{i + 1}</strong>
          {typeof item === 'number' ? 'Lesson ' + item : item}
        </span>
      ))}
    </div>
  )
}
