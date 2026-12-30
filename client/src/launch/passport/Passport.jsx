import { useState, useEffect, useRef } from 'react'
import { ArrowRight, Award, LockKeyhole, Clock3, Download, Share2, Copy, Eye } from 'lucide-react'
import { request } from '../../api.js'
import { record as setSprintScore } from '../logic.mjs'
import {
  skills,
  projects,
  practiceTest,
  checkPractice,
  browserStats,
  count,
  date,
  local,
  sprintSkills,
  qrFor,
  saveCard,
} from './practice'
import './passport.css'

const localKey = 'ip:passport-practice:v1'
function savedPractice() {
  const v = local(localKey)
  if (!Number.isSafeInteger(v?.at) || !Array.isArray(v.review) || v.review.length !== 10)
    return null
  if (!Object.keys(skills).every((k) => [0, 1, 2].includes(v.scores?.[k]))) return null
  if (
    !v.review.every(
      (r) =>
        typeof r?.prompt === 'string' && typeof r.why === 'string' && typeof r.right === 'string',
    )
  )
    return null
  return {
    scores: Object.fromEntries(Object.keys(skills).map((k) => [k, v.scores[k]])),
    review: v.review,
    at: v.at,
  }
}
const endpoint = '/api/passport'
const publicLink = (alias) => location.origin + '/u/' + alias
const nextTest = (
  <a className="la-btn" href="/skill-assessment">
    Take the assessment <ArrowRight size={17} />
  </a>
)

function Timed({ attempt, finish, busy, drift }) {
  const { id, until, questions } = attempt
  const key = 'passport:answers:' + id
  const [answers, set] = useState(() => {
    try {
      if (id !== 'guest') {
        const saved = JSON.parse(sessionStorage.getItem(key))
        if (
          Array.isArray(saved) &&
          saved.length === 10 &&
          saved.every((x) => [-1, 0, 1, 2].includes(x))
        )
          return saved
      }
    } catch {}
    return Array(10).fill(-1)
  })
  const [i, go] = useState(0)
  const [remaining, time] = useState(() => until - Date.now() - drift)
  const sent = useRef(false)
  const q = questions[i]
  const answered = answers.filter((n) => n >= 0).length
  const seconds = Math.max(0, Math.ceil(remaining / 1000))
  useEffect(() => {
    const tick = () => time(until - Date.now() - drift)
    const timer = setInterval(tick, 400)
    document.addEventListener('visibilitychange', tick)
    return () => {
      clearInterval(timer)
      document.removeEventListener('visibilitychange', tick)
    }
  }, [until, drift])
  useEffect(() => {
    if (remaining <= (id === 'guest' ? 0 : 2500) && !sent.current && !busy) {
      sent.current = true
      finish(answers)
    }
  }, [remaining, answers, busy, finish, id])
  function pick(value) {
    const next = answers.slice()
    next[i] = value
    set(next)
    if (id !== 'guest')
      try {
        sessionStorage.setItem(key, JSON.stringify(next))
      } catch {}
  }
  return (
    <section className="la-card pp-round">
      <div className="pp-top">
        <strong>
          Question {i + 1} of 10 · {skills[q.area][0]}
        </strong>
        <span className={seconds < 60 ? 'pp-warning' : ''} role="timer">
          <Clock3 size={17} />
          {Math.floor(seconds / 60)}:{String(seconds % 60).padStart(2, '0')}
        </span>
      </div>
      <fieldset disabled={busy || seconds <= 0}>
        <legend>{q.prompt}</legend>
        {q.options.map((answer, n) => (
          <label className="pp-choice" key={n} data-picked={answers[i] === n}>
            <input
              type="radio"
              name={'q' + i}
              checked={answers[i] === n}
              onChange={() => pick(n)}
            />
            <span>{answer}</span>
          </label>
        ))}
      </fieldset>
      <div className="pp-top">
        <button className="la-btn secondary" disabled={i === 0 || busy} onClick={() => go(i - 1)}>
          Previous
        </button>
        <small>{answered}/10 answered</small>
        {i < 9 ? (
          <button className="la-btn" disabled={busy} onClick={() => go(i + 1)}>
            {answers[i] < 0 ? 'Skip' : 'Next'} <ArrowRight size={16} />
          </button>
        ) : (
          <button className="la-btn" disabled={busy} onClick={() => finish(answers)}>
            {busy ? 'Scoring…' : 'Submit ' + answered + '/10'}
          </button>
        )}
      </div>
      <nav aria-label="Assessment questions">
        {answers.map((a, n) => (
          <button
            key={n}
            aria-label={'Question ' + (n + 1) + (a >= 0 ? ', answered' : ', unanswered')}
            aria-current={i === n ? 'step' : undefined}
            data-done={a >= 0}
            onClick={() => go(n)}
          >
            {n + 1}
          </button>
        ))}
      </nav>
      <small>
        Empty answers count as missed.{' '}
        {id === 'guest'
          ? 'Time runs out after ten minutes. Leaving this page resets the round.'
          : 'Auto-submit starts just before the timer ends. Keep this tab open and connected.'}
      </small>
      {seconds <= 0 && !busy && (
        <p>
          Time is up. <a href="/skill-assessment">Reload your assessment</a>
        </p>
      )}
    </section>
  )
}

