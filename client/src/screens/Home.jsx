import { homeGuide } from '../learn/homeGuide'
import { useEffect, useLayoutEffect, useState } from 'react'
import { createInterview, getInterview, getProgress, listInterviews } from '../api'
import { LEVELS, ROUNDS, SKILL_LABELS } from '../meta'
import { startingPoints } from '../search'
import { HarbourIntro, HarbourExercises } from './Harbour'
import {Welcome} from '../prep/Nav'
import {ROLES as roleOptions} from '../../../server/roles.js'
import {companies,tracks} from '../prep/options'
import { guestTrend, loadOpenInterview, loadSetup, rememberOpenInterview, saveSetup } from '../setupStore'

const STEPS = [
  {
    n: '01',
    title: 'Set the role',
    body: 'Pick Frontend, Backend, Cloud, QA, or another role. Select a difficulty level and a practice round.',
  },
  {
    n: '02',
    title: 'Add your work',
    body: 'Skills and a CV or project note pull the questions toward tools and products you have actually used.',
  },
  {
    n: '03',
    title: 'Answer live',
    body: 'Speak in Chrome or type. You can fix the transcript before you submit. Questions can repeat so you can practise a better answer.',
  },
  {
    n: '04',
    title: 'Read the score',
    body: 'Every answer is marked out of 10. The report shows what matched, what was missing, and what to say next time.',
  },
]

const SHAPES = [
  {
    title: 'Role',
    body: 'The job title sets the spine of the interview. A Cloud Engineer is not asked the same mix as a QA Engineer.',
  },
  {
    title: 'Skills',
    body: 'Choosing a role fills a starting set. Turn extra skills on when you want them in the round.',
  },
  {
    title: 'Experience',
    body: 'Fresher through 8+ years. Choose a level that fits your current confidence with the role.',
  },
  {
    title: 'Goal',
    body: 'Get hired, switch roles, a promotion, campus placement, or daily practice. Choose a goal to focus your practice.',
  },
  {
    title: 'CV and projects',
    body: 'Paste a project, such as a checkout or a payments API. Later questions can use that domain instead of a generic example.',
  },
  {
    title: 'Level',
    body: 'Level changes the starting questions and their difficulty. Pick this on the way in. It does not have to match your years.',
  },
]

const ROLES = [
  ['Frontend Developer', 'HTML, CSS, JavaScript, and React. Layout, state, forms, and what the user actually sees.'],
  ['Backend Developer', 'JavaScript, Node, Express, and SQL. APIs, data, errors, and how a request is handled.'],
  ['Cloud Engineer', 'Cloud, Git, and system design. Environments, delivery, and how a service stays up.'],
  ['QA Engineer', 'Testing, SQL, and Git. Cases, regressions, and how you would prove a bug.'],
  ['Full Stack Developer', 'The browser and the API in one round. State on the client, data on the server.'],
  ['Java Developer', 'Java, OOP, SQL, and DSA. Types, objects, queries, and how you reason about code.'],
  ['Python Developer', 'Python, SQL, and OOP. Scripts, data, and the shape of a small service.'],
  ['Other', 'Type your own title. The skills you leave on still decide the topics.'],
]

const READ = [
  {
    title: 'Name the idea, then show it',
    body: 'A useful answer says the concept in one line, then a concrete case from a project. A definition alone is usually too thin.',
  },
  {
    title: 'Say the tradeoff',
    body: 'Intermediate and advanced questions want the cost of your choice. Faster, safer, simpler, or easier to change. Pick one and say why.',
  },
  {
    title: 'If you are stuck, say the first check',
    body: '“I would look at the network tab, then the handler, then the row in the database” scores better than a silent guess.',
  },
  {
    title: 'Do not memorize a bank',
    body: 'Retry a difficult prompt and explain your approach in your own words. After the score, use the study links on the topics you missed.',
  },
]

function when(iso) {
  try {
    return new Intl.DateTimeFormat('en-IN', {
      day: 'numeric',
      month: 'short',
      hour: '2-digit',
      minute: '2-digit',
    }).format(new Date(iso))
  } catch {
    return iso
  }
}

