import { useState } from 'react'
import { ArrowRight, Check } from 'lucide-react'
import { profiles } from './tracks.mjs'
import { topics, roles, coachState, match, plan, record, result, read } from './logic.mjs'
import { track } from '../prep/tracking'
import { Simulate } from './Simulator'
import { Projects, CodeReview } from './Projects'

function Comparison({ onMock }) {
  const [cv, setCV] = useState(''),
    [jd, setJD] = useState(''),
    [report, set] = useState(),
    [i, step] = useState(0),
    [answer, draft] = useState('')
  function clear() {
    set()
    step(0)
    draft('')
  }
  function analyse() {
    step(0)
    draft('')
    set(match(cv, jd))
    track('sprint_plan')
  }
  const current = report?.drill[i]
  const summary = ([heading, ids]) => (
    <section key={heading}>
      <h3>{heading}</h3>
      {ids.length ? (
        <div className="la-row">
          {ids.map((id) => (
            <a href={topics[id][2]} key={id}>
              {topics[id][0]} ↗
            </a>
          ))}
        </div>
      ) : (
        <p>No matching keywords.</p>
      )}
    </section>
  )
  return (
    <>
      <div className="la-row space">
        <small>Paste relevant excerpts without contact details. Comparison runs locally.</small>
        <button
          onClick={() => {
            clear()
            setCV('Built a React timetable in JavaScript and reviewed changes using Git.')
            setJD('Frontend trainee with React, REST APIs, testing, Git and SQL.')
          }}
        >
          Use sample
        </button>
      </div>
      <div className="la-split">
        <label>
          Resume skills and projects
          <textarea
            rows={6}
            value={cv}
            maxLength={10000}
            onChange={(e) => {
              clear()
              setCV(e.target.value)
            }}
            placeholder="Describe a project and the tools you used"
          />
        </label>
        <label>
          Job description
          <textarea
            rows={6}
            maxLength={10000}
            value={jd}
            onChange={(e) => {
              clear()
              setJD(e.target.value)
            }}
            placeholder="Paste the role requirements"
          />
        </label>
      </div>
      <div className="la-row">
        <button className="la-btn" disabled={!cv.trim() && !jd.trim()} onClick={analyse}>
          Create my interview <ArrowRight size={16} />
        </button>
        <button
          onClick={() => {
            clear()
            setCV('')
            setJD('')
          }}
        >
          Clear text
        </button>
      </div>
      {report && (
        <div className="la-grid">
          <div className="la-card">
            <h2>Your keyword map</h2>
            {report.needs.length > 0 ? (
              <p>
                {report.shared.length} of {report.needs.length} recognised job skills also appear in your
                resume. A missing keyword does not establish a skill gap.
              </p>
            ) : (
              <p>
                No recognised job keywords. Use the questions below to practise explaining your experience.
              </p>
            )}
            {[
              ['In both', report.shared],
              ['Study next', report.missing],
              ['Also in your resume', report.skills.filter((k) => !report.shared.includes(k))],
            ].map(summary)}
            <a href={'/prep-coach?topics=' + report.drill.join(',')}>Build a seven-day plan →</a>
          </div>
          <div className="la-card">
            <small>
              Question {i + 1} of {report.drill.length} · {topics[current][0]}
            </small>
            <h2>{topics[current][3]}</h2>
            <label>
              Practise your answer
              <textarea
                rows={4}
                value={answer}
                onChange={(e) => draft(e.target.value)}
                placeholder="Give an example from a project or class."
              />
            </label>
            {answer.trim().length > 10 && <p className="la-feature">Follow-up · {topics[current][4]}</p>}
            <div className="la-row">
              <button
                onClick={() => {
                  step((i + 1) % report.drill.length)
                  draft('')
                }}
              >
                {i === report.drill.length - 1 ? 'Start again' : 'Next question'}
              </button>
              <a href={topics[current][2]}>Open lesson →</a>
            </div>
          </div>
        </div>
      )}
      {report && (
        <details>
          <summary>Practise in the full mock interview</summary>
          <p>
            The full mock uses the existing interview setup. It may send both excerpts to the server when you
            start the interview. Remove personal details before continuing.
          </p>
          <button onClick={() => onMock(cv, jd)}>Use these excerpts in setup</button>
        </details>
      )}
    </>
  )
}
function Coach() {
  const [s, update] = useState(coachState)
  const [role, pick] = useState(() => {
    try {
      const r = localStorage.getItem('ip:coach:role')
      if (Object.hasOwn(roles, r)) return r
    } catch {}
    return Object.keys(roles)[0]
  })
  const [mins, set] = useState(20)
  const [issue, warn] = useState('')
  const priorities = (new URLSearchParams(location.search).get('topics') || '')
    .split(',')
    .filter((k) => Object.hasOwn(topics, k))
  const rows = plan(role, priorities, s, 7, mins)
  const done = rows.filter((r) => s.completed[r.id]).length
  return (
    <>
      <div className="la-card">
        <div className="la-split">
          <label>
            Target role
            <select
              value={role}
              onChange={(e) => {
                pick(e.target.value)
                try {
                  localStorage.setItem('ip:coach:role', e.target.value)
                } catch {}
                track('sprint_plan')
              }}
            >
              {Object.keys(roles).map((r) => (
                <option key={r}>{r}</option>
              ))}
            </select>
          </label>
          <label>
            Minutes per day
            <select value={mins} onChange={(e) => set(+e.target.value)}>
              {[10, 20, 30, 45, 60].map((n) => (
                <option key={n}>{n}</option>
              ))}
            </select>
          </label>
        </div>
        <div className="la-row space">
          <strong>{done}/7 sessions complete</strong>
          <a href="/skill-assessment">Update skills with a test →</a>
        </div>
        <p>
          Topics with low practice scores or more outstanding reviews come first. This uses scores you choose
          to save and your Bookshelf activity on this device.
        </p>
        {priorities.length > 0 && <p>Interview focus · {priorities.map((k) => topics[k][0]).join(', ')}</p>}
        <a href="/resume-interview">Compare a resume with a job description</a>
      </div>
      {issue && <p role="alert">{issue}</p>}
      <div className="la-list">
        {rows.map(({ topic, id, title, prompt, learn, review, url }, i) => (
          <section key={id}>
            <div className="la-row space">
              <h3>
                Day {i + 1} · {title}
              </h3>
              <small>
                {s.skills[topic]
                  ? s.skills[topic].score + ' / ' + s.skills[topic].total + ' successful or clear of review'
                  : 'No local score'}
              </small>
            </div>
            <p>
              {learn} min · <a href={url}>Open {title} practice ↗</a>
            </p>
            <p>
              {review} min · {prompt}
            </p>
            <button
              aria-pressed={!!s.completed[id]}
              onClick={() => {
                const fresh = coachState()
                if (fresh.completed[id]) {
                  try {
                    const base = read()
                    delete base.completed[id]
                    localStorage.setItem('ip:sprint:v1', JSON.stringify(base))
                  } catch {
                    warn('Browser storage is unavailable.')
                  }
                } else if (!record(id)) warn('Unable to save in this browser.')
                update(coachState())
              }}
            >
              {s.completed[id] ? (
                <>
                  <Check size={16} />
                  Complete · Undo
                </>
              ) : (
                'Mark complete'
              )}
            </button>
          </section>
        ))}
      </div>
      <a className="la-btn" href="/company-simulator">
        Try a placement round
      </a>
    </>
  )
}

