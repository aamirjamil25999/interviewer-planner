import { companyPath } from '../roadmaps/meta.mjs'
import { drills } from '../roadmaps/challenges.mjs'
import Scenario from '../roadmaps/Scenario'
import Example from '../learn/Example'
import { ArrowUpRight } from 'lucide-react'
import { route } from './Nav'
import { companyGuides } from '../learn/paths'
import { pages, companies, findQuestion, hr, practice } from './catalog'
import { Practice, Library, QuestionList } from './Practice'
import { Resume, Planner, Aptitude } from './Tools'
import { Stories, Campus } from './Community'
import Coding from './Coding'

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
    // Keep the scenario in the same lazy route as the list. Loading it later
    // moves the search controls and can push a linked question off screen.
    'interview-questions': (
      <>
        {Object.hasOwn(drills, id) && <Scenario topic={id} key={id} />}
        <Library topic={id} />
      </>
    ),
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
        {companyPath(company.id) && (
          <a href={companyPath(company.id)}>Start the seven-day {company.name} plan →</a>
        )}
        <QuestionList items={company.ids.map(findQuestion)} />
        {companyGuides[company.id] && (
          <a href={'/' + companyGuides[company.id]}>Read the {company.name} practice guide →</a>
        )}
        <div className="row">
          {company.id === 'tcs' && <a href="/tcs-nqt-mock-test">TCS NQT mini-mock</a>}
          <a href={'/placement-test?company=' + company.id}>
            Start a {company.name} placement mock
          </a>
          <a href="/aptitude">Aptitude round</a>
          <a href="/coding-practice">Coding lab</a>
          <a href="/interview-experiences">Interview experiences</a>
        </div>
      </>
    ) : (
      <div className="sheet lines company-list">
        {companies.map((c) => (
          <div key={c.id}>
            <a href={'/company/' + c.id}>
              <strong>
                {c.name} · {c.title}
              </strong>
              <small>{c.guide}</small>
            </a>
            <ArrowUpRight />
            {companyGuides[c.id] && (
              <a className="company-guide" href={'/' + companyGuides[c.id]}>
                Read {c.name} guide
              </a>
            )}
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
      {section === 'hindi-mock-interview' && (
        <details className="sheet">
          <summary>HR questions in Hindi and Hinglish</summary>
          <ol>
            {hr.map((q) => (
              <li key={q.id}>
                <p lang="hi">{q.hi}</p>
                <p>{q.mix}</p>
                <a href={practice(q.id)}>Practise {q.topic}</a>
              </li>
            ))}
          </ol>
          <a href="/interview-questions/hr">HR interview questions and answers</a>
        </details>
      )}
      <Example slug={section} guide={!id} />
    </main>
  )
}
