import { useState } from 'react'
import { questions, practice, findQuestion } from '../prep/catalog'
import { dayKey, dayNumber, read, save, speechStats, stats } from '../prep/logic'
import { weekly } from './metrics'
const syllabus =
  'self-introduction explain-your-project js-types sql-keys dsa-structures git-basics disagreement css-semantic js-closure react-state sql-join java-pillars dsa-complexity why-hire node-http ex-rest sql-index qa-testcase git-branch js-async weakness react-effect sql-tx dsa-binary qa-api oop-encap sd-cache cloud-models qa-regression sd-shortener'
    .split(' ')
    .map(findQuestion)
function Challenge() {
  const [start, setStart] = useState(() => read('challenge-start', ''))
  const entries = read('activity')
  const elapsed = start ? Math.max(0, dayNumber(dayKey()) - dayNumber(start)) : 0
  const current = Math.min(elapsed, 29)
  const days = syllabus.map((q, i) => {
    const date = start ? new Date((dayNumber(start) + i) * 86400000).toISOString().slice(0, 10) : ''
    const done = start && entries.some((e) => e.day >= date && e.id === q.id)
    return { date, q, done }
  })
  const next = days.findIndex((d) => !d.done)
  const count = days.filter((d) => d.done).length
  const requested = Number(new URLSearchParams(location.search).get('day'))
  const index =
    Number.isInteger(requested) && requested >= 1 && requested <= 30
      ? requested - 1
      : next < 0
        ? 29
        : Math.min(next, current)
  const { q, date, done } = days[index]
  return (
    <section className="sheet">
      <div className="row between">
        <h2>{start ? count + ' / 30 completed' : 'A month of practice'}</h2>
        {start && <span>Started {start}</span>}
      </div>
      <progress value={count} max={30} />
      <div className="daygrid">
        {days.map((d, i) => (
          <a
            href={'?day=' + (i + 1)}
            key={i}
            aria-current={i === index ? 'step' : undefined}
            className={d.done ? 'done' : ''}
          >
            {d.done ? '✓ ' : ''}
            {i + 1}
          </a>
        ))}
      </div>
      <small>
        Day {index + 1} · {date || 'Preview'} {done ? '· Completed' : ''}
      </small>
      <h2>{q.topic}</h2>
      <p>{q.prompt}</p>
      {start ? (
        <>
          <a className="btn primary" href={practice(q.id)}>
            Practise day {index + 1}
          </a>
          <small>
            Check an answer on or after its scheduled date for credit. Catch up on missed days anytime.
          </small>
        </>
      ) : (
        <button
          className="btn primary"
          onClick={() =>
            save('challenge-start', dayKey())
              ? setStart(dayKey())
              : alert('Allow browser storage to start.')
          }
        >
          Start challenge
        </button>
      )}
    </section>
  )
}
function Report() {
  const entries = read('activity'),
    days = weekly(entries)
  const week = entries.filter((e) => days.some((d) => d.date === e.day))
  const weak = week.filter((e) => e.score < 80).sort((a, b) => a.score - b.score)[0]
  const q = weak && (findQuestion(weak.id) || questions.find((q) => q.skill === weak.skill))
  const { xp, readiness } = stats(week)
  return (
    <>
      <article className="sheet printable">
        <p className="eyebrow">InterviewPlanner.top · Weekly report</p>
        <h2>
          {days[0].date} – {days[6].date}
        </h2>
        <div>
          {week.length} activities · {xp} practice XP ·{' '}
          {readiness === null ? 'No scores yet' : readiness + '% recent average'}
        </div>
        <progress value={readiness || 0} max={100} />
        <div className="gridtable">
          <table>
            <thead>
              <tr>
                <th>Date</th>
                <th>Activities</th>
                <th>Average</th>
              </tr>
            </thead>
            <tbody>
              {days.map((d) => (
                <tr key={d.date}>
                  <td>{d.date}</td>
                  <td>{d.count}</td>
                  <td>{d.mean === null ? '—' : d.mean + '%'}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <p>
          {q
            ? 'Next focus · ' + q.topic
            : weak
              ? 'Review your lower scoring rounds in the mistake notebook.'
              : 'Try a new practice question today.'}
        </p>
        <small>
          Local activity only. Recent average uses up to ten latest entries this week. This score does
          not predict hiring outcomes.
        </small>
      </article>
      <div className="row">
        <button className="btn primary" onClick={() => window.print()}>
          Print / Save PDF
        </button>
        <a href={q ? practice(q.id) : weak ? '/revision' : '/daily-challenge'}>Next exercise</a>
      </div>
    </>
  )
}
const scripts = [
  [
    [
      'Group discussion',
      'Should every college course include a team project?',
      'Give a position, a reason and a real example.',
    ],
    [
      'Another student',
      'Team grades can be unfair. How would you protect individual contributions?',
      'Acknowledge the concern and suggest one change.',
    ],
    ['Moderator', 'Can you summarise the common ground?', 'Mention both views and propose a trial.'],
  ],
  [
    [
      'Recruiter',
      'What are your expectations for this role?',
      'Ask about responsibilities and clarify fixed and variable pay.',
    ],
    [
      'Recruiter',
      'The fixed component is at the top of our range. What else matters to you?',
      'Prioritise one benefit, learning opportunity or review date.',
    ],
    [
      'Recruiter',
      'What do we need to agree on before you decide?',
      'Summarise terms, ask for them in writing and agree on a response date.',
    ],
  ],
]
function Conversation() {
  const [mode, M] = useState(location.search === '?mode=offer' ? 1 : 0),
    [log, L] = useState([]),
    [reply, R] = useState('')
  const step = scripts[mode][log.length]
  function reset() {
    L([])
    R('')
  }
  return (
    <section className="sheet">
      <label>
        Scenario
        <select
          value={mode}
          onChange={(e) => {
            M(+e.target.value)
            reset()
          }}
        >
          <option value={0}>Group discussion</option>
          <option value={1}>Salary negotiation</option>
        </select>
      </label>
      {log.map((item, i) => {
        const review = speechStats(item, 0)
        return (
          <article key={i}>
            <strong>{scripts[mode][i][1]}</strong>
            <p>{item}</p>
            <small>
              {review.words} words · {review.fillers.length} possible fillers.{' '}
              {review.suggestions.join(' ')} Review goal · {scripts[mode][i][2]}
            </small>
          </article>
        )
      })}
      {step ? (
        <>
          <small>
            Turn {log.length + 1}/3 · {step[0]}
          </small>
          <h2>{step[1]}</h2>
          <label>
            Your reply
            <textarea rows={4} value={reply} maxLength={1400} onChange={(e) => R(e.target.value)} />
          </label>
          <button
            className="btn primary"
            disabled={!reply.trim()}
            onClick={() => {
              L([...log, reply])
              R('')
            }}
          >
            {log.length === 2 ? 'Review discussion' : 'Send practice reply'}
          </button>
        </>
      ) : (
        <button className="btn" onClick={reset}>
          Practise again
        </button>
      )}
      <small>Scripted role play. Replies stay on this page.</small>
    </section>
  )
}
export default function Practice({ slug }) {
  return slug === 'weekly-report' ? (
    <Report />
  ) : slug === 'placement-challenge' ? (
    <Challenge />
  ) : (
    <Conversation />
  )
}
