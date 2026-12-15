import { useState } from 'react'
import { ArrowUpRight, Check, Printer, Circle } from 'lucide-react'
import { roadmaps, roadmapPages, validDays, nextOpen } from './plans.mjs'
import './roadmap.css'

function getDays(key) {
  try {
    return validDays(JSON.parse(localStorage.getItem(key)))
  } catch {
    return []
  }
}
export default function Roadmap({ slug }) {
  const plan = roadmaps[slug]
  const key = 'ip:roadmap:v1:' + plan.id
  const [done, update] = useState(() => getDays(key))
  const [day, choose] = useState(() => nextOpen(done) ?? 0)
  const [fault, warn] = useState(false)
  const [title, task, check, path] = plan.days[day]
  const completed = done.includes(day)
  function toggle() {
    const next = completed ? done.filter((n) => n !== day) : [...done, day]
    try {
      localStorage.setItem(key, JSON.stringify(next))
      warn(false)
    } catch {
      warn(true)
    }
    update(next)
    if (!completed) choose(nextOpen(next) ?? day)
  }
  return (
    <div className="roadmap">
      <div className="la-row space">
        <strong role="status">
          {done.length === 7 ? 'All seven days complete' : done.length + ' of 7 days complete'}
        </strong>
        <button type="button" onClick={() => window.print()}>
          <Printer size={16} /> Print schedule
        </button>
      </div>
      <progress aria-label="Days completed" value={done.length} max={7} />
      <div className="roadmap-layout">
        <nav aria-label="Schedule" className="roadmap-days">
          {plan.days.map(([name], i) => (
            <button
              key={name}
              aria-label={'Day ' + (i + 1) + ' · ' + name + (done.includes(i) ? ' · done' : '')}
              aria-current={i === day ? 'step' : undefined}
              onClick={() => choose(i)}
            >
              <span>{i + 1}</span>
              <b>{name}</b>
              {done.includes(i) ? (
                <Check aria-hidden="true" size={17} />
              ) : (
                <Circle aria-hidden="true" size={12} />
              )}
            </button>
          ))}
        </nav>
        <section className="la-card" aria-live="polite" key={title}>
          <small>
            Day {day + 1} of 7 · {plan.role}
          </small>
          <h2>{title}</h2>
          <p>{task}</p>
          <a href={path}>
            Open practice <ArrowUpRight size={16} aria-hidden="true" />
          </a>
          <details>
            <summary>Compare your approach</summary>
            <p>{check}</p>
          </details>
          <div className="la-row">
            <button className={completed ? '' : 'la-btn'} onClick={toggle}>
              {completed ? 'Undo completion' : 'Mark complete'}
            </button>
            {completed && done.length < 7 && (
              <button onClick={() => choose(nextOpen(done))}>Next unfinished day</button>
            )}
          </div>
          <small role="status">
            {fault
              ? 'Browser storage is unavailable. Your checkmarks will disappear when you leave.'
              : 'Checkmarks are saved on this device. You can revisit any day.'}
          </small>
        </section>
      </div>
      <ol className="roadmap-print">
        {plan.days.map(([name, prompt, answer], n) => (
          <li key={name}>
            <strong>
              {done.includes(n) ? '✓ ' : ''}
              {name}
            </strong>
            <p>{prompt}</p>
            <p>{answer}</p>
          </li>
        ))}
      </ol>
      <p>{roadmapPages[slug].tip}</p>
      <nav className="la-row" aria-label="Company practice">
        <a href={'/company/' + plan.id}>{plan.company} practice questions</a>
        {Object.entries(roadmaps)
          .filter(([s]) => s !== slug)
          .map(([s, other]) => (
            <a key={s} href={'/' + s}>
              {other.company} plan
            </a>
          ))}
      </nav>
    </div>
  )
}
