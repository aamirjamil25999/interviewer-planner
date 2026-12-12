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
export const route = location.pathname.replace(/\/+$/, '') || '/'
const tools = [
  ['/resume-checker', 'Check resume', FileText],
  ['/interview-planner', 'Make a plan', CalendarDays],
  ['/company', 'Company packs', BookOpen],
  ['/hindi-mock-interview', 'Hindi & Hinglish', Languages],
  ['/coding-practice', 'Coding lab', Braces],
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
          <h1>Can you explain your project in 60 seconds?</h1>
          <p>Speak or type one answer. Check what you covered and try again, without signing up.</p>
          <div className="row">
            <a className="btn" href="/practice/explain-your-project">
              Try one question <ArrowRight size={18} />
            </a>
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
        <a href="/study-guides">Study guides</a>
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
