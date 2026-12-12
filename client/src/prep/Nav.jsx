import {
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
export function Navigation() {
  return (
    <nav className="prepnav" aria-label="Preparation">
      {[
        ['/', 'Home'],
        ['/#practice', 'Full mock'],
        ['/student-hub', 'Student hub'],
        ['/interview-questions', 'Questions'],
        ...tools.slice(0, 5).map(([url, title]) => [url, title]),
      ].map(([url, title]) => (
        <a href={url} key={url} aria-current={url === route ? 'page' : undefined}>
          {title}
        </a>
      ))}
      <details>
        <summary>More</summary>
        <div>
          {tools.map(([url, title]) => (
            <a key={url} href={url}>
              {title}
            </a>
          ))}
          <a href="/daily-challenge">Daily challenge</a>
          <a href="/interview-readiness">Interview readiness</a>
          <a href="/star-answer-builder">STAR answer builder</a>
          <a href="/cover-letter-generator">Cover letter generator</a>
          <a href="/study-guides">Study guides</a>
          <a href="/cgpa-calculator">CGPA calculator</a>
          <a href="/salary-calculator">Salary calculator</a>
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