export default function Home({ booting, user, onStart, onEditProfile, onOpen, onContinue, onPractice, onSignUp, onLogin }) {
  const params = new URLSearchParams(location.search)
  const target = params.get('company')
  const pack = companies.find(c=>c.id===target)
  const track = params.get('track')
  const skills = Object.hasOwn(tracks, track) ? tracks[track] : null
  const focus = params.get('skill')
  const ready = Boolean(user?.profileReady)
  const saved = loadSetup()
  const meta = {roles:roleOptions}
  const [items, setItems] = useState([])
  const [error, setError] = useState('')
  const [level, setLevel] = useState(saved?.level || 'intermediate')
  const [round, setRound] = useState(ROUNDS.find(r=>r.id===params.get('round'))?.id || (skills?'technical':null) || saved?.round || user?.roundId || 'technical')
  const [company, setCompany] = useState(pack?.name || target?.slice(0,60) || saved?.company || user?.company || '')
  const [trend, setTrend] = useState(ready ? { overall: [], skills: [] } : guestTrend())
  const [draft, setDraft] = useState(() => ({
    candidateName: saved?.candidateName || '',
    roleId: skills?'other':saved?.roleId || 'frontend',
    role: saved?.role || 'Frontend Developer',
    customRole: skills?track+' Developer':saved?.customRole || '',
    experienceId: saved?.experienceId || '1',
    goal: saved?.goal || 'job',
    jobDescription: saved?.jobDescription || user?.jobDescription || '',
    skills: skills || saved?.skills || ['htmlcss', 'javascript', 'react'],
    cvText: saved?.cvText || '',
  }))
  const [busy, setBusy] = useState(false)
  const [openMock, setOpenMock] = useState(null)


  useEffect(() => {
    if (!ready) {
      setTrend(guestTrend())
      return
    }
    getProgress().then(setTrend).catch(() => {})
  }, [ready, user?.id])

  useEffect(() => {
    if (!ready) return
    listInterviews()
      .then((data) => setItems(data.interviews))
      .catch((err) => setError(err.message))
  }, [ready, user?.id])

  useEffect(() => {
    const id = loadOpenInterview()
    if (!id) return
    getInterview(id)
      .then((data) => {
        if (data.status === 'completed') {
          rememberOpenInterview('')
          setOpenMock(null)
        } else {
          setOpenMock(data)
        }
      })
      .catch(() => {
        rememberOpenInterview('')
        setOpenMock(null)
      })
  }, [user?.id])

  useLayoutEffect(() => {
    if (location.hash === '#practice') document.getElementById('practice')?.scrollIntoView()
  }, [])
  const focusSkills=round==='technical' && Object.hasOwn(SKILL_LABELS,focus) && !['screen','behavioral'].includes(focus)?[focus]:undefined
  async function start() {
    setBusy(true)
    setError('')
    try {
      const interview = await createInterview({
        level,
        round,
        company: company.trim(),
        focusSkills: focusSkills || (round==="technical"?skills:undefined),
        jobDescription: user.jobDescription || '',
      })
      onStart(interview)
    } catch (err) {
      setError(err.message)
    } finally {
      setBusy(false)
    }
  }

  function chooseRole(roleId) {
    const role = meta.roles.find((item) => item.id === roleId)
    setDraft((current) => ({
      ...current,
      roleId,
      role: role?.label || current.role,
      skills: role?.skills?.length ? role.skills : current.skills,
    }))
  }

  async function startGuest() {
    const role = meta.roles.find((item) => item.id === draft.roleId)
    const roleLabel = draft.roleId === 'other'
      ? draft.customRole.trim()
      : role?.label || draft.role
    const payload = {
      candidateName: draft.candidateName.trim(),
      role: roleLabel,
      roleId: draft.roleId,
      customRole: draft.customRole.trim(),
      experienceId: draft.experienceId,
      goal: draft.goal,
      level,
      round,
      company: company.trim(),
      focusSkills,
      jobDescription: draft.jobDescription,
      skills: draft.skills,
      cvText: draft.cvText,
    }
    if (payload.candidateName.length < 2) {
      setError('Enter your name to start.')
      return
    }
    if (!roleLabel) {
      setError('Choose a role.')
      return
    }
    setBusy(true)
    setError('')
    try {
      saveSetup(payload)
      onStart(await createInterview(payload))
    } catch (err) {
      setError(err.message)
    } finally {
      setBusy(false)
    }
  }

  const unfinished = ready
    ? items.find((item) => item.status && item.status !== 'completed')
    : openMock
  const answered = openMock && unfinished && openMock.id === unfinished.id
    ? openMock.questions.filter((item) => item.answer).length
    : null

  return (
    <main className="wrap home">
      {unfinished && (
        <section className="continue-card">
          <div>
            <p className="eyebrow">Still open</p>
            <h2>Continue this mock</h2>
            <p>
              {unfinished.role} · {unfinished.level}
              {unfinished.company ? ` · ${unfinished.company}` : ''}
              {Number.isInteger(answered) ? ` · ${answered} answered` : ''}
            </p>
          </div>
          <button className="btn primary" type="button" onClick={() => onContinue(unfinished.id)}>
            Continue
          </button>
        </section>
      )}
      <HarbourIntro/>
      <Welcome/>
      <section className="start-card" id="practice">
        <p className="eyebrow">Full mock {focusSkills?'· '+SKILL_LABELS[focus]:skills?'· '+track:''}</p>
        <h2>{ready ? `${user.name}, pick a level and start.` : 'Pick a role and start a mock.'}</h2>
        <p className="lede">
          {ready
            ? `${user.role} · ${user.experience} · ${user.goal}${user.company ? ` · ${user.company}` : ''} · ${user.skills.map((skill) => SKILL_LABELS[skill] || skill).join(', ')}`
            : 'Pick the round, and add a company if you are practicing for one. The last setup stays in this tab.'}
        </p>
        {!ready && (
          <div className="start-fields">
            <label>
              Name
              <input
                value={draft.candidateName}
                onChange={(event) => setDraft({ ...draft, candidateName: event.target.value })}
                placeholder="Your name"
              />
            </label>
            <label>
              Role
              <select value={draft.roleId} onChange={(event) => chooseRole(event.target.value)}>
                {meta.roles.map((role) => (
                  <option key={role.id} value={role.id}>{role.label}</option>
                ))}
                <option value="other">Other</option>
              </select>
            </label>
            {draft.roleId === 'other' && (
              <label>
                Role title
                <input
                  value={draft.customRole}
                  onChange={(event) => setDraft({ ...draft, customRole: event.target.value })}
                  placeholder="For example, Android Developer"
                />
              </label>
            )}
          </div>
        )}
        <label>
          Company
          <input
            value={company}
            onChange={(event) => setCompany(event.target.value)}
            placeholder="Optional. For example, Razorpay"
          />
        </label>
        <div className="level-grid round-grid">
          {ROUNDS.map((item) => (
            <button
              key={item.id}
              type="button"
              className={round === item.id ? 'choice on' : 'choice'}
              onClick={() => setRound(item.id)}
            >
              <strong>{item.label}</strong>
              <span>{item.hint}</span>
            </button>
          ))}
        </div>
        <div className="level-grid">
          {LEVELS.map((item) => (
            <button
              key={item.id}
              type="button"
              className={level === item.id ? 'choice on' : 'choice'}
              onClick={() => setLevel(item.id)}
            >
              <strong>{item.label}</strong>
              <span>{item.hint}</span>
            </button>
          ))}
        </div>
        <div className="actions">
          <button className="btn primary" type="button" onClick={ready ? start : startGuest} disabled={busy || booting}>
            {busy ? 'Building questions…' : 'Start a mock'}
          </button>
          {ready ? (
            <button className="text-btn" type="button" onClick={onEditProfile}>Edit profile</button>
          ) : (
            <>
              <button className="text-btn" type="button" onClick={onPractice}>Change details</button>
              {user && (
                <button className="text-btn" type="button" onClick={onEditProfile}>Set up profile</button>
              )}
            </>
          )}
        </div>
        {!ready && (
          <p className="fine">
            {saved
              ? 'Experience, goal, skills, and CV are filled from your last mock. Change details to edit them.'
              : 'This uses 1 year and Get hired until you add experience, a goal, and a CV under Change details.'}
          </p>
        )}
        {error && <p className="error">{error}</p>}
      </section>


      {!!trend.overall?.length && (
        <section className="panel">
          <div className="panel-head">
            <h2>Score trend</h2>
            <span>Last {trend.overall.length}</span>
          </div>
          <div className="trend" aria-label="Overall scores">
            {trend.overall.map((item) => (
              <div key={item.id}>
                <i style={{ height: `${Math.max(8, item.score)}%` }} />
                <b>{item.score}</b>
              </div>
            ))}
          </div>
          <ul className="skill-trend">
            {trend.skills.map((item) => (
              <li key={item.skill}>
                <strong>{SKILL_LABELS[item.skill] || item.skill}</strong>
                <span>{item.scores.join(' → ')}</span>
              </li>
            ))}
          </ul>
        </section>
      )}

      {ready && (
        <section className="panel">
          <div className="panel-head">
            <h2>Past mocks</h2>
            <span>{items.length ? `${items.length} saved` : 'None yet'}</span>
          </div>
          {!items.length && !error && (
            <p className="muted">Your scores stay on this account after the first interview.</p>
          )}
          <ul className="history">
            {items.map((item) => (
              <li key={item.id}>
                <button type="button" onClick={() => (item.status === 'completed' ? onOpen(item.id) : onContinue(item.id))}>
                  <strong>{item.candidateName}</strong>
                  <span>
                    {item.role} · {item.level}
                    {item.status === 'completed' ? '' : ' · in progress'}
                  </span>
                  <em>{when(item.createdAt)}</em>
                  <b>{item.overallScore == null ? '—' : `${Math.round(item.overallScore)}`}</b>
                </button>
              </li>
            ))}
          </ul>
        </section>
      )}

      {!user && (
        <aside className="suggest">
          <strong>Sign up when you want the next mock to remember you on any browser.</strong>
          <p>
            This tab keeps the last setup. An account also keeps the scores.
          </p>
          <div className="actions">
            <button className="btn primary" type="button" onClick={onSignUp}>Sign up</button>
            <button className="text-btn" type="button" onClick={onLogin}>Log in</button>
          </div>
        </aside>
      )}

      <section className="home-section study-paths" aria-labelledby="study-paths">
        <p className="eyebrow">Interview preparation</p>
        <h2 id="study-paths">What would you like to practise?</h2>
        <div>
          {startingPoints.map(([url, title, description]) => (
            <a href={url} key={url}>
              <strong>{title} <span aria-hidden="true">↗</span></strong>
              <span>{description}</span>
            </a>
          ))}
        </div>
      </section>

      <HarbourExercises/>
      <details className="how-block" id="how">
        <summary>How it works</summary>
        <div className="how-body">
      <section className="home-section">
        <p className="eyebrow">How a mock works</p>
        <h2>Four steps, then a score.</h2>
        <div className="steps">
          {STEPS.map((step) => (
            <article className="step" key={step.n}>
              <b>{step.n}</b>
              <h3>{step.title}</h3>
              <p>{step.body}</p>
            </article>
          ))}
        </div>
      </section>

      <section className="home-section" id="read">
        <p className="eyebrow">Read this before you start</p>
        <h2>What a stronger answer sounds like.</h2>
        <p className="lede">
          You do not need a speech. You need the point, an example, and one reason. Here is the shape to practice.
        </p>
        <div className="card-grid">
          {READ.map((item) => (
            <article className="info-card" key={item.title}>
              <h3>{item.title}</h3>
              <p>{item.body}</p>
            </article>
          ))}
        </div>
        <article className="sample">
          <p className="eyebrow">A sample, not a script</p>
          <h3>How do you stop a checkout button from charging twice?</h3>
          <p>
            Disable the button while the request is in flight, ignore a second click, and show a loading state.
            If the call times out, let the user retry only after you know the first charge did not succeed.
            That is the idea, the case, and the risk.
          </p>
        </article>
      </section>

      <section className="home-section" id="shapes">
        <p className="eyebrow">What we use</p>
        <h2>The interview is built from your context.</h2>
        <div className="card-grid">
          {SHAPES.map((item) => (
            <article className="info-card" key={item.title}>
              <h3>{item.title}</h3>
              <p>{item.body}</p>
            </article>
          ))}
        </div>
      </section>

      <section className="home-section" id="roles">
        <p className="eyebrow">Roles</p>
        <h2>Pick the job you are practicing for.</h2>
        <div className="role-grid">
          {ROLES.map(([title, body]) => (
            <article className="info-card" key={title}>
              <h3>{title}</h3>
              <p>{body}</p>
            </article>
          ))}
        </div>
      </section>

      <section className="home-section" id="score">
        <p className="eyebrow">After you submit</p>
        <h2>The score tells you what to fix.</h2>
        <div className="card-grid">
          <article className="info-card">
            <h3>Out of 100</h3>
            <p>Each question is out of 10. The overall score is the average, shown out of 100.</p>
          </article>
          <article className="info-card">
            <h3>Matched and missing</h3>
            <p>The report lists the points you covered, the gaps, and a line on what to say next time.</p>
          </article>
          <article className="info-card">
            <h3>Study after, not during</h3>
            <p>
              Missed topics link to W3Schools, GeeksforGeeks, or Javatpoint so you can revise the idea.
              Those sites are for reading. Mock questions come from our practice bank by default.
            </p>
          </article>
        </div>
      </section>

      </div>
      </details>
      <div className="prep">
        <section className="sheet tool-example tool-guide">
          {homeGuide.map(([heading, text]) => (
            <div key={heading}>
              <h2>{heading}</h2>
              <p>{text}</p>
            </div>
          ))}
        </section>
      </div>
    </main>
  )
}
