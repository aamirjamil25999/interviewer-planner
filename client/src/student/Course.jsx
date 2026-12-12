import { useState } from 'react'
import { read, save, track } from '../prep/logic'
import { Share } from '../prep/Practice'
import { weeks, phases, phaseFor, weekIndex, completedWeeks } from './course'
import './course.css'
export default function Course() {
  const [done, setDone] = useState(() => completedWeeks(read('course-weeks')))
  const [index, select] = useState(() =>
    weekIndex(new URLSearchParams(location.search).get('week'), done),
  )
  const [error, warn] = useState('')
  const [title, path, tryIt, proof, retry] = weeks[index]
  const complete = done.includes(index)
  function move(i) {
    if (!weeks[i]) return
    const url = new URL(location.href)
    url.searchParams.set('week', i + 1)
    history.replaceState(null, '', url)
    select(i)
  }
  function mark() {
    const values = complete ? done.filter((i) => i !== index) : [...done, index]
    if (!save('course-weeks', values)) {
      warn('Progress could not be saved. Allow local storage or print the checklist.')
      return
    }
    if (!complete) track('course_week_done')
    warn('')
    setDone(values)
  }
  return (
    <div className="course">
      <section className="sheet">
        <div className="row between">
          <b>
            {done.length} / {weeks.length} weeks complete
          </b>
          <button className="text-btn" onClick={() => window.print()}>
            Print syllabus
          </button>
        </div>
        <progress aria-label="Weeks completed" max={weeks.length} value={done.length} />
        <label>
          Choose a week
          <select value={index} onChange={(e) => move(Number(e.target.value))}>
            {phases.map(([name]) => (
              <optgroup key={name} label={name}>
                {weeks.map(
                  ([heading], i) =>
                    phaseFor(i) === name && (
                      <option key={i} value={i}>
                        {done.includes(i) ? '✓ ' : ''}
                        {i + 1} · {heading}
                      </option>
                    ),
                )}
              </optgroup>
            ))}
          </select>
        </label>
        <small>
          Your checklist stays in this browser. Work at your own pace. If a technical week is
          outside your field, use the same reasoning steps with a spreadsheet or support ticket.
        </small>
      </section>
      <section className="sheet focus">
        <span className="eyebrow">
          Week {index + 1} of 26 · {phaseFor(index)}
        </span>
        <h2>{title}</h2>
        <div className="course-grid">
          {[
            ['Days 1–2', 'Try', tryIt],
            ['Days 3–5', 'Create', proof],
            ['Days 6–7', 'Retest', retry],
          ].map(([day, label, text]) => (
            <section key={day}>
              <small>{day}</small>
              <h3>{label}</h3>
              <p>{text}</p>
            </section>
          ))}
        </div>
        <div className="row">
          <a className="btn primary" href={path}>
            Open this week’s practice →
          </a>
          <button className="btn" onClick={mark} aria-pressed={complete}>
            {complete ? '✓ Done · Undo' : 'Mark week complete'}
          </button>
        </div>
        <p role="status">
          {error ||
            (done.length === weeks.length
              ? 'All 26 weeks marked complete. Compare your first and last answers before choosing a new goal.'
              : complete
                ? 'Week saved on this device.'
                : 'Mark a week complete after you can explain your result without the notes.')}
        </p>
        <div className="row">
          <button className="btn" disabled={!index} onClick={() => move(index - 1)}>
            Previous
          </button>
          <button
            className="btn"
            disabled={index === weeks.length - 1}
            onClick={() => move(index + 1)}
          >
            Next week →
          </button>
          <Share
            path={'/six-month-placement-plan?week=' + (index + 1)}
            label="Share this week"
            text={title}
          />
        </div>
      </section>
      <h2>Full placement syllabus</h2>
      <div className="course-index">
        {weeks.map(([name, href, task, deliverable, check], i) => (
          <div className="sheet" key={i}>
            <small>
              Week {i + 1} · {phaseFor(i)} {done.includes(i) ? '· Completed' : ''}
            </small>
            <h3>
              <a href={href}>{name}</a>
            </h3>
            <p>{task}</p>
            <p>
              <strong>Deliverable</strong> · {deliverable}
            </p>
            <p>
              <strong>Retest</strong> · {check}
            </p>
            <button
              className="text-btn"
              onClick={() => {
                move(i)
                window.scrollTo(0, 0)
              }}
            >
              Select week {i + 1} ↑
            </button>
          </div>
        ))}
      </div>
    </div>
  )
}