function Scorecard({ data, guest, url }) {
  const [notice, say] = useState('')
  const [qr, setQr] = useState('')
  useEffect(() => {
    let active = true
    setQr('')
    if (url)
      qrFor(url)
        .then((image) => {
          if (active) setQr(image)
        })
        .catch(() => {
          if (active) say('QR unavailable. Use the link below.')
        })
    return () => {
      active = false
    }
  }, [url])
  async function download() {
    try {
      await saveCard(data, url, guest)
      say('Your PNG is ready.')
    } catch {
      say('Could not create the image. Try again in another browser.')
    }
  }
  return (
    <div className="la-card pp-score">
      <div className="pp-top">
        <div>
          <span className="pp-kicker">
            <Award size={17} />
            {guest ? 'Practice on this device' : 'Server-scored practice'}
          </span>
          <h2>
            {count(data.scores) * 10}%{' '}
            <small>
              {count(data.scores)} / 10 · {date(data.at)}
            </small>
          </h2>
        </div>
        {qr && <img src={qr} alt="QR code for this published passport" width={102} height={102} />}
      </div>
      {Object.entries(skills).map(([id, [name]]) => (
        <div key={id} className="pp-bar">
          <span>{name}</span>
          <progress aria-label={name} value={data.scores[id]} max="2" />
          <strong>{data.scores[id]} / 2</strong>
        </div>
      ))}
      <small>
        Two questions per skill. A practice snapshot, not identity verification, accreditation or a
        prediction of job selection.
      </small>
      {data.practice && (
        <>
          <h3>Self-reported practice</h3>
          <Stats data={data.practice} />
        </>
      )}
      {data.projects?.length > 0 && (
        <>
          <h3>Project highlights · self-reported</h3>
          <p>{data.projects.map((id) => projects[id]).join(' · ')}</p>
        </>
      )}
      <div className="la-row">
        <button className="la-btn secondary" onClick={download}>
          <Download size={16} /> Download score card
        </button>
        {url && (
          <button
            className="la-btn secondary"
            onClick={async () => {
              try {
                await navigator.clipboard.writeText(url)
                say('Link copied.')
              } catch {
                say('Select the link below to copy it.')
              }
            }}
          >
            <Copy size={16} />
            Copy link
          </button>
        )}
        {url && navigator.share && (
          <button
            className="la-btn secondary"
            onClick={async () => {
              try {
                await navigator.share({ title: 'Placement Passport', url })
              } catch (e) {
                if (e.name !== 'AbortError') say('Use the link below.')
              }
            }}
          >
            <Share2 size={16} />
            Share
          </button>
        )}
      </div>
      {url && (
        <>
          <input
            type="text"
            readOnly
            aria-label="Public passport link"
            onFocus={(e) => e.target.select()}
            value={url}
          />
          <small>
            Published {date(data.published)} · Anyone with this link can view these details.
          </small>
        </>
      )}
      <div role="status">{notice}</div>
    </div>
  )
}

function Stats({ data }) {
  return (
    <div className="pp-stats">
      {[
        [data.solved, 'Solved'],
        [data.interviews, 'Interview attempts'],
        [data.streak, 'Day streak'],
        [data.certificates, 'Completed tracks'],
      ].map(([n, name]) => (
        <div key={name}>
          <b>{n}</b>
          <small>{name}</small>
        </div>
      ))}
    </div>
  )
}

