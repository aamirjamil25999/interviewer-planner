import { useState, useRef, useId, useLayoutEffect } from 'react'
import { Monitor, Network, Server, Zap, Database, X } from 'lucide-react'
import { connect, services, coordinates, starterEdges, scaledEdges, evaluateBoard } from './models.mjs'

const icons = { browser: Monitor, balancer: Network, api1: Server, api2: Server, cache: Zap, db: Database }
const clamp = (value) => Math.max(0, Math.min(1, value))
const display = (n) => Number(n.toFixed(2))
export default function Design() {
  const [edges, link] = useState(starterEdges),
    [points, move] = useState(coordinates)
  const [rate, setRate] = useState(100),
    [reads, setReads] = useState(80),
    [hits, setHits] = useState(75)
  const [start, select] = useState(''),
    [issue, warn] = useState('')
  const holder = useRef(),
    drag = useRef()
  const marker = 'arrow' + useId().replace(/:/g, '')
  const [size, measure] = useState([620, 380])
  useLayoutEffect(() => {
    const el = holder.current
    const sync = () => measure([Math.max(el.clientWidth, 160), el.clientHeight])
    sync()
    const observer = new ResizeObserver(sync)
    observer.observe(el)
    return () => observer.disconnect()
  }, [])
  const [w, h] = size
  const width = w - 86,
    height = h - 66
  const locate = (name) => [43 + points[name][0] * width, 33 + points[name][1] * height]
  const result = evaluateBoard(edges, rate, reads, hits)
  function reset(links) {
    link(links)
    move(coordinates)
    select('')
    warn('')
  }
  function pick(id) {
    if (drag.current?.moved) {
      drag.current = null
      return
    }
    warn('')
    if (!start) {
      select(id)
      return
    }
    if (start !== id) {
      try {
        link(connect(edges, start, id))
      } catch (e) {
        warn(e.message)
      }
    }
    select('')
  }
  function begin(e, id) {
    if (e.button !== 0) return
    drag.current = { pointer: e.pointerId, x: e.clientX, y: e.clientY, pos: points[id], moved: false }
    e.currentTarget.setPointerCapture(e.pointerId)
  }
  function shift(id, x, y) {
    move((old) => ({ ...old, [id]: [clamp(x), clamp(y)] }))
  }
  function slide(e, id) {
    const d = drag.current
    if (!d || e.pointerId !== d.pointer || !e.currentTarget.hasPointerCapture(d.pointer)) return
    const x = e.clientX - d.x,
      y = e.clientY - d.y
    if (!d.moved && Math.hypot(x, y) < 5) return
    d.moved = true
    shift(id, d.pos[0] + x / width, d.pos[1] + y / height)
  }
  function key(e, id) {
    drag.current = null
    if (e.key === 'Escape') {
      select('')
      return
    }
    const delta = { ArrowRight: [1, 0], ArrowLeft: [-1, 0], ArrowDown: [0, 1], ArrowUp: [0, -1] }[e.key]
    if (!delta) return
    e.preventDefault()
    shift(id, points[id][0] + delta[0] * 0.05, points[id][1] + delta[1] * 0.05)
  }
  return (
    <>
      <section className="la-card">
        <div className="ll-head">
          <h2>Request flow</h2>
          <div className="ll-controls">
            <button onClick={() => reset(starterEdges)}>Basic</button>
            <button onClick={() => reset(scaledEdges)}>Scaled example</button>
            <button onClick={() => reset([])}>Clear</button>
          </div>
        </div>
        <p>
          Tap two blocks in order to connect them. Drag a block or use its arrow keys to move it. Remove a
          link below the board.
        </p>
        <div className="ll-board" ref={holder}>
          <svg width="100%" height="100%" aria-hidden="true">
            <defs>
              <marker id={marker} markerWidth="6" markerHeight="6" refX="5" refY="3" orient="auto">
                <path d="M0 0L6 3L0 6Z" fill="currentColor" />
              </marker>
            </defs>
            {edges.map(([a, b]) => {
              const [x, y] = locate(a),
                [cx, cy] = locate(b)
              const t = 1 / Math.max(Math.abs(cx - x) / 42, Math.abs(cy - y) / 31, 1)
              return (
                <line
                  key={a + b}
                  x1={x}
                  y1={y}
                  x2={cx - (cx - x) * t}
                  y2={cy - (cy - y) * t}
                  markerEnd={'url(#' + marker + ')'}
                  stroke="currentColor"
                  strokeWidth="2"
                />
              )
            })}
          </svg>
          {Object.entries(services).map(([id, [name, help]]) => {
            const Icon = icons[id],
              [left, top] = locate(id)
            return (
              <button
                key={id}
                style={{ left, top }}
                title={help}
                aria-pressed={id === start}
                onPointerDown={(e) => begin(e, id)}
                onPointerMove={(e) => slide(e, id)}
                onPointerCancel={() => (drag.current = null)}
                onKeyDown={(e) => key(e, id)}
                onClick={() => pick(id)}
              >
                <Icon size={18} />
                {name}
              </button>
            )
          })}
        </div>
        <div className="ll-explainer" role="status">
          {issue ||
            (start
              ? services[start][1] + ' Select a destination or tap again to cancel.'
              : 'Connect one browser entry point to an API and then to the database.')}
        </div>
        <div className="ll-controls">
          {edges.map(([a, b]) => (
            <button
              key={a + b}
              aria-label={'Remove ' + services[a][0] + ' to ' + services[b][0]}
              onClick={() => {
                link(edges.filter((e) => e[0] !== a || e[1] !== b))
                select('')
                warn('')
              }}
            >
              {services[a][0]} → {services[b][0]} <X size={14} />
            </button>
          ))}
        </div>
      </section>
      <div className="ll-pair">
        <section className="la-card">
          <h2>Traffic assumptions</h2>
          {[
            [rate, setRate, 'Requests / s', 10, 5000, 10],
            [reads, setReads, 'Reads (%)', 0, 100, 5],
            [hits, setHits, 'Cache hits (%)', 0, 100, 5],
          ].map(([n, set, title, min, max, step]) => (
            <label key={title}>
              {title} · {n}
              <input
                type="range"
                value={n}
                min={min}
                max={max}
                step={step}
                onChange={(e) => set(+e.target.value)}
              />
            </label>
          ))}
        </section>
        <section className="la-card" aria-live="polite">
          <h2>Estimated operations / s</h2>
          {result.notices.length ? (
            <ul>
              {result.notices.map((t) => (
                <li key={t}>{t}</li>
              ))}
            </ul>
          ) : (
            <>
              <div className="ll-total">
                <strong>{display(result.dbLoad)}</strong> database operations
              </div>
              <p>
                {display(result.dbReads)} reads + {display(result.writes)} writes · {display(result.served)}{' '}
                reads served by cache
              </p>
              <p>
                Each API receives {display(result.perApi)} requests per second.{' '}
                {result.cached
                  ? 'Only cache-connected APIs benefit from hits.'
                  : 'No cache is connected, so the hit rate has no effect.'}
              </p>
            </>
          )}
          <small>
            Assumes even routing, one database operation per miss or write, and application-managed caching.
            Ignores latency and replication.
          </small>
        </section>
      </div>
    </>
  )
}
