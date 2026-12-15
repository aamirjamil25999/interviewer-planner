import { useRef, useEffect } from 'react'
import { Menu, ChevronDown, ArrowRight } from 'lucide-react'
import Directory from './Directory.jsx'
import { tools } from './directory.mjs'
import { heading, intro } from '../search'
export const route = location.pathname.replace(/\/+$/, '') || '/'
const primaryLinks = [
  ['/learn', 'Bookshelf'],
  ['/#practice', 'Mock interview'],
  ['/student-hub', 'Student hub'],
]
const practiceLinks = [
  ['/', 'Home'],
  ['/contact', 'Contact us'],
  ['/learn#/paths', 'Learning paths'],
  ['/learn#/drills', 'Interview drills'],
  ['/learn#/progress', 'Learning progress'],
  ['/interview-questions', 'Questions'],
  ...tools,
  ['/daily-challenge', 'Daily challenge'],
  ['/star-answer-builder', 'STAR answer builder'],
  ['/cover-letter-generator', 'Cover letter generator'],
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
            <a href="/interview-planner">
              Build my interview plan <ArrowRight size={16} aria-hidden />
            </a>
            <a href="#practice">
              Start a full mock <ArrowRight size={16} aria-hidden />
            </a>
          </div>
        </div>
        <div className="dial" aria-hidden="true">
          <div>
            <b>60</b>
            <i>seconds</i>
          </div>
        </div>
      </section>
      <Directory />
    </div>
  )
}