function SkillMap({ result }) {
  const [sprint, refresh] = useState(sprintSkills)
  const [state, setState] = useState('')
  function useScores() {
    try {
      const committed = Object.entries(result.scores).every(([skill, score]) =>
        setSprintScore('assessment-' + skill, { skill, score, total: 2 }),
      )
      setState(committed ? 'saved' : 'failed')
      refresh(sprintSkills())
    } catch {
      setState('failed')
    }
  }
  const order = Object.keys(skills).sort(
    (a, b) => (result?.scores[a] ?? 2) - (result?.scores[b] ?? 2),
  )
  return (
    <div className="la-card">
      <h2>Skill map</h2>
      <p>
        {result
          ? 'The lowest scores come first. Choose one area to revisit.'
          : 'Pick a topic to practise or take the assessment to prioritise your next lesson.'}
      </p>
      {result && (
        <div className="pp-plan">
          <small>
            Replace the five skill scores in this browser’s study plan. Anyone using this device can
            see the saved scores.
          </small>
          {state === 'saved' ? (
            <a className="la-btn" href="/prep-coach">
              Open my updated plan <ArrowRight size={16} />
            </a>
          ) : (
            <button className="la-btn secondary" onClick={useScores}>
              Use scores in my study plan
            </button>
          )}
          {state === 'failed' && <p role="status">Could not save your plan on this device.</p>}
        </div>
      )}
      {order.map((id) => {
        const [name, path, hint] = skills[id]
        const entry = sprint.find((v) => v[0] === id)
        return (
          <a key={id} className="pp-route" href={path}>
            <span>
              <strong>{name}</strong>
              {result && ' · ' + result.scores[id] + '/2'}
              {entry && ' · Sprint ' + entry[1] + '/' + entry[2]}
              <small>{hint}</small>
            </span>
            <ArrowRight size={18} />
          </a>
        )
      })}
    </div>
  )
}

function Publishing({ profile, stats, send, busy }) {
  const [publishStats, include] = useState(false)
  const [chosen, select] = useState([])
  const [approved, consent] = useState(false)
  const { alias, snapshot, result, temporary } = profile
  async function publish() {
    consent(false)
    await send('publish', {
      consent: approved,
      previous: alias,
      result: result.id,
      projects: chosen,
      practice: publishStats ? stats : null,
    })
  }
  return (
    <>
      {snapshot && (
        <div>
          <h2>Published snapshot</h2>
          <p>
            New attempts stay private until you choose to replace this link. Revoking the link
            cannot remove copies saved elsewhere.
          </p>
          <button
            className="la-btn secondary"
            disabled={busy}
            onClick={() => send('revoke', { previous: alias })}
          >
            <LockKeyhole size={16} />
            Revoke public link
          </button>
          <Scorecard key={alias} data={snapshot} url={publicLink(alias)} />
        </div>
      )}
      {result && (
        <section className="la-card">
          <h2>{alias ? 'Replace public link' : 'Share a passport'}</h2>
          <p>
            A random address keeps your name and email out of your profile. Shared profiles show the
            score, skill breakdown and date. Your notes, answers and resume stay private.
          </p>
          <fieldset disabled={busy}>
            <legend>Optional project highlights · choose up to three you completed</legend>
            <div className="pp-options">
              {Object.entries(projects).map(([id, name]) => (
                <label key={id}>
                  <input
                    type="checkbox"
                    checked={chosen.includes(id)}
                    disabled={chosen.length >= 3 && !chosen.includes(id)}
                    onChange={(e) => {
                      select(e.target.checked ? [...chosen, id] : chosen.filter((x) => x !== id))
                      consent(false)
                    }}
                  />
                  {name}
                </label>
              ))}
            </div>
            <label>
              <input
                type="checkbox"
                checked={publishStats}
                onChange={(e) => {
                  include(e.target.checked)
                  consent(false)
                }}
              />
              Include my self-reported practice counts shown above
            </label>
            <p>
              <Eye size={16} /> Anyone with this link can see {count(result.scores) * 10}% from{' '}
              {date(result.at)}, all five skill scores
              {publishStats ? ', my four browser counts' : ''}
              {chosen.length ? ', ' + chosen.map((id) => projects[id]).join(', ') : ''}.
            </p>
            <label>
              <input
                type="checkbox"
                checked={approved}
                onChange={(e) => consent(e.target.checked)}
              />
              These are my results. I want to publish these details
              {alias ? ' and disable my old link' : ''}.
            </label>
          </fieldset>
          {temporary && <p>Preview profiles disappear when this test server restarts.</p>}
          <button className="la-btn" disabled={busy || !approved} onClick={publish}>
            {alias ? 'Publish replacement' : 'Publish snapshot'}
          </button>
        </section>
      )}
    </>
  )
}

