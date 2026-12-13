import { useEffect, useState } from 'react'
import { ChevronLeft, ChevronRight, Play, Pause, RotateCcw, ArrowUp, ArrowDown, Plus, X } from 'lucide-react'
import { events, eventCode, eventTrace, programs, pythonTrace } from './traces.mjs'

function Row({ name, values }) {
  return (
    <div className="ll-strip">
      <strong>{name}</strong>
      <div>{values.length ? values.map((value, i) => <code key={i}>{value}</code>) : <span>Empty</span>}</div>
    </div>
  )
}

function Player({ frames, lines }) {
  const [step, set] = useState(0),
    [playing, play] = useState(false)
  const last = frames.length - 1
  const index = Math.min(step, last)
  const current = frames[index]
  function seek(n) {
    set(n)
    play(false)
  }
  useEffect(() => {
    if (!playing) return
    if (index === last) {
      play(false)
      return
    }
    const timer = setTimeout(() => set(index + 1), 1050)
    return () => clearTimeout(timer)
  }, [playing, index, last])
  return (
    <section className="la-card ll-player">
      <div className="ll-head">
        <h2>Walkthrough</h2>
        <span className="ll-chip">
          Step {index + 1} / {frames.length}
        </span>
      </div>
      <div className="ll-controls">
        <button aria-label="Rewind" onClick={() => seek(0)}>
          <RotateCcw size={16} />
        </button>
        <button aria-label="Previous step" disabled={!index} onClick={() => seek(index - 1)}>
          <ChevronLeft size={17} />
        </button>
        <button
          className="la-btn"
          onClick={() => {
            if (!playing && index === last) set(0)
            play(!playing)
          }}
        >
          {playing ? <Pause size={16} /> : <Play size={16} />}
          {playing ? 'Pause' : index === last ? 'Replay' : 'Play'}
        </button>
        <button aria-label="Next step" disabled={index === last} onClick={() => seek(index + 1)}>
          <ChevronRight size={17} />
        </button>
        <input
          type="range"
          min={0}
          max={last}
          value={index}
          aria-label="Step"
          onChange={(e) => seek(+e.target.value)}
        />
      </div>
      <div className="ll-explainer" aria-live={playing ? 'off' : 'polite'}>
        {current.line > 0 && <strong>Line {current.line} · </strong>}
        {current.why}
      </div>
      <div className="ll-listing">
        {lines.map((line, i) => (
          <div key={i} aria-current={current.line === i + 1 ? 'step' : undefined}>
            <span>{i + 1}</span>
            <code>{line}</code>
          </div>
        ))}
      </div>
      {current.stack ? (
        <>
          <Row name="Call stack" values={current.stack} />
          <Row name="Microtasks" values={current.micro} />
          <Row name="Timers" values={current.timers} />
        </>
      ) : (
        <Row name="Variables" values={Object.entries(current.vars).map(([key, n]) => key + ' = ' + n)} />
      )}
      <Row name="Output" values={current.output} />
    </section>
  )
}

const firstProgram = [
  { type: 'log', label: 'Start' },
  { type: 'timer', label: 'Timer' },
  { type: 'promise', label: 'Promise' },
  { type: 'log', label: 'End' },
]
const secondProgram = [
  { type: 'nested', label: 'First' },
  { type: 'timer', label: 'Second' },
  { type: 'chain', label: 'Before timers' },
]
export function EventLab() {
  const [script, change] = useState(firstProgram)
  function update(i, patch) {
    change(script.map((s, k) => (i === k ? { ...s, ...patch } : s)))
  }
  function move(i, by) {
    const rows = [...script]
    ;[rows[i], rows[i + by]] = [rows[i + by], rows[i]]
    change(rows)
  }
  const code = script.map(eventCode)
  return (
    <div className="ll-pair">
      <section className="la-card">
        <h2>Build a script</h2>
        <p>Choose how each line schedules its message. Changes restart the walkthrough.</p>
        <div className="ll-controls">
          <button onClick={() => change(firstProgram)}>Basic order</button>
          <button onClick={() => change(secondProgram)}>Nested work</button>
        </div>
        {script.map(({ type, label }, i) => (
          <div className="ll-edit" key={i}>
            <span>{i + 1}</span>
            <select
              aria-label={'Action on line ' + (i + 1)}
              value={type}
              onChange={(e) => update(i, { type: e.target.value })}
            >
              {Object.entries(events).map(([id, name]) => (
                <option value={id} key={id}>
                  {name}
                </option>
              ))}
            </select>
            <input
              value={label}
              placeholder="Log text"
              maxLength={22}
              aria-label={'Message on line ' + (i + 1)}
              onChange={(e) => update(i, { label: e.target.value })}
            />
            <div className="ll-controls">
              <button
                disabled={i === 0}
                onClick={() => move(i, -1)}
                aria-label={'Move line ' + (i + 1) + ' up'}
              >
                <ArrowUp size={15} />
              </button>
              <button
                disabled={i === script.length - 1}
                onClick={() => move(i, 1)}
                aria-label={'Move line ' + (i + 1) + ' down'}
              >
                <ArrowDown size={15} />
              </button>
              <button
                disabled={script.length === 1}
                onClick={() => change(script.filter((_, j) => i !== j))}
                aria-label={'Remove line ' + (i + 1)}
              >
                <X size={15} />
              </button>
            </div>
          </div>
        ))}
        <button
          disabled={script.length === 10}
          onClick={() => change([...script, { type: 'log', label: 'Line ' + (script.length + 1) }])}
        >
          <Plus size={16} />
          Add line
        </button>
        <p className="ll-note">
          This teaching model shows one script, resolved promises and same-delay timers. Browser rendering and
          network callbacks are outside the model.
        </p>
      </section>
      <Player key={JSON.stringify(script)} frames={eventTrace(script)} lines={code} />
    </div>
  )
}
export function PythonLab() {
  const [text, edit] = useState(programs['Running total'])
  const [trace, show] = useState(() => ({ frames: pythonTrace(text), source: text, id: 1 }))
  const [error, report] = useState('')
  function run(source) {
    report('')
    try {
      show({ frames: pythonTrace(source), source, id: trace.id + 1 })
    } catch (e) {
      report(e.message)
    }
  }
  return (
    <div className="ll-pair">
      <section className="la-card">
        <h2>Mini Python editor</h2>
        <div className="ll-controls">
          {Object.entries(programs).map(([name, source]) => (
            <button
              key={name}
              onClick={() => {
                edit(source)
                run(source)
              }}
            >
              {name}
            </button>
          ))}
        </div>
        <label>
          Python subset
          <textarea
            value={text}
            onChange={(e) => {
              edit(e.target.value)
              report('')
            }}
            aria-label="Python source"
            spellCheck={false}
            rows={10}
            maxLength={1800}
          />
        </label>
        <button className="la-btn" onClick={() => run(text)}>
          <Play size={16} />
          Trace code
        </button>
        {error && <p role="alert">{error}</p>}
        <details open>
          <summary>Supported syntax</summary>
          <p>
            Use integer variables, print(value), + − * // %, parentheses and simple assignments. A
            single-level for loop can iterate over an inline list or range(start, stop, step).
          </p>
          <small>
            This small interpreter supports up to 30 values per loop and 180 steps. It cannot load files,
            functions or packages.
          </small>
        </details>
      </section>
      {trace.source === text ? (
        <Player key={trace.id} lines={trace.source.split('\n')} frames={trace.frames} />
      ) : (
        <div className="la-card ll-pad">
          <h2>Ready to trace</h2>
          <p>Press Trace code to run your new example.</p>
        </div>
      )}
    </div>
  )
}
