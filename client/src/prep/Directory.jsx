import { useState, useRef } from 'react'
import {
  ArrowRight,
  BookOpen,
  ChevronDown,
  ChevronRight,
  GraduationCap,
  MessagesSquare,
  Search,
  Shapes,
  X,
} from 'lucide-react'
import { matchingSections, tools } from './directory.mjs'
import './directory.css'

const icons = [BookOpen, MessagesSquare, Shapes]

export default function Directory() {
  const [expanded, show] = useState(false)
  const [query, change] = useState('')
  const input = useRef(null)
  const matching = matchingSections(query, expanded)
  const count = matching.reduce((sum, s) => sum + s.links.length, 0)
  const filtered = !!query.trim()
  const clear = () => {
    change('')
    input.current.focus()
  }
  return (
    <section className="student-directory" aria-labelledby="tool-heading">
      <div className="sd-head">
        <div>
          <h2 id="tool-heading">Student tools</h2>
          <a className="sd-hub" href="/student-hub">
            <GraduationCap size={18} aria-hidden /> Open student hub <ArrowRight size={16} aria-hidden />
          </a>
        </div>
        <div className="sd-find" role="search" aria-label="Student tools">
          <Search size={18} aria-hidden />
          <input
            aria-label="Search student tools"
            type="search"
            placeholder="Find a tool"
            autoComplete="off"
            ref={input}
            value={query}
            onChange={(e) => change(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === 'Escape') clear()
            }}
          />
          {query && (
            <button type="button" aria-label="Clear tool search" onClick={clear}>
              <X size={17} aria-hidden />
            </button>
          )}
        </div>
      </div>
      <span className="sd-sr" role="status">
        {filtered ? count + ' matching ' + (count === 1 ? 'tool' : 'tools') : ''}
      </span>
      <div className="sd-groups" id="student-resources">
        {matching.map(({ title, i, links }) => {
          const Icon = icons[i]
          return (
            <div key={title} className={'sd-section sd-col-' + i}>
              <h3>
                <span>
                  <Icon size={19} aria-hidden />
                </span>
                {title}
              </h3>
              <ul>
                {links.map(([url, label]) => (
                  <li key={url}>
                    <a href={url}>
                      {label}
                      <ChevronRight size={16} aria-hidden />
                    </a>
                  </li>
                ))}
              </ul>
            </div>
          )
        })}
      </div>
      {!count && (
        <p className="sd-none">
          No tools found. Try “resume” or “practice”, or{' '}
          <button type="button" onClick={clear}>
            clear search
          </button>
          .
        </p>
      )}
      {!filtered && (
        <button
          className="sd-all"
          type="button"
          aria-expanded={expanded}
          aria-controls="student-resources"
          onClick={(e) => {
            if (expanded && e.currentTarget.closest('section').getBoundingClientRect().top < 0)
              e.currentTarget.closest('section').scrollIntoView({ block: 'start' })
            show(!expanded)
          }}
        >
          {expanded ? 'Show fewer tools' : 'Show all ' + tools.length + ' tools'}
          <ChevronDown size={16} aria-hidden />
        </button>
      )}
    </section>
  )
}