function Review({ result }) {
  return (
    <section className="la-card">
      <h2>Review your attempt</h2>
      {result.review.map(({ prompt, right, ok, why }, i) => (
        <details key={i}>
          <summary>
            {ok ? '✓ Correct' : 'Review'} · {prompt}
          </summary>
          <strong>{right}</strong>
          <p>{why}</p>
        </details>
      ))}
    </section>
  )
}
function PublicPassport() {
  const alias = location.pathname.split('/')[2]
  const [profile, show] = useState()
  useEffect(() => {
    const abort = new AbortController()
    const load = () => {
      if (/^[0-9a-f]{24}$/.test(alias)) {
        request(endpoint + '/public/' + alias, { signal: abort.signal })
          .then((result) => {
            if (!abort.signal.aborted) show(result)
          })
          .catch(() => {
            if (!abort.signal.aborted) show(null)
          })
      } else show(null)
    }
    load()
    const restore = (e) => {
      if (e.persisted) {
        show(undefined)
        load()
      }
    }
    window.addEventListener('pageshow', restore)
    return () => {
      abort.abort()
      window.removeEventListener('pageshow', restore)
    }
  }, [alias])
  return (
    <div className="pp-wrap">
      {profile === undefined ? (
        <p role="status">Opening profile…</p>
      ) : profile ? (
        <Scorecard data={profile} url={publicLink(alias)} />
      ) : (
        <p role="status">
          This link is private or unavailable. Check the address or ask the owner for a current
          link.
        </p>
      )}
      {nextTest}
    </div>
  )
}

