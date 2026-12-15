import { useRef, useEffect } from 'react'
import {
  Menu,
  ChevronDown,
  ArrowUpRight,
  ArrowRight,
  CalendarDays,
  FileText,
  Braces,
  MessagesSquare,
  UsersRound,
  Languages,
  Brain,
  BookOpen,
  GraduationCap,
} from 'lucide-react'
import { heading, intro } from '../search'
export const route = location.pathname.replace(/\/+$/, '') || '/'
const tools = [
  ['/my-prep', 'My preparation', CalendarDays],
  ['/daily-interview', 'Daily interview', MessagesSquare],
  ['/live-contest', 'Saturday live contest', UsersRound],
  ['/placement-studio', 'Placement studio', GraduationCap],
  ['/skill-assessment', '10-minute assessment', CalendarDays],
  ['/placement-passport', 'Placement passport', FileText],
  ['/college-league', 'College league', UsersRound],
  ['/resume-checker', 'Check resume', FileText],
  ['/interview-planner', 'Interview planner', CalendarDays],
  ['/company', 'Company packs', BookOpen],
  ['/hindi-mock-interview', 'Hindi & Hinglish', Languages],
  ['/coding-practice', 'Coding lab', Braces],
  ['/tcs-nqt-mock-test', 'TCS NQT mock', GraduationCap],
  ['/daily-coding-challenge', 'Daily coding', Braces],
  ['/weekly-coding-contest', 'Weekly contest', GraduationCap],
  ['/interview-preparation-pdf', 'Free PDFs', FileText],
  ['/aptitude', 'Aptitude', Brain],
  ['/interview-experiences', 'Experiences', MessagesSquare],
  ['/campus', 'Placement groups', UsersRound],
]
const primaryLinks = [
  ['/learn', 'Bookshelf'],
  ['/#practice', 'Mock interview'],
  ['/student-hub', 'Student hub'],
]
const practiceLinks = [
  ['/', 'Home'],
  ['/learn#/paths', 'Learning paths'],
  ['/learn#/drills', 'Interview drills'],
  ['/learn#/progress', 'Learning progress'],
  ['/interview-questions', 'Questions'],
  ...tools,
  ['/daily-challenge', 'Daily challenge'],
  ['/interview-readiness', 'Interview readiness'],
  ['/star-answer-builder', 'STAR answer builder'],
  ['/cover-letter-generator', 'Cover letter generator'],
  ['/study-guides', 'Study guides'],
  ['/cgpa-calculator', 'CGPA calculator'],
  ['/salary-calculator', 'Salary calculator'],
]
export function Navigation() {
  const menu = useRef(null)
  useEffect(() => {
    const close = (e) => {
      if (!menu.current?.open) return
      if (e.key === 'Escape') {
        menu.current.open = false
        menu.current.querySelector('summary').focus()
      } else if (e.type !== 'keydown' && !menu.current.contains(e.target)) menu.current.open = false
    }
    document.addEventListener('pointerdown', close)
    document.addEventListener('keydown', close)
    document.addEventListener('focusin', close)
    return () => {
      document.removeEventListener('pointerdown', close)
      document.removeEventListener('keydown', close)
      document.removeEventListener('focusin', close)
    }
  }, [])
  function link([url, title]) {
    return (
      <a
        key={url}
        href={url}
        aria-current={route === url ? 'page' : undefined}
        onClick={() => {
          menu.current.open = false
        }}
      >
        {title}
      </a>
    )
  }
  return (
    <nav className="planner-links" aria-label="Preparation">
      {primaryLinks.map(link)}
      <details ref={menu}>
        <summary aria-label="Menu">
          <Menu size={21} />
          <span>
            More <ChevronDown size={15} />
          </span>
        </summary>
        <div className="planner-dropdown">
          <div className="compact-links">{primaryLinks.map(link)}</div>
          {practiceLinks.map(link)}
        </div>
      </details>
    </nav>
  )
}
export function Welcome() {
  return (
    <div className="prep welcome">
      <section className="intro">
        <div>
          <h1>{heading}</h1>
          <p>{intro}</p>
          <div className="row">
            <a className="btn" href="/practice/explain-your-project">
              Explain your project <ArrowRight size={18} />
            </a>
            <a href="/interview-planner">Build my interview plan</a>
            <a href="#practice">Start a full mock</a>
          </div>
        </div>
        <div className="dial" aria-hidden="true">
          <div>
            <b>60</b>
            <i>seconds</i>
          </div>
        </div>
      </section>
      <a className="student-link" href="/student-hub">
        <GraduationCap />
        Student hub <span>Resume builder, DSA sheet, placement tests and jobs</span>
        <ArrowRight size={18} />
      </a>
      <div className="studyNav">
        <a href="/interview-readiness">Interview readiness</a>
        <a href="/study-guides">Study guides</a>
        <a href="/six-month-placement-plan">6-month plan</a>
        <a href="/self-introduction-practice">Timed introduction</a>
        <a href="/excel-interview-practice">Excel practice</a>
        <a href="/project-viva-practice">Project viva</a>
        <a href="/placement-challenge">30-day challenge</a>
        <a href="/cgpa-calculator">CGPA calculator</a>
        <a href="/salary-calculator">Salary calculator</a>
      </div>
      <div className="quick">
        {tools.map(([url, name, Icon]) => (
          <a key={url} href={url}>
            <Icon size={19} />
            {name}
            <ArrowUpRight size={15} />
          </a>
        ))}
      </div>
    </div>
  )
}
