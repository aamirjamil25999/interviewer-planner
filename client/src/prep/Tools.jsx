import { ATS } from './ATS.jsx'
import { CalendarReminder } from '../student/Reminders'
import { planOptions, mockLabel, deadlineHint } from './planOptions'
import { demoCv, demoJob, reviewLines, skillPrompt, downloadReview } from './evidence'
import { useState, useEffect } from 'react'
import { uploadCv, request } from '../api'
import { companies, practice } from './catalog'
import {
  track,
  resumeReview,
  stats,
  tracks,
  schedule,
  read,
  save,
  dayKey,
  dayNumber,
  record,
} from './logic'
import { CheckCircle, Circle, Printer } from 'lucide-react'

export function Resume({ onMock }) {
  const [cv, setCv] = useState(''),
    [jd, setJd] = useState(''),
    [report, setReport] = useState(null),
    [error, setError] = useState(''),
    [busy, setBusy] = useState(false)
  const [role, setRole] = useState(''),
    [bullet, setBullet] = useState(''),
    [outcome, setOutcome] = useState('')
  async function upload(e) {
    const file = e.target.files?.[0]
    if (!file) return
    e.target.value = ''
    setError('')
    setReport(null)
    setBusy(true)
    try {
      if (file.size > 4194304) throw Error('Choose a file up to 4 MB.')
      if (/\.txt$/i.test(file.name)) setCv((await file.text()).slice(0, 15000))
      else if (/\.pdf$/i.test(file.name)) {
        const data = await new Promise((ok, no) => {
          const r = new FileReader()
          r.onload = () => ok(r.result)
          r.onerror = () => no(Error('Could not read file.'))
          r.readAsDataURL(file)
        })
        setCv((await uploadCv(file.name, data)).text)
      } else throw Error('Choose a PDF or TXT file.')
    } catch (e) {
      setError(e.message)
    } finally {
      setBusy(false)
    }
  }
  const lines = report ? reviewLines(cv) : []
  const action = bullet
    .trim()
    .replace(/^(?:i |responsible for )/i, '')
    .replace(/[.]+$/, '')
  const roleName = role.trim() || '[target role]'
  const summary = report?.skills.slice(0, 4).join(', ')
  const evidence = action
    ? action.charAt(0).toUpperCase() +
      action.slice(1) +
      (outcome.trim() ? ' — ' + outcome.trim() : '')
    : ''
  return (
    <div className="split">
      <form
        className="sheet"
        onSubmit={(e) => {
          e.preventDefault()
          if (cv.trim().length < 20)
            return setError('Include at least 20 characters of resume text.')
          setError('')
          setReport(resumeReview(cv, jd))
          track('resume_checked')
        }}
      >
        {!cv && !jd && (
          <button
            type="button"
            className="btn"
            disabled={busy}
            onClick={() => {
              setCv(demoCv)
              setJd(demoJob)
              setError('')
              setReport(resumeReview(demoCv, demoJob))
            }}
          >
            Try a sample resume + job description
          </button>
        )}
        <small>
          Choosing a PDF immediately sends it to our server for text extraction. This check does not
          save the PDF to your profile. Remove sensitive details first. Paste text or choose TXT to
          check locally.
        </small>
        <label>
          Resume file · PDF or TXT
          <input type="file" accept=".pdf,.txt" disabled={busy} onChange={upload} />
        </label>

        <label>
          Resume text
          <textarea
            required
            rows={7}
            maxLength={15000}
            disabled={busy}
            value={cv}
            onChange={(e) => {
              setCv(e.target.value)
              setReport(null)
            }}
          />
        </label>
        <label>
          Job description (optional)
          <textarea
            rows={4}
            maxLength={4000}
            value={jd}
            onChange={(e) => {
              setJd(e.target.value)
              setReport(null)
            }}
          />
        </label>
        {error && (
          <p className="error" role="alert">
            {error}
          </p>
        )}
        <div className="row">
          <button className="btn primary" disabled={busy}>
            {busy ? 'Reading…' : 'Check resume'}
          </button>
          <button
            className="text-btn"
            type="reset"
            disabled={busy}
            onClick={() => {
              setCv('')
              setJd('')
              setReport(null)
              setError('')
              setRole('')
              setBullet('')
              setOutcome('')
            }}
          >
            Clear
          </button>
        </div>
      </form>
      <aside className="sheet" aria-live="polite">
        {report ? (
          <>
            <h2>Checklist · {report.score}/100</h2>
            <small>Each of the six checks counts equally. Job keyword overlap is separate.</small>
            <progress value={report.score} max="100" />
            {report.checks.map(([title, pass, fix]) => (
              <div key={title}>
                <strong>
                  {pass ? '✓ ' : '○ '}
                  {title}
                </strong>
                {!pass && <small>{fix}</small>}
              </div>
            ))}
            <ATS text={cv} />
            <p>Recognised skills · {report.skills.join(', ') || 'None detected'}</p>
            {jd.trim() && (
              <p>
                {report.match === null
                  ? 'No job skills recognised in our dictionary.'
                  : 'Job keyword match · ' + report.match + '%'}
                {report.missing.length > 0 && (
                  <small>
                    Missing keywords · {report.missing.join(', ')}. Only add skills you can
                    demonstrate.
                  </small>
                )}
              </p>
            )}
            {report.missing.length > 0 && (
              <div>
                <h3>Build evidence for gaps</h3>
                <a href="/project-viva-practice">Practise explaining your own project →</a>
                <small>
                  Practice examples only. Add a claim after doing and verifying the work.
                </small>
                {report.missing.map((s) => (
                  <details key={s}>
                    <summary>{s} · example and interview prompt</summary>
                    <p>{skillPrompt(s)[0]}</p>
                    <b>{skillPrompt(s)[1]}</b>
                  </details>
                ))}
              </div>
            )}
            <button className="btn" onClick={() => downloadReview(report, lines)}>
              Download review (.txt)
            </button>
            <small>The download includes reviewed resume lines.</small>
            <button className="btn primary" onClick={() => onMock(cv, jd)}>
              Use in mock setup
            </button>
            <small>
              Starting a full mock saves the setup in this browser and sends it to your interview
              account or guest session.
            </small>
            <button className="text-btn" onClick={() => window.print()}>
              <Printer size={17} />
              Print or save PDF
            </button>
          </>
        ) : (
          <>
            <h2>What gets checked?</h2>
            <p>
              Contact details, education, projects, technical skills, personal contribution and
              evidence. Add a job description to see which skills overlap.
            </p>
          </>
        )}
        <small>
          Rule-based estimate using selectable text and a limited skill list. It cannot predict an
          employer’s ATS decision.
        </small>
      </aside>
      {report && (
        <section className="sheet wide">
          <h2>Strengthen your project bullets</h2>
          {lines.length ? (
            lines.map(({ line, advice }, i) => (
              <div className="hint" key={i}>
                <strong>{line}</strong>
                <p>{advice}</p>
                <button
                  className="text-btn"
                  onClick={() => {
                    setBullet(line)
                    setOutcome('')
                    document.getElementById('resume-action')?.focus()
                  }}
                >
                  Edit this bullet below
                </button>
              </div>
            ))
          ) : (
            <p>
              To review individual lines, put each project action on a new line starting with a
              bullet or dash.
            </p>
          )}
          <h2>Draft your application</h2>
          <p>Fill in a real example. These editable templates use your details.</p>
          <label>
            Target role
            <input value={role} onChange={(e) => setRole(e.target.value)} />
          </label>
          <label>
            Action (start with a verb)
            <input
              id="resume-action"
              placeholder="Built a stock check for library loans"
              value={bullet}
              onChange={(e) => setBullet(e.target.value)}
            />
          </label>
          <label>
            Outcome
            <input
              value={outcome}
              placeholder="Prevented duplicate reservations in testing"
              onChange={(e) => setOutcome(e.target.value)}
            />
          </label>
          {evidence && (
            <div key={evidence + roleName}>
              <label>
                Resume bullet
                <textarea defaultValue={'• ' + evidence} />
              </label>
              <label>
                Summary
                <textarea
                  defaultValue={
                    roleName +
                    ' candidate' +
                    (summary ? ' with experience in ' + summary : '') +
                    '. ' +
                    evidence +
                    '.'
                  }
                />
              </label>
              <label>
                Cover letter
                <textarea
                  rows={7}
                  defaultValue={
                    'Dear hiring team,\n\nI am applying for the ' +
                    roleName +
                    ' position. Here is an example of my work: ' +
                    evidence +
                    '. I would welcome the chance to discuss how this experience could support your team.\n\nBest,\n[Your name]'
                  }
                />
              </label>
            </div>
          )}
        </section>
      )}
    </div>
  )
}