function Dashboard({ testing }) {
  const [profile, setProfile] = useState(null)
  const [check, setCheck] = useState('pending')
  const [last, record] = useState(savedPractice)
  const [stats] = useState(browserStats)
  const [busy, working] = useState(false)
  const [notice, say] = useState('')
  const [drift, adjust] = useState(0)
  const message = useRef(null)
  const round = profile?.active
  const practising = round?.id === 'guest'
  const result = profile?.signedIn ? profile.result : last
  function update(data) {
    adjust(data.now ? data.now - Date.now() : 0)
    setProfile(data)
  }
  useEffect(() => {
    // Login and logout can happen in another tab. Keep guest practice local
    // and mask account details until the current session has been checked.
    if (practising) return
    const visibility = () => setCheck(document.hidden ? 'hidden' : 'pending')
    const restore = (e) => {
      if (e.persisted) visibility()
    }
    document.addEventListener('visibilitychange', visibility)
    window.addEventListener('pageshow', restore)
    return () => {
      document.removeEventListener('visibilitychange', visibility)
      window.removeEventListener('pageshow', restore)
    }
  }, [practising])
  useEffect(() => {
    // A write may still be in flight when the user returns to the tab.
    if (check !== 'pending' || busy || practising) return
    const abort = new AbortController()
    request(endpoint, { signal: abort.signal })
      .then((data) => {
        if (abort.signal.aborted) return
        update(data)
        setCheck(null)
        say('')
      })
      .catch(() => {
        if (abort.signal.aborted) return
        setProfile({ signedIn: false })
        setCheck(null)
        say('Account unavailable. Guest practice still works on this device.')
      })
    return () => abort.abort()
  }, [check, busy, practising])

  async function send(action, payload = {}) {
    if (busy) return
    working(true)
    say('')
    try {
      const data = await request(endpoint + '/' + action, {
        method: 'POST',
        body: JSON.stringify({ guard: profile.guard, ...payload }),
      })
      update(data)
      if (action === 'submit')
        try {
          sessionStorage.removeItem('passport:answers:' + payload.attempt)
        } catch {}
      if (action === 'publish') say('Snapshot published. The public link and QR code are below.')
      if (action === 'revoke') say('Link disabled. Your latest result is private.')
    } catch (err) {
      say(err.message || 'Could not save this change. Try again.')
    } finally {
      working(false)
    }
  }
  useEffect(() => {
    if (notice) message.current?.focus()
  }, [notice])
  function begin() {
    if (profile.signedIn) return send('start')
    update({ signedIn: false, active: practiceTest() })
  }
  function finish(answers) {
    if (profile.signedIn) return send('submit', { attempt: round.id, answers })
    const data = checkPractice(answers)
    record(data)
    update({ signedIn: false })
    try {
      localStorage.setItem(localKey, JSON.stringify(data))
    } catch {
      say('This browser could not save your practice. Download the score card before leaving.')
    }
  }
  if (!profile || (check && !round)) return <p className="la-wait" role="status">Checking your practice record…</p>
  const guest = !profile.signedIn
  return (
    <div className="pp-wrap" style={check ? { display: 'none' } : undefined}>
      {notice && (
        <div className="pp-alert" tabIndex={-1} ref={message} role="status">
          {notice}
        </div>
      )}
      {testing && round ? (
        <Timed key={round.id} attempt={round} finish={finish} drift={drift} busy={busy} />
      ) : (
        <>
          {testing ? (
            <div className="la-card">
              <span className="pp-kicker">
                <Clock3 size={16} />
                10 minutes · 10 questions
              </span>
              <h2>{result ? 'Try another round' : 'Check your starting point'}</h2>
              <p>
                Two questions each on JavaScript, Python, SQL, aptitude and communication. Every
                correct answer adds ten points.
              </p>
              <p>
                {guest
                  ? 'Guest mode stores your latest practice on this browser. For a separate server-scored assessment, sign in and reload this page before starting.'
                  : 'The server times and scores your round. Your next submission replaces the latest private result. Published snapshots stay unchanged.'}
              </p>
              <div className="la-row">
                <button className="la-btn" disabled={busy} onClick={begin}>
                  {busy ? 'Starting…' : guest ? 'Start guest practice' : 'Start timed assessment'}{' '}
                  <ArrowRight size={16} />
                </button>
                {guest ? (
                  <a href="/campus" rel="noopener noreferrer" target="_blank">
                    Sign in ↗
                  </a>
                ) : null}
                <a href="/placement-passport">My passport</a>
              </div>
            </div>
          ) : (
            <div className="la-card">
              <span className="pp-kicker">
                {profile.alias ? <Eye size={16} /> : <LockKeyhole size={16} />}
                {profile.alias ? 'One snapshot published' : 'Private by default'}
              </span>
              <h2>{result ? 'Your latest attempt' : 'Build your first passport'}</h2>
              <p>
                {guest
                  ? 'Your practice stays on this browser. To create an optional public link with a QR code, sign in, reload and take the timed assessment.'
                  : 'Your latest score and practice totals stay private unless you publish them below.'}
              </p>
              <div className="la-row">
                {round ? (
                  <a className="la-btn" href="/skill-assessment">
                    Resume timed assessment
                  </a>
                ) : (
                  nextTest
                )}
                {guest && (
                  <a href="/campus" rel="noopener noreferrer" target="_blank">
                    Sign in ↗
                  </a>
                )}
              </div>
            </div>
          )}
          <div className="pp-grid">
            <div>
              {result && <Scorecard data={result} guest={guest} />}
              <section className="la-card">
                <h2>Practice on this device</h2>
                <p>
                  Self-reported activity from your courses. Check these totals carefully if you
                  share this browser.
                </p>
                <Stats data={stats} />
                <a href="/learn#/progress">View calendar and certificates →</a>
              </section>
            </div>
            <SkillMap key={result?.at || 'empty'} result={result} />
          </div>
          {testing && result && <Review result={result} />}
          {!testing && profile.signedIn && (
            <Publishing
              key={(profile.alias || 'private') + profile.result?.id}
              profile={profile}
              stats={stats}
              send={send}
              busy={busy}
            />
          )}
        </>
      )}
    </div>
  )
}

export default function Passport({ slug }) {
  return slug === 'public-passport' ? (
    <PublicPassport />
  ) : (
    <Dashboard testing={slug === 'skill-assessment'} />
  )
}
