import { useState } from 'react'
import { projects, reviews } from './scenarios.mjs'
import { read, record } from './logic.mjs'
export function Projects() {
  const [id, set] = useState('queue')
  const [state, update] = useState(read)
  return (
    <>
      <label>
        Choose a brief
        <select value={id} onChange={(e) => set(e.target.value)}>
          {projects.map(([k, title, skill]) => (
            <option key={k} value={k}>
              {skill} · {title}
              {state.projects[k] ? ' ✓' : ''}
            </option>
          ))}
        </select>
      </label>
      <Brief
        key={id}
        data={projects.find((row) => row[0] === id)}
        refresh={() => update(read())}
        done={state.projects[id]}
      />
    </>
  )
}
function Brief({ data, refresh, done }) {
  const [id, title, skill, task, rule, cases, link, viva] = data
  const [tests, check] = useState([]),
    [answer, type] = useState(''),
    [issue, warn] = useState('')
  function exportNotes() {
    const text = [
      title,
      task,
      rule,
      'Acceptance tests',
      ...cases.map((s, i) => (tests.includes(i) ? '[x] ' : '[ ] ') + s),
      'Viva question',
      viva,
      answer,
    ].join('\n\n')
    const blob = URL.createObjectURL(new Blob([text], { type: 'text/plain' })),
      a = document.createElement('a')
    a.href = blob
    a.download = id + '-brief.txt'
    a.click()
    setTimeout(() => URL.revokeObjectURL(blob), 2000)
  }
  return (
    <div className="la-grid">
      <section className="la-card">
        <small>
          {skill} · {done ? 'Self-check completed' : 'Open brief'}
        </small>
        <h2>{title}</h2>
        <p>{task}</p>
        <p className="la-feature">{rule}</p>
        <h3>Acceptance tests</h3>
        {cases.map((s, i) => (
          <label className="la-check" key={s}>
            <input
              type="checkbox"
              checked={tests.includes(i)}
              onChange={(e) => check(e.target.checked ? [...tests, i] : tests.filter((v) => v !== i))}
            />
            {s}
          </label>
        ))}
        <a href={link}>Practise this skill →</a>
      </section>
      <section className="la-card">
        <h2>Prepare a demo</h2>
        <label>
          {viva}
          <textarea
            rows={6}
            value={answer}
            maxLength={2000}
            onChange={(e) => type(e.target.value)}
            placeholder="Explain your test, decision and result."
          />
        </label>
        <small>
          Run these checks on your own project. Your explanation stays in this tab until you download it.
        </small>
        <div className="la-row">
          <button
            className="la-btn"
            disabled={tests.length !== 3 || answer.trim().length < 20 || done}
            onClick={() => {
              if (record('project-' + id, { project: id })) {
                refresh()
                warn('Completion saved in this browser.')
              } else warn('Browser storage unavailable.')
            }}
          >
            {done ? 'Saved' : 'Mark complete'}
          </button>
          <button onClick={exportNotes}>Download brief & notes</button>
        </div>
        <p role="status">{issue || 'Check all three cases and write at least 20 characters.'}</p>
        <a href="/placement-passport">Open placement passport →</a>
      </section>
    </div>
  )
}
export function CodeReview() {
  const [i, pick] = useState(0)
  return (
    <>
      <div className="la-row">
        {reviews.map(([title], n) => (
          <button key={title} aria-pressed={n === i} onClick={() => pick(n)}>
            {title}
          </button>
        ))}
      </div>
      <Review key={i} i={i} pick={pick} />
    </>
  )
}
function Review({ i, pick }) {
  const [title, task, code, choices, right, note, fix] = reviews[i]
  const [selected, select] = useState(-1),
    [text, write] = useState(''),
    [show, set] = useState(false)
  return (
    <div className="la-grid">
      <section className="la-card">
        <h2>{task}</h2>
        <pre>{code}</pre>
        <div className="la-choice">
          {choices.map((c, n) => (
            <button
              key={n}
              aria-pressed={n === selected}
              onClick={() => {
                set(false)
                select(n)
              }}
            >
              {c}
            </button>
          ))}
        </div>
      </section>
      <section className="la-card">
        <label>
          Your review comment
          <textarea
            rows={4}
            value={text}
            maxLength={1100}
            onChange={(e) => write(e.target.value)}
            placeholder="What input fails? What would you expect?"
          />
        </label>
        <button
          disabled={selected === -1 || text.trim().length < 10}
          className="la-btn"
          onClick={() => {
            set(true)
            if (right === selected) record('review-' + i)
          }}
        >
          Compare review
        </button>
        <p>
          <small>Choose an issue and write at least 10 characters. Only your choice is scored.</small>
        </p>
        {show && (
          <div role="status">
            <h3>{selected === right ? 'Correct' : 'Try this case'}</h3>
            <p>{note}</p>
            <pre>{fix}</pre>
            <button onClick={() => pick((i + 1) % reviews.length)}>Next review →</button>
          </div>
        )}
      </section>
    </div>
  )
}
