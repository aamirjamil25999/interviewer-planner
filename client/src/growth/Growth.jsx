import { useEffect, useState, lazy, Suspense } from 'react'
import {
  ArrowRight,
  Check,
  Sunrise,
  CalendarDays,
  History,
  Users,
  ChartNoAxesCombined,
  ArrowUpRight,
  BookOpen,
  Target,
  Timer,
  FolderOpen,
} from 'lucide-react'
import { dashboardData } from './coach.mjs'
import Install from './Install'
import { track } from '../prep/tracking'
import './growth.css'
const extras = {
  'smart-revision': lazy(() => import('./Revision')),
  'mock-comparison': lazy(() => import('./Comparison')),
  'invite-friends': lazy(() => import('./Invites')),
  'practice-plus': lazy(() => import('./PracticePlus')),
}
const library = [
  ['/daily-interview', 'Daily interview', Sunrise, 'One prompt and three checks'],
  ['/smart-revision', 'Smart revision', History, 'Retry your missed questions'],
  ['/mock-comparison', 'Compare mocks', ChartNoAxesCombined, 'Find your biggest improvement'],
  ['/live-contest', 'Saturday contest', Timer, '7–8 pm IST'],
  ['/invite-friends', 'Invite a friend', Users, 'Practise together'],
  ['/practice-plus', 'Placement practice pack', FolderOpen, 'Timed case and printable guide'],
]
function Dashboard() {
  const [s, update] = useState(() => dashboardData())
  useEffect(() => {
    const refresh = () => update(dashboardData())
    window.addEventListener('storage', refresh)
    window.addEventListener('pageshow', refresh)
    return () => {
      window.removeEventListener('storage', refresh)
      window.removeEventListener('pageshow', refresh)
    }
  }, [])
  const { next, hasPlan, readiness, completed } = s
  const title = hasPlan
    ? next
      ? 'Day ' + next.day + ' · ' + next.title
      : 'You finished the week'
    : 'Build your first week'
  const task = hasPlan
    ? next
      ? next.prompt
      : 'Compare two mock interviews or pick another role for the next seven days.'
    : 'Choose your role and available time. Save seven short sessions and pick up where you left off.'
  return (
    <>
      <div className="mp-top">
        <section className="mp-primary">
          <h2>{title}</h2>
          <p>{task}</p>
          {hasPlan && (
            <>
              <div className="mp-days">
                {s.rows.map((r) => (
                  <a
                    href={r.href}
                    key={r.day}
                    aria-current={r === next ? 'step' : undefined}
                    className={r.done ? 'finished' : ''}
                    aria-label={'Day ' + r.day + ' ' + r.title + (r.done ? ', completed' : '')}
                    title={r.title}
                  >
                    {r.done ? <Check size={17} /> : r.day}
                  </a>
                ))}
              </div>
              <p>
                {completed}/7 done · {s.minutes} min a day · {s.role}
              </p>
            </>
          )}
          <div className="la-row">
            <a className="la-btn" href={hasPlan && next ? next.href : '/prep-coach'}>
              {hasPlan ? (next ? 'Continue day ' + next.day : 'Rebuild my plan') : 'Set up my plan'}{' '}
              <ArrowRight size={16} />
            </a>
            {hasPlan && next ? (
              <a href={next.url}>
                <BookOpen size={16} /> Open lesson
              </a>
            ) : (
              <a href="/resume-interview">Use a job description</a>
            )}
          </div>
        </section>
        <section className="mp-read">
          <h2>Interview readiness</h2>
          <div className="mp-scoreline">
            <div className="mp-ring" style={{ '--pct': (readiness ?? 0) + '%' }}>
              <strong>{readiness == null ? '—' : readiness}</strong>
            </div>
            <div>
              {readiness == null ? (
                <>
                  <strong>Start with a skill check</strong>
                  <p>Save the result to your plan to see a score here.</p>
                </>
              ) : (
                <>
                  <strong>Practice score out of 100</strong>
                  <p>
                    {s.breakdown.length} source{s.breakdown.length !== 1 ? 's' : ''} · On this device
                  </p>
                </>
              )}
              <a href="/skill-assessment">{readiness == null ? 'Take the test' : 'Check my skills'} ↗</a>
            </div>
          </div>
          <details>
            <summary>How this score works</summary>
            {s.breakdown.map((b) => (
              <p key={b.name}>
                {b.name} · {Math.round((100 * b.score) / b.total)}%
              </p>
            ))}
            <small>
              Each available area counts equally. We use saved skill checks, the share of attempted course
              questions clear of review, and your latest interview and coding checks. This is a study aid, not
              a prediction of hiring success.
            </small>
          </details>
        </section>
      </div>
      <div className="mp-stats">
        <div>
          <strong>{s.streak}</strong>
          Day streak across courses, interviews and coding
        </div>
        <a href="/learn#/courses">
          <strong>{s.solved}</strong>
          Course questions solved
        </a>
        <a href="/smart-revision">
          <strong>{s.due}</strong>
          Due for review
        </a>
      </div>
      <h2>Choose a practice session</h2>
      <div className="mp-links">
        {library.map(([href, text, Icon, caption]) => (
          <a key={href} href={href}>
            <Icon size={20} />
            <span>
              {text}
              <small>{caption}</small>
            </span>
            <ArrowUpRight size={16} />
          </a>
        ))}
      </div>
      <div className="la-row">
        <a href="/placement-passport">
          <Target size={16} /> My passport
        </a>{' '}
        <a href="/prep-coach">
          <CalendarDays size={16} /> Plan settings
        </a>{' '}
        <a href="/ambassadors">Run a campus week</a>
      </div>
      <h2>Company roadmaps</h2>
      <div className="la-row">
        {['TCS', 'Infosys', 'Amazon', 'Accenture'].map((name) => (
          <a className="la-btn secondary" href={'/' + name.toLowerCase() + '-preparation-plan'} key={name}>
            {name} <ArrowUpRight size={15} />
          </a>
        ))}
      </div>
      <Install />
      <small>
        Your study plan and local practice history are visible to others using this browser. Clear site data
        to remove them.
      </small>
    </>
  )
}
export default function Growth(props) {
  const Component = extras[props.slug] || Dashboard
  useEffect(() => {
    if (props.slug === 'practice-plus') track('plus_view')
    if (props.slug === 'mock-comparison') track('comparison_view')
  }, [props.slug])
  return (
    <Suspense fallback={<p role="status">Opening practice…</p>}>
      <Component {...props} />
    </Suspense>
  )
}
