import Example from '../learn/Example'
import { lazy } from 'react'
import { route } from '../prep/Nav'
import { tools } from './tools'
import '../student/student.css'
import './learn.css'
const Calculators = lazy(() => import('./Calculators'))
const Reader = lazy(() => import('./Reader'))
const Quiz = lazy(() => import('./Quiz'))
const Lab = lazy(() => import('./Lab'))
const Practice = lazy(() => import('./Practice'))
const Account = lazy(() => import('./Account'))
import { workshops } from './workshops'
const Workshop = lazy(() => import('./Workshop'))
const key = route.slice(1)
export default function Learn(props) {
  const [title, description] = tools[key] || []
  const Tool = Object.hasOwn(workshops, key)
    ? Workshop
    : key.endsWith('-calculator')
      ? Calculators
      : key === 'sql-lab'
        ? Lab
        : key === 'quiz-battle'
          ? Quiz
          : key === 'account-security'
            ? Account
            : ['weekly-report', 'placement-challenge', 'conversation-lab'].includes(key)
              ? Practice
              : Reader
  return (
    <main className="wrap prep student learn">
      <a className="backlink" href="/student-hub">
        ← Student hub
      </a>
      {title && (
        <>
          <h1>{title}</h1>
          <p className="lede">{description}</p>
        </>
      )}
      <Tool slug={key} {...props} />
      <Example slug={key} />
    </main>
  )
}