export function Planner({ user }) {
  const [bonus, setBonus] = useState(0)
  useEffect(() => {
    if (user)
      request('/api/invites')
        .then((data) => setBonus(30 * data.finished))
        .catch(() => {})
  }, [user?.id])
  const [plan, setPlan] = useState(() => read('plan', null)),
    [error, setError] = useState('')
  const { readiness, xp, streak } = stats()
  function change(p) {
    if (!save('plan', p)) return setError('Allow browser storage to save your plan.')
    setPlan(p)
    setError('')
  }
  function submit(e) {
    e.preventDefault()
    const data = Object.fromEntries(new FormData(e.target))
    const start = dayKey()
    const days = Math.min(+data.days, data.date ? dayNumber(data.date) - dayNumber(start) : 90)
    const company = companies.find((c) => c.id === data.company)
    track('plan_created')
    change({ ...data, days, start, ids: company?.ids || [], done: {} })
  }
  const rows = plan ? schedule(plan, read('activity')) : []
  const company = companies.find((c) => c.id === plan?.company)
  return (
    <>
      <div className="progress-strip">
        <span>
          <b>{streak}</b> day streak
        </span>
        <span>
          <b>{xp + bonus}</b> XP
        </span>
        <span>
          <b>{readiness ?? '—'}</b> / 100 readiness
        </span>
        <span>{xp >= 100 ? 'Consistent learner' : xp >= 30 ? 'Getting stronger' : 'Starter'}</span>
      </div>
      <p className="fine">
        Readiness averages your last ten practice results. Earn 10 XP once per exercise each day.
        Activity and plans are stored in this browser.
      </p>
      {error && <p className="error">{error}</p>}
      {!plan ? (
        <form className="sheet" onSubmit={submit}>
          <div className="pair">
            <label>
              Target role
              <select name="role">
                {Object.keys(tracks).map((r) => (
                  <option key={r}>{r}</option>
                ))}
              </select>
            </label>
            <label>
              Company
              <select name="company">
                <option value="">Any company</option>
                {companies.map((c) => (
                  <option value={c.id} key={c.id}>
                    {c.name}
                  </option>
                ))}
              </select>
            </label>
          </div>
          <fieldset className="plan-choices">
            <legend>Plan length</legend>
            <div className="plan-options">
              {planOptions.map(({ days, mocks, tip }) => (
                <label key={days}>
                  <input
                    type="radio"
                    name="days"
                    value={days}
                    defaultChecked={days === 7}
                    required
                  />
                  <strong>{days} days</strong>
                  <span>{mockLabel(mocks)}</span>
                  <small>{tip}</small>
                </label>
              ))}
            </div>
          </fieldset>
          <div className="pair">
            <label>
              Minutes per day
              <input name="minutes" type="number" min="10" max="240" required defaultValue="30" />
            </label>
            <label>
              Interview date (optional)
              <input
                type="date"
                name="date"
                aria-describedby="plan-deadline"
                min={new Date((dayNumber(dayKey()) + 1) * 86400000).toISOString().slice(0, 10)}
              />
            </label>
          </div>
          <small id="plan-deadline">{deadlineHint}</small>
          <button className="btn primary">Create plan</button>
        </form>
      ) : (
        <>
          <div className="row between">
            <h2>
              {plan.role} · {company?.name || 'All companies'}
            </h2>
            <button
              className="text-btn"
              onClick={() => {
                if (confirm('Replace your plan and clear its checkmarks?')) change(null)
              }}
            >
              Replace plan
            </button>
          </div>
          <p>
            {Object.values(plan.done).filter(Boolean).length} of {rows.length} days done ·{' '}
            {plan.minutes} min/day {plan.date && ' · Interview ' + plan.date}
          </p>
          <small>Future drills prioritise recent weak skills. Tick a day to lock its topic.</small>
          <div className="sheet lines">
            {rows.map(({ date, question: q, done, mock, revisit }, i) => (
              <div key={i}>
                <button
                  className="text-btn"
                  aria-label={'Day ' + (i + 1) + ' complete'}
                  aria-pressed={!!done}
                  onClick={() =>
                    change({
                      ...plan,
                      done: { ...plan.done, [i]: done ? false : mock ? true : q.id },
                    })
                  }
                >
                  {done ? <CheckCircle /> : <Circle />}
                </button>
                <a
                  href={
                    mock
                      ? '/?track=' +
                        encodeURIComponent(plan.role) +
                        '&company=' +
                        (company?.id || '') +
                        '#practice'
                      : practice(q.id)
                  }
                >
                  <small>
                    {date === dayKey() ? 'Today' : date} · Day {i + 1}
                  </small>
                  <strong>{mock ? 'Full mock interview' : q.topic}</strong>
                  <small>
                    {mock
                      ? 'Save the last few minutes to review your report.'
                      : revisit
                        ? 'Retry from memory. Give a different example and check the follow-up.'
                        : 'Practise for ' +
                          Math.ceil(plan.minutes * 0.6) +
                          ' minutes, then review and retry.'}
                  </small>
                </a>
              </div>
            ))}
          </div>
        </>
      )}
      <a href="/six-month-placement-plan">
        Preparing for a full semester? Open the 26-week checklist →
      </a>
      <CalendarReminder plan />
    </>
  )
}

