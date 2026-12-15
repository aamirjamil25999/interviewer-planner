import { useState, useEffect } from 'react'
import { ArrowRight, Check } from 'lucide-react'
import { profiles } from './tracks.mjs'
import { topics, roles, coachState, match, record, result, read } from './logic.mjs'
import { track } from '../prep/tracking'
import {
  settings,
  schedule,
  savePlan,
  completeDay,
  clearPlan,
  minuteOptions,
  topicIds,
} from '../growth/coach.mjs'
import '../growth/coach.css'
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
    track('job_match')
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
            setJD('Required skills: React, REST APIs, testing and Git. Preferred: SQL.')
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
            {jd.trim() && !cv.trim() ? (
              <p>Job-only view. Add a resume excerpt to check which skills you’ve described.</p>
            ) : report.needs.length > 0 ? (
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
              [cv.trim() ? 'Study next' : 'Job topics', report.missing],
              ['Also in your resume', report.skills.filter((k) => !report.shared.includes(k))],
            ]
              .filter(([, items]) => items.length)
              .map(summary)}
            <a href={'/prep-coach?topics=' + report.drill.slice(0, 7).join(',')}>Build a seven-day plan →</a>
            <small className="co-meta">Uses up to seven topic names. No pasted text in the link.</small>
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
      {report?.focus.length > 0 && (
        <section className="la-card">
          <h2>Job requirements and evidence</h2>
          <p>
            These suggestions use keyword and phrasing clues. Check the job description before treating any
            skill as essential. Only mention work you have actually done.
          </p>
          {report.focus.map((k) => {
            const found = report.skills.includes(k)
            const label = report.required.includes(k)
              ? 'Required'
              : report.optional.includes(k)
                ? 'Preferred'
                : 'Mentioned'
            return (
              <div key={k} className="co-bullet">
                <div className="la-row space">
                  <strong>
                    {topics[k][0]} · {label}
                  </strong>
                  <a href={topics[k][2]}>Practise {topics[k][0]} ↗</a>
                </div>
                <p>
                  {!found
                    ? cv.trim()
                      ? 'Not seen in your resume. Try the exercise, then describe one result you can demonstrate.'
                      : 'Practise this skill and prepare one relevant example.'
                    : report.evidence.includes(k)
                      ? 'An action verb appears near this skill. Explain what you changed and how you checked the result.'
                      : 'The skill appears without a clear action. Add the part you built, fixed or measured.'}
                </p>
                <small>{topics[k][3]}</small>
              </div>
            )
          })}
        </section>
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
function draftConfig() {
  const saved = settings()
  const params = new URLSearchParams(location.search)
  const focus = topicIds((params.get('topics') || '').split(','))
  if (!focus.length || focus.join() === saved.priorities.join()) return saved
  return { ...saved, priorities: focus, order: [], hasPlan: false }
}
function Coach() {
  const [s, update] = useState(coachState)
  const [config, setConfig] = useState(draftConfig)
  const [stored, setStored] = useState(settings)
  const [issue, warn] = useState('')
  const [status, say] = useState('')
  const { role, minutes, priorities } = config
  const rows = schedule(config, s)
  const done = rows.filter((r) => r.done).length
  const next = rows.find((r) => !r.done)
  useEffect(() => {
    const jump = () => {
      if (/^#day-[1-7]$/.test(location.hash))
        document.getElementById(location.hash.slice(1))?.scrollIntoView({ block: 'start' })
    }
    jump()
    const refresh = () => update(coachState())
    window.addEventListener('hashchange', jump)
    window.addEventListener('storage', refresh)
    window.addEventListener('pageshow', refresh)
    return () => {
      window.removeEventListener('hashchange', jump)
      window.removeEventListener('storage', refresh)
      window.removeEventListener('pageshow', refresh)
    }
  }, [])
  function edit(changes) {
    setConfig({ ...config, order: [], ...changes, hasPlan: false })
    say('')
    warn('')
  }
  function loadSaved() {
    const base = settings()
    setConfig(base)
    setStored(base)
    update(coachState())
    warn('')
    history.replaceState(history.state, '', location.pathname)
  }
  function save() {
    if (!savePlan({ ...config, order: rows.map((row) => row.topic) }))
      return warn('Unable to save. Enable storage in this browser.')
    loadSaved()
    track('study_saved')
    say('Your plan is saved on this device.')
  }
  function clear() {
    if (!clearPlan()) return warn('Browser storage is unavailable.')
    loadSaved()
    say('Plan settings cleared. Practice history and completed sessions are unchanged.')
  }
  function toggle(row) {
    const current = read().completed[row.id]
    if (!!current === row.done) {
      if (!completeDay(row.id, !row.done))
        return warn('Unable to update progress. Enable storage in this browser.')
      if (!row.done) track('study_session_done')
    }
    update(coachState())
    warn('')
    say('')
  }
  return (
    <>
      <div className="la-card">
        <div className="la-split">
          <label>
            Target role
            <select value={role} onChange={(e) => edit({ role: e.target.value })}>
              {Object.keys(roles).map((r) => (
                <option key={r}>{r}</option>
              ))}
            </select>
          </label>
          <label>
            Minutes per day
            <select value={minutes} onChange={(e) => edit({ minutes: +e.target.value, order: config.order })}>
              {minuteOptions.map((n) => (
                <option key={n}>{n}</option>
              ))}
            </select>
          </label>
        </div>
        <details>
          <summary>
            Focus topics ·{' '}
            {priorities.length ? priorities.map((k) => topics[k][0]).join(', ') : 'Choose up to seven'}
          </summary>
          <p>
            Pick up to seven topics. Your focus comes first and the remaining days follow your role. Lower
            scores come first within each group.
          </p>
          <div className="co-focus">
            {Object.keys(topics).map((k) => (
              <label key={k}>
                <input
                  type="checkbox"
                  checked={priorities.includes(k)}
                  disabled={priorities.length === 7 && !priorities.includes(k)}
                  onChange={(e) =>
                    edit({
                      priorities: e.target.checked ? [...priorities, k] : priorities.filter((t) => t !== k),
                    })
                  }
                />
                {topics[k][0]}
              </label>
            ))}
          </div>
          <button disabled={!priorities.length} onClick={() => edit({ priorities: [] })}>
            Use role topics
          </button>
        </details>
        <small>
          Save only the role, time and topic order in this browser. Anyone using this device can see the plan.
          Completed topics carry over for the same role.
        </small>
        <div className="la-row">
          {!config.hasPlan ? (
            <button className="la-btn" onClick={save}>
              Save plan
            </button>
          ) : (
            <button
              onClick={() => {
                update(coachState())
                edit({})
              }}
            >
              Rebuild from latest scores
            </button>
          )}
          {!config.hasPlan && stored.hasPlan && (
            <button
              onClick={() => {
                loadSaved()
                say('Saved plan restored.')
              }}
            >
              Restore saved plan
            </button>
          )}
          {stored.hasPlan && <button onClick={clear}>Clear saved plan</button>}
          <a href="/my-prep">My dashboard →</a>
        </div>
        <small className="co-banner" role="status">
          {status ||
            (config.hasPlan
              ? 'Saved on this device. Rebuild to preview a new order.'
              : stored.hasPlan
                ? 'Preview only. Save to replace your current plan.'
                : 'Save this plan to continue from the homepage.')}
        </small>
        {issue && <p role="alert">{issue}</p>}
      </div>
      <div className="la-row space">
        <strong>{done}/7 sessions complete</strong>
        {next ? (
          <a href={'#day-' + next.day}>
            Continue day {next.day} · {next.title} ↓
          </a>
        ) : (
          <a href="/skill-assessment">Reassess your skills →</a>
        )}
      </div>
      <progress className="co-bar" max="7" value={done} aria-label="Completed study sessions" />
      <div className="la-row">
        <a href="/resume-interview">Compare a resume with a job description</a>
        <a href="/smart-revision">Review missed questions</a>
        <a href="/skill-assessment">Update skills with a test</a>
      </div>
      <div className="la-list">
        {rows.map((row) => {
          const { id, topic, title, prompt, learn, review, url, day, done } = row
          const skill = s.skills[topic]
          return (
            <section key={id} id={'day-' + day} className="co-day">
              <div className="la-row space">
                <h3>
                  Day {day} · {title}
                </h3>
                <small>
                  {skill
                    ? skill.score + ' / ' + skill.total + ' successful or clear of review'
                    : 'No local score'}
                </small>
              </div>
              <p>
                {learn} min · <a href={url}>Open {title} practice ↗</a>
              </p>
              <p>
                {review} min · {prompt}
              </p>
              <button aria-pressed={done} onClick={() => toggle(row)}>
                {done ? (
                  <>
                    <Check size={16} />
                    Complete · Undo
                  </>
                ) : (
                  'Mark complete'
                )}
              </button>
            </section>
          )
        })}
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
