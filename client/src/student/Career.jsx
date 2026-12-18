import { resumes } from './downloads.js'
import { useState } from 'react'
import { read, save, resumeReview } from '../prep/logic'
import { portfolio } from '../learn/metrics'
import { download, safeLink } from './student'
const fields = [
  'Full name',
  'Contact & portfolio',
  'Profile',
  'Education',
  'Skills',
  'Projects',
  'Experience',
  'Achievements',
]
function Resume({ onMock }) {
  const sample = resumes.find(
    ([key]) => key === new URLSearchParams(location.search).get('template'),
  )
  const [data, set] = useState(() => sample?.[2] || {}),
    [style, theme] = useState('Classic')
  const [action, A] = useState(''),
    [tools, T] = useState(''),
    [result, R] = useState('')
  const cv = fields
    .map((k, i) => data[k] && (i > 1 ? k + '\n' : '') + data[k])
    .filter(Boolean)
    .join('\n\n')
  const review = resumeReview(cv)
  return (
    <div className="pair split">
      <section className="sheet">
        <label>
          Layout
          <select value={style} onChange={(e) => theme(e.target.value)}>
            <option>Classic</option>
            <option>Compact</option>
          </select>
        </label>
        <div className="row">
          {resumes.map(([id, title, example]) => (
            <button
              className="text-btn"
              key={id}
              onClick={() => {
                if (!cv || confirm('Replace the current draft with a fictional sample?'))
                  set(example)
              }}
            >
              Try {title.toLowerCase()} sample
            </button>
          ))}
        </div>
        <small>Replace every sample detail with your own before sharing or starting a mock.</small>
        {fields.map((label, i) => (
          <label key={label}>
            {label}
            <textarea
              rows={i < 2 ? 1 : 3}
              maxLength={i < 2 ? 160 : 1500}
              value={data[label] || ''}
              onChange={(e) => set({ ...data, [label]: e.target.value })}
            />
          </label>
        ))}
        <details>
          <summary>Write a stronger project bullet</summary>
          <div className="sheet">
            <label>
              What did you build?
              <input
                placeholder="a booking dashboard"
                value={action}
                onChange={(e) => A(e.target.value)}
              />
            </label>
            <label>
              Tools used
              <input value={tools} onChange={(e) => T(e.target.value)} />
            </label>
            <label>
              Verified outcome
              <input
                placeholder="cut wait time by 2 minutes"
                value={result}
                onChange={(e) => R(e.target.value)}
              />
            </label>
            <button
              className="btn"
              disabled={![action, tools, result].every((x) => x.trim())}
              onClick={() => {
                set({
                  ...data,
                  Projects: (
                    (data.Projects || '') +
                    '\n• Built ' +
                    action +
                    ' using ' +
                    tools +
                    ' to ' +
                    result +
                    '.'
                  ).trim(),
                })
                A('')
                T('')
                R('')
              }}
            >
              Add bullet
            </button>
          </div>
        </details>
        <small>
          Draft stays in this page until you leave. Print and choose Save as PDF. Turn off browser
          headers and footers.
        </small>
        {cv &&
          review.checks
            .filter((c) => !c[1])
            .slice(0, 2)
            .map((c) => <small key={c[0]}>{c[2]}</small>)}
        <div className="row">
          <button
            className="btn primary"
            disabled={!data['Full name']?.trim()}
            onClick={() => window.print()}
          >
            Print / Save PDF
          </button>
          <button
            className="btn"
            disabled={!data['Full name']?.trim()}
            onClick={() => download('portfolio.html', portfolio(data), 'text/html')}
          >
            Download portfolio website
          </button>
          <small>
            Includes all filled fields. Review contact details before sharing the HTML file.
          </small>
          <button className="btn" disabled={!cv} onClick={() => onMock(cv, '')}>
            Prepare mock
          </button>
        </div>
      </section>
      <article className={'sheet printable ' + style.toLowerCase()}>
        <h2>{data['Full name'] || 'Your name'}</h2>
        {data[fields[1]] && <p>{data[fields[1]]}</p>}
        {fields.slice(2).map(
          (k) =>
            data[k]?.trim() && (
              <section key={k}>
                <h3>{k}</h3>
                <p>{data[k]}</p>
              </section>
            ),
        )}
      </article>
    </div>
  )
}
const paths = [
  [
    'Web development',
    'BCA, BTech, MCA',
    'HTML, JavaScript, Git',
    'a campus event board',
    'Keyboard navigation and double bookings',
    'React, REST, SQL',
  ],
  [
    'Data analysis',
    'BCom, BCA, BTech, MBA',
    'Spreadsheets, SQL',
    'a weekly sales dashboard',
    'Duplicate sales and missing dates',
    'Power BI, cohorts',
  ],
  [
    'HR',
    'BBA, MBA',
    'Job descriptions, screening',
    'a structured hiring scorecard',
    'Bias and consistent scoring',
    'Workforce planning, onboarding',
  ],
  [
    'Sales',
    'BBA, MBA, BCom',
    'Discovery calls, CRM',
    'a lead qualification funnel',
    'Drop-offs and objections',
    'Pipeline forecasting, negotiation',
  ],
  [
    'Digital marketing',
    'BBA, MBA, BA',
    'Copywriting, campaign metrics',
    'a two-channel launch campaign',
    'Cost per lead and attribution',
    'Search intent, A/B testing',
  ],
  [
    'Banking',
    'BCom, MCom, MBA',
    'Interest, reconciliation',
    'a loan repayment calculator',
    'Rounding and early repayment',
    'Credit risk, documentation',
  ],
  [
    'Accounting',
    'BCom, MCom',
    'Journal entries, ledgers',
    'a monthly expense reconciliation',
    'Duplicate receipts and missing entries',
    'Variance analysis, reporting',
  ],
  [
    'Product design',
    'Design, BA, BTech',
    'Research, wireframes',
    'a mobile checkout prototype',
    'Accessibility and usability',
    'Figma components, user tests',
  ],
  [
    'Customer support',
    'Any degree',
    'Ticket triage, empathy',
    'a searchable support guide',
    'Escalation and resolution time',
    'Documentation, quality reviews',
  ],
  [
    'QA engineering',
    'BCA, MCA, BTech',
    'Test cases, bug reports',
    'a regression suite for a checkout',
    'Edge cases and repeatability',
    'Automation, CI',
  ],
]
function Paths({ project }) {
  const initial = paths.findIndex(
    ([label]) => label === new URLSearchParams(location.search).get('path'),
  )
  const [i, pick] = useState(Math.max(0, initial)),
    [seed, shuffle] = useState(0),
    [topic, set] = useState(''),
    [stack, T] = useState(''),
    [outcome, O] = useState('')
  const [name, degrees, skills, brief, tests, advanced] = paths[i],
    key = 'road-' + name
  const [done, mark] = useState(() => read('road-' + paths[i][0]))
  const idea = [
    'Build ' + brief,
    'Audit ' + brief + ' and document five improvements',
    'Adapt ' + brief + ' for a small college club',
  ][seed]
  const task = topic.trim() || brief
  const stages = [
    'Learn ' + skills + '. Explain each concept in your own words.',
    idea + '. Use sample data and document one constraint.',
    'Evaluate your work. Focus on ' + tests.toLowerCase() + '.',
    'Explore ' + advanced + '. Publish a short case study and rehearse a two-minute demo.',
  ]
  return (
    <>
      <label>
        Career path
        <select
          value={i}
          onChange={(e) => {
            pick(+e.target.value)
            mark(read('road-' + paths[+e.target.value][0]))
            shuffle(0)
          }}
        >
          {paths.map(([x], j) => (
            <option key={x} value={j}>
              {x}
            </option>
          ))}
        </select>
      </label>
      <small>Suggested backgrounds include {degrees}. Anyone can practise.</small>
      {project ? (
        <div className="pair">
          <section className="sheet">
            <h2>{idea}</h2>
            <p>Start with {skills}. Include sample inputs, one decision log and a walkthrough.</p>
            <p>Review focus · {tests}</p>
            <button className="btn" onClick={() => shuffle((seed + 1) % 3)}>
              Another brief
            </button>
            <label>
              Your project
              <input value={topic} onChange={(e) => set(e.target.value)} placeholder={brief} />
            </label>
            <label>
              Tool or method
              <input value={stack} onChange={(e) => T(e.target.value)} />
            </label>
            <label>
              Claimed result
              <input value={outcome} onChange={(e) => O(e.target.value)} />
            </label>
          </section>
          <section className="sheet">
            <h2>Viva rehearsal</h2>
            <p>1. Who needed {task} and why?</p>
            <p>2. Why did you choose {stack || skills} over an alternative?</p>
            <p>3. What did you personally contribute to {task}?</p>
            <p>4. How did you handle {tests.toLowerCase()}?</p>
            <p>
              5.{' '}
              {outcome
                ? 'How can you demonstrate “' + outcome + '”?'
                : 'How would you measure success?'}
            </p>
            <a href="/practice/explain-your-project">Check your project explanation</a>
          </section>
        </div>
      ) : (
        <section className="sheet">
          <h2>
            {name} · {done.length} of 4 weeks
          </h2>
          <progress max="4" value={done.length} />
          {stages.map((step, j) => (
            <label className="tick" key={step}>
              <input
                type="checkbox"
                checked={done.includes(j)}
                onChange={() => {
                  const list = done.includes(j) ? done.filter((k) => k !== j) : [...done, j]
                  if (save(key, list)) mark(list)
                }}
              />
              Week {j + 1} · {step}
            </label>
          ))}
          <a href={'/project-lab?path=' + encodeURIComponent(name)}>Practise a project viva</a>
        </section>
      )}
    </>
  )
}
function Github() {
  const [repos, set] = useState(null),
    [info, msg] = useState(''),
    [busy, wait] = useState(false)
  async function run(e) {
    e.preventDefault()
    const name = e.target.elements.handle.value.trim()
    set(null)
    wait(true)
    msg('')
    try {
      const res = await fetch(
        'https://api.github.com/users/' +
          encodeURIComponent(name) +
          '/repos?sort=updated&per_page=30',
        { credentials: 'omit', referrerPolicy: 'no-referrer', signal: AbortSignal.timeout(12000) },
      )
      if (!res.ok)
        throw Error(
          res.status === 404
            ? 'User not found.'
            : 'GitHub unavailable or rate limited. Try again later.',
        )
      const data = (await res.json()).filter((r) => !r.fork && !r.archived && safeLink(r.html_url))
      set(data)
    } catch (e) {
      msg(e.message)
    } finally {
      wait(false)
    }
  }
  return (
    <>
      <form className="sheet" onSubmit={run}>
        <label>
          Public GitHub username
          <input name="handle" maxLength={39} pattern="[A-Za-z0-9\-]+" required />
        </label>
        <small>
          Checks up to 30 recently updated public repositories through GitHub. Forks and archived
          projects are excluded. No account connection needed.
        </small>
        <button className="btn primary" disabled={busy}>
          {busy ? 'Checking…' : 'Review portfolio'}
        </button>
        {info && <p role="alert">{info}</p>}
      </form>
      {repos && (
        <section className="sheet">
          <h2>
            {repos.length} original projects · {repos.filter((r) => r.description).length} with
            descriptions
          </h2>
          {repos.map((r) => (
            <div key={r.id}>
              <a href={safeLink(r.html_url)} rel="noreferrer">
                {r.name} ↗
              </a>{' '}
              · {r.language || 'Mixed'} · ★ {r.stargazers_count}
              <small>
                {[
                  !r.description && 'Describe who this helps.',
                  !r.homepage && 'Add a demo or docs link.',
                  !r.topics?.length && 'Add topic tags.',
                ]
                  .filter(Boolean)
                  .join(' ') || 'Metadata complete. Check setup instructions and screenshots.'}
              </small>
            </div>
          ))}
        </section>
      )}
    </>
  )
}
export default function Career({ slug, onMock }) {
  if (slug === 'resume-builder') return <Resume onMock={onMock} />
  if (slug === 'github-review') return <Github />
  return <Paths project={slug === 'project-lab'} />
}
