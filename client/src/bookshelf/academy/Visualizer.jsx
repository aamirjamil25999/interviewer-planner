import { useEffect, useMemo, useState } from 'react'
import { ArrowLeft, ArrowRight, Pause, Play, RotateCcw, SkipBack, SkipForward } from 'lucide-react'
import { programs, parseInput, buildTrace } from './trace.mjs'
import './visualizer.css'

function Canvas({ frame, mode }) {
  const linked = mode === 'linked-list'
  const search = mode.endsWith('search')
  const max = Math.max(...frame.values.map(Math.abs), 1)
  return (
    <div className="trace-graphic">
      {frame.values.map((v, i) => {
        const active = frame.active.includes(i)
        const settled = frame.settled.includes(i)
        const state = active ? 'current' : settled ? search ? 'excluded' : 'visited' : ''
        return (
          <div key={i} className={'trace-cell ' + state} aria-label={'Index ' + i + ', value ' + v + ' ' + state}>
            <div style={{height: linked ? 58 : 32 + Math.round(72 * Math.abs(v) / max)}}>
              {linked && <small>next</small>}
              <b>{v}</b>
            </div>
            <span>{i}</span>
          </div>
        )
      })}
    </div>
  )
}

function Walkthrough({ mode }) {
  const program = programs[mode]
  const [input, setInput] = useState(program)
  const [text, setText] = useState(program.values.join(', '))
  const [target, setTarget] = useState(String(program.target ?? ''))
  const [error, setError] = useState('')
  const [index, setIndex] = useState(0)
  const [playing, play] = useState(false)
  const [speed, setSpeed] = useState(850)
  const trace = useMemo(() => buildTrace(mode, input.values, input.target), [mode, input])
  const last = trace.length - 1
  const frame = trace[index]
  const dirty = text !== input.values.join(', ') || target !== String(input.target ?? '')

  useEffect(() => {
    if (!playing || index === last) return
    const timer = setTimeout(() => {
      setIndex(index + 1)
      if (index + 1 === last) play(false)
    }, speed)
    return () => clearTimeout(timer)
  }, [index, last, playing, speed])

  function seek(next) {
    play(false)
    setIndex(Math.min(last, Math.max(0, next)))
  }

  function apply(event) {
    event.preventDefault()
    play(false)
    try {
      const next = parseInput(mode, text, target)
      setInput(next)
      setText(next.values.join(', '))
      setTarget(String(next.target ?? ''))
      setError('')
      setIndex(0)
    } catch (e) {
      setError(e.message)
    }
  }

  return (
    <>
      <form className="trace-input" onSubmit={apply} onChange={() => { play(false); setError('') }}>
        <label>Array a
          <input value={text} onChange={(e) => setText(e.target.value)} maxLength={50} autoComplete="off" />
        </label>
        {program.target !== undefined && <label className="trace-target">Target
          <input value={target} onChange={(e) => setTarget(e.target.value)} maxLength={3} autoComplete="off" />
        </label>}
        <button type="submit">Apply</button>
      </form>
      {error && <p role="alert">{error}</p>}
      <div className="trace-layout">
        <section className="trace-stage" aria-label="Walkthrough">
          <div className="trace-heading">
            <strong>{program.name}</strong>
            <span>{program.cost} time</span>
          </div>
          <p>{program.hint}</p>
          <Canvas mode={mode} frame={frame} />
          <small>Index below each cell · {mode === 'linked-list' ? 'Value above points to next index' : 'Bar height shows magnitude'}</small>
          <div className="trace-vars" aria-label="Variables">
            {Object.entries(frame.vars).map(([name, value]) => (
              <code key={name}>{name} <b>{value}</b></code>
            ))}
            {frame.result !== undefined && <code>return <b>{JSON.stringify(frame.result)}</b></code>}
          </div>
          <div aria-live={playing ? 'off' : 'polite'} className="trace-reason">
            <b>Line {frame.line}</b> {frame.message}
          </div>
        </section>
        <section className="trace-js" aria-label="JavaScript code">
          <div className="trace-heading"><strong>JavaScript</strong><span>Function body</span></div>
          <div className="trace-lines">
            {program.code.map((line, i) => (
              <code key={i} aria-current={i + 1 === frame.line ? 'step' : undefined}>
                <span>{i + 1}</span>{line}
              </code>
            ))}
          </div>
        </section>
      </div>
      <div className="trace-controls">
        <label className="trace-scrub">
          <span>Step {index + 1} / {trace.length}</span>
          <input type="range" min="0" max={last} value={index} onChange={(e) => seek(+e.target.value)} aria-label="Walkthrough step" />
        </label>
        <div>
          <button type="button" onClick={() => seek(0)} aria-label="Reset walkthrough" title="Reset"><RotateCcw size={17} /></button>
          <button type="button" disabled={!index} onClick={() => seek(index - 1)} aria-label="Previous step" title="Previous step"><SkipBack size={16} /></button>
          <button type="button" className="trace-play" disabled={dirty} onClick={() => {
            if (index === last) setIndex(0)
            play(!playing)
          }}>
            {playing ? <Pause size={16} /> : <Play size={16} />}{playing ? 'Pause' : index === last ? 'Replay' : 'Play'}
          </button>
          <button type="button" disabled={index === last || dirty} onClick={() => seek(index + 1)} aria-label="Next step" title="Next step"><SkipForward size={16} /></button>
          <select value={speed} onChange={(e) => setSpeed(+e.target.value)} aria-label="Playback speed">
            <option value={1700}>0.5×</option><option value={850}>1×</option><option value={425}>2×</option>
          </select>
        </div>
        {dirty && <small>Apply the edited input to start a new trace.</small>}
      </div>
      <a className="trace-practice" href={'#/study/dsa/' + mode + '/1'}>Try this chapter <ArrowRight size={15} /></a>
    </>
  )
}

export default function Visualizer({ mode }) {
  const initial = Object.hasOwn(programs, mode) ? mode : 'binary-search'
  const [selected, select] = useState(initial)
  useEffect(() => select(initial), [initial])
  return (
    <div className="academy-trace">
      <a href="#/courses"><ArrowLeft size={15} /> Courses</a>
      <h1>Code visualizer</h1>
      <p>Change the input, then move through a JavaScript example one step at a time.</p>
      <div className="trace-tabs" role="group" aria-label="Algorithm">
        {Object.entries(programs).map(([key, program]) => (
          <button type="button" key={key} aria-pressed={key === selected} onClick={() => select(key)}>
            {program.name}
          </button>
        ))}
      </div>
      <Walkthrough key={selected} mode={selected} />
    </div>
  )
}
