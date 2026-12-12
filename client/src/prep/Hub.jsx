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
} from 'lucide-react'
import { pages, companies, findQuestion } from './catalog'
import { Practice, Library, QuestionList } from './Practice'
import { Resume, Planner, Aptitude } from './Tools'
import { Stories, Campus } from './Community'
import Coding from './Coding'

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
        ['/daily-challenge', 'Daily challenge'],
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
export function Hub(props) {
  const page = pages[route],
    [, section, id] = route.split('/')
  const company = companies.find((c) => c.id === id)
  if (!Array.isArray(page))
    return (
      <main className="wrap">
        <h1>Page not found</h1>
        <a href="/">Return home</a>
      </main>
    )
  const screens = {
    'interview-questions': <Library topic={id} />,
    practice: <Practice id={id} />,
    'daily-challenge': <Practice />,
    'hindi-mock-interview': <Practice language />,
    'resume-checker': <Resume {...props} />,
    'interview-planner': <Planner key={props.user?.id} user={props.user} />,
    'coding-practice': <Coding />,
    'interview-experiences': <Stories {...props} />,
    campus: <Campus {...props} />,
    aptitude: <Aptitude />,
    company: company ? (
      <>
        <div className="row between">
          <h2>{company.title}</h2>
          <a className="btn primary" href={'/?company=' + company.id + '#practice'}>
            Set up mock
          </a>
        </div>
        <p>
          Independent exercises for {company.name} applicants. These questions are original practice
          material.
        </p>
        <QuestionList items={company.ids.map(findQuestion)} />
        <div className="row">
          <a href="/aptitude">Aptitude round</a>
          <a href="/coding-practice">Coding lab</a>
          <a href="/interview-experiences">Interview experiences</a>
        </div>
      </>
    ) : (
      <div className="sheet lines">
        {companies.map((c) => (
          <div key={c.id}>
            <a href={'/company/' + c.id}>
              <strong>
                {c.name} · {c.title}
              </strong>
              <small>{c.guide}</small>
            </a>
            <ArrowUpRight />
          </div>
        ))}
      </div>
    ),
  }
  return (
    <main className="wrap prep">
      <h1>{page[0]}</h1>
      {section !== 'practice' && <p className="lede">{page[1]}</p>}
      {screens[section]}
    </main>
  )
}
