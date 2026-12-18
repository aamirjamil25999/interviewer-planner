import Example from '../learn/Example'
import { lazy, useState } from 'react'
import {
  ArrowUpRight,
  Calculator,
  IndianRupee,
  BookOpenCheck,
  Database,
  ChartColumn,
  CalendarDays,
  Trophy,
  MessageCircle,
  FileText,
  Braces,
  Timer,
  BriefcaseBusiness,
  Layers,
  Mic,
  Map,
  Lightbulb,
  GitBranch,
  Users,
  AlarmClock,
  MessagesSquare,
  BookOpen,
} from 'lucide-react'
import { route } from '../prep/Nav'
import { routes } from './routes'
import { daily, dayKey, read, save, schedule, stats } from '../prep/logic'
import { practice } from '../prep/catalog'
import { recover, misses } from './student'
import './student.css'
const Course = lazy(() => import('./Course.jsx'))
const Rehearsal = lazy(() => import('./Rehearsal.jsx'))
const ExcelLab = lazy(() => import('./ExcelLab.jsx'))
const Arena = lazy(() => import('./Arena'))
const Downloads = lazy(() => import('./Downloads.jsx'))
const Practice = lazy(() => import('./PracticeTools'))
const Career = lazy(() => import('./Career'))
const Nqt = lazy(() => import('./Nqt'))
const Exam = lazy(() => import('./Exam'))
const Jobs = lazy(() => import('./Jobs'))
const Stories = lazy(() => import('../prep/Community').then((m) => ({ default: m.Stories })))
import { tools } from '../learn/tools'
const icons = {
  'six-month-placement-plan': Map,
  'excel-interview-practice': Calculator,
  'self-introduction-practice': Mic,
  'project-viva-practice': MessagesSquare,
  'daily-coding-challenge': Braces,
  'weekly-coding-contest': Trophy,
  'interview-preparation-pdf': FileText,
  'cover-letter-generator': FileText,
  'star-answer-builder': MessageCircle,
  'interview-readiness': BookOpenCheck,
  'study-guides': BookOpenCheck,
  'salary-calculator': IndianRupee,
  'cgpa-calculator': Calculator,
  'sql-lab': Database,
  'weekly-report': ChartColumn,
  'placement-challenge': CalendarDays,
  'quiz-battle': Trophy,
  'conversation-lab': MessageCircle,
  'resume-builder': FileText,
  'dsa-sheet': Braces,
  'placement-test': Timer,
  'tcs-nqt-mock-test': Timer,
  opportunities: BriefcaseBusiness,
  revision: Layers,
  speaking: Mic,
  'career-roadmap': Map,
  'project-lab': Lightbulb,
  'github-review': GitBranch,
  'study-room': Users,
  'interview-tomorrow': AlarmClock,
  discussion: MessagesSquare,
  'placement-papers': BookOpen,
}
const slug = route.slice(1)
export default function Students(props) {
  const [title, desc] = routes[slug]
  const Tool =
    slug === 'six-month-placement-plan'
      ? Course
      : slug === 'excel-interview-practice'
        ? ExcelLab
        : ['self-introduction-practice', 'project-viva-practice'].includes(slug)
          ? Rehearsal
          : slug === 'interview-preparation-pdf'
            ? Downloads
            : ['daily-coding-challenge', 'weekly-coding-contest'].includes(slug)
              ? Arena
              : slug === 'tcs-nqt-mock-test'
                ? Nqt
                : ['placement-test', 'dsa-sheet'].includes(slug)
                  ? Exam
                  : slug === 'discussion'
                    ? Stories
                    : slug === 'opportunities'
                      ? Jobs
                      : [
                            'resume-builder',
                            'career-roadmap',
                            'github-review',
                            'project-lab',
                          ].includes(slug)
                        ? Career
                        : Practice
  return (
    <main className="wrap prep student">
      {slug !== 'student-hub' && (
        <a className="backlink" href="/student-hub">
          ← Student hub
        </a>
      )}
      <h1>{title}</h1>
      <p className="lede">{desc}</p>
      {slug === 'student-hub' ? <Dashboard /> : <Tool {...props} slug={slug} discussion />}
      {['project-viva-practice', 'self-introduction-practice', 'excel-interview-practice'].includes(
        slug,
      ) && (
        <nav className="row" aria-label="More practice">
          <a
            href={
              {
                'project-viva-practice': '/how-to-explain-a-project-in-interview',
                'self-introduction-practice': '/self-introduction-for-interview',
                'excel-interview-practice': '/bcom-excel-interview-questions',
              }[slug]
            }
          >
            Read the worked interview guide →
          </a>
          <a href="/six-month-placement-plan">Open the six-month practice plan</a>
        </nav>
      )}
      <Example slug={slug} />
    </main>
  )
}
function Dashboard() {
  const [plan, set] = useState(() => read('plan', null))
  const entries = read('activity'),
    { xp, streak, readiness } = stats(entries)
  const list = plan ? schedule(plan, entries) : []
  const next = list.find((r) => !r.done)
  const today = dayKey(),
    done = entries.some((e) => e.id === daily().id && e.day === today)
  const backlog = list.filter((r) => !r.done && r.date < today)
  const jobs = read('applications'),
    weak = misses(entries)
  const groups = [
    [
      'From college to interviews',
      [
        'six-month-placement-plan',
        'self-introduction-practice',
        'project-viva-practice',
        'excel-interview-practice',
      ],
    ],
    [
      'Study & track',
      [
        'daily-coding-challenge',
        'weekly-coding-contest',
        'interview-preparation-pdf',
        'study-guides',
        'interview-readiness',
        'star-answer-builder',
        'cover-letter-generator',
        'placement-challenge',
        'weekly-report',
        'quiz-battle',
        'sql-lab',
        'conversation-lab',
      ],
    ],
    ['Student calculators', ['cgpa-calculator', 'salary-calculator']],
    [
      'Prepare for placements',
      [
        'placement-test',
        'tcs-nqt-mock-test',
        'dsa-sheet',
        'revision',
        'placement-papers',
        'speaking',
        'interview-tomorrow',
      ],
    ],
    [
      'Build your profile',
      ['resume-builder', 'opportunities', 'career-roadmap', 'project-lab', 'github-review'],
    ],
    ['Learn together', ['study-room', 'discussion']],
  ]
  function replan() {
    const updated = recover(plan, entries)
    if (!updated) return alert('Set a new interview date in your planner first.')
    if (save('plan', updated)) set(updated)
    else alert('Allow local storage to save your plan.')
  }
  return (
    <>
      <section className="sheet focus">
        <div className="row between">
          <span className="eyebrow">
            {next ? 'Next on your plan' : done ? 'Daily challenge complete' : 'Today’s challenge'}
          </span>
          <b>
            {xp} XP · {streak}-day streak
          </b>
        </div>
        <h2>{next?.mock ? 'Full mock interview' : (next?.question || daily()).topic}</h2>
        <p>
          {next?.mock ? 'Rehearse under interview conditions.' : (next?.question || daily()).prompt}
        </p>
        <div className="row">
          <a
            className="btn primary"
            href={
              next?.mock ? '/#practice' : next ? practice(next.question.id) : '/daily-challenge'
            }
          >
            {next ? 'Practise now' : done ? 'Try again' : 'Start challenge'} →
          </a>
          <a href="/interview-planner">
            {plan
              ? list.filter((r) => r.done).length + ' / ' + list.length + ' days done · Open plan'
              : 'Build my plan'}
          </a>
          {!!backlog.length && (
            <button className="btn" onClick={replan}>
              Reschedule {backlog.length} missed days
            </button>
          )}
        </div>
        {plan?.dates && (
          <small>
            Remaining tasks replanned from today. Check your plan for days with multiple sessions.
          </small>
        )}
      </section>
      <div className="studentStats">
        {[
          [readiness === null ? '—' : readiness + '%', 'Recent practice average', 'weekly-report'],
          [
            new Set(
              entries.filter((e) => e.id.startsWith('code-') && e.score === 100).map((e) => e.id),
            ).size,
            'DSA solved',
            'dsa-sheet',
          ],
          [weak.length, 'Topics to revisit', 'revision'],
          [jobs.length, 'Applications tracked', 'opportunities'],
        ].map(([n, t, url]) => (
          <a key={t} href={'/' + url}>
            <strong>{n}</strong>
            <small>{t}</small>
          </a>
        ))}
      </div>
      {groups.map(([title, ids]) => (
        <section key={title} className="toolgroup">
          <h2>{title}</h2>
          <div className="toolgrid">
            {ids.map((key) => {
              const [label, info] = routes[key] || tools[key],
                Icon = icons[key]
              return (
                <a key={key} href={'/' + key}>
                  <div className="row between">
                    <Icon size={23} />
                    <ArrowUpRight size={18} />
                  </div>
                  <strong>{label}</strong>
                  <small>{info}</small>
                </a>
              )
            })}
            {title === 'Learn together' && (
              <a href="/campus">
                <div className="row between">
                  <Users />
                  <ArrowUpRight />
                </div>
                <strong>Campus leaderboard</strong>
                <small>
                  Compare weekly mock scores with classmates using a private group code.
                </small>
              </a>
            )}
          </div>
        </section>
      ))}
      <small>
        <a href="/offline">Offline revision pack</a> · Practice activity, plans and applications are
        stored in this browser. Use a personal device.
      </small>
    </>
  )
}