const quiz = [
  [
    'An item costs ₹800 after a 20% discount. What was its original price?',
    1000,
    'The discounted price is 80% of the original. Divide 800 by 0.8.',
  ],
  [
    'Six workers complete a task in 8 days. At the same rate, how many days would 4 workers need?',
    12,
    'The task requires 48 worker-days. Divide by four.',
  ],
  [
    'What comes next if the differences double? 3, 5, 9, 17, …',
    33,
    'The jumps are 2, 4, 8 and then 16.',
  ],
  [
    'A train travels 150 km in 2.5 hours. What is its average speed in km/h?',
    60,
    'Divide distance by time.',
  ],
  [
    'The mean of four numbers is 18. Three are 9, 15 and 20. Find the fourth.',
    28,
    'The total must be 72. Subtract 44.',
  ],
]
export function Aptitude() {
  const [result, setReport] = useState(null)
  return (
    <form
      className="sheet"
      onSubmit={(e) => {
        e.preventDefault()
        const data = new FormData(e.target)
        const scores = quiz.map(([, a], i) => +data.get(String(i)) === a)
        setReport(scores)
        record('aptitude', scores.filter(Boolean).length * 20, 'aptitude')
      }}
    >
      {quiz.map(([q, a, h], i) => (
        <label key={q}>
          {q}
          <input type="number" required name={String(i)} onChange={() => setReport(null)} />
          {result && (
            <small>
              {result[i] ? 'Correct' : 'Answer ' + a} · {h}
            </small>
          )}
        </label>
      ))}
      <button className="btn primary">Check results</button>
      {result && <h2>{result.filter(Boolean).length} / 5 correct</h2>}
    </form>
  )
}