function Track({ slug }) {
  const p = profiles[slug],
    [answers, choose] = useState({}),
    [review, set] = useState(false),
    [draft, write] = useState(''),
    [checked, check] = useState([]),
    [saved, save] = useState('')
  const score = result(p.quiz, answers)
  return (
    <>
      <div className="la-grid">
        <section className="la-card">
          <h2>Quick check</h2>
          {p.quiz.map(([q, opts, n, why], i) => (
            <section key={q}>
              <b>
                {i + 1}. {q}
              </b>
              <div className="la-choice">
                {opts.map((o, j) => (
                  <button
                    key={o}
                    disabled={review}
                    aria-pressed={answers[i] === j}
                    onClick={() => choose({ ...answers, [i]: j })}
                  >
                    {o}
                  </button>
                ))}
              </div>
              {review && (
                <p>
                  <b>{answers[i] === n ? 'Correct' : 'Answer · ' + opts[n]}</b> {why}
                </p>
              )}
            </section>
          ))}
          <button
            className="la-btn"
            disabled={Object.keys(answers).length !== 2}
            onClick={() => {
              if (review) {
                choose({})
                set(false)
                save('')
                return
              }
              set(true)
              track('skill_track_done')
            }}
          >
            {review ? 'Try again' : 'Check answers'}
          </button>
          {review && (
            <div role="status">
              <h3>{score}/2 correct</h3>
              <button
                onClick={() =>
                  save(
                    record(slug, {
                      skill:
                        {
                          'bca-placement': 'sql',
                          'btech-placement': 'dsa',
                          'bcom-placement': 'excel',
                          'non-it-interview': 'aptitude',
                        }[slug] || 'communication',
                      score,
                      total: 2,
                    })
                      ? 'Saved in this browser.'
                      : 'Unable to save.',
                  )
                }
              >
                Use in study plan
              </button>{' '}
              {saved}
            </div>
          )}
        </section>
        <section className="la-card">
          <h2>Practise explaining</h2>
          <p>{p.lesson}</p>
          <h3>{p.challenge}</h3>
          <label>
            Your answer
            <textarea value={draft} rows={5} maxLength={2000} onChange={(e) => write(e.target.value)} />
          </label>
          {p.checklist.map((t) => (
            <label className="la-check" key={t}>
              <input
                type="checkbox"
                checked={checked.includes(t)}
                onChange={(e) => check(e.target.checked ? [...checked, t] : checked.filter((k) => k !== t))}
              />
              {t}
            </label>
          ))}
          <details>
            <summary>Compare with an example</summary>
            <p>{p.sample}</p>
          </details>
          <div className="la-row">
            <a href={'/virtual-interview?track=' + slug}>Rehearse aloud →</a>
            <a href={p.next}>Next exercise →</a>
          </div>
        </section>
      </div>
    </>
  )
}
export default function Practice(props) {
  const slug = props.slug
  if (profiles[slug]) return <Track slug={slug} />
  if (slug === 'prep-coach') return <Coach />
  if (slug === 'resume-interview') return <Comparison {...props} />
  if (slug === 'company-simulator') return <Simulate />
  if (slug === 'project-market') return <Projects />
  return <CodeReview />
}
