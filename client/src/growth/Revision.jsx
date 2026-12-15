import { useEffect, useState } from 'react'
import { ArrowUpRight, CalendarClock, RotateCcw } from 'lucide-react'
import { revisionQueue } from './coach.mjs'
import { track } from '../prep/tracking'
import './coach.css'

const fmt = new Intl.DateTimeFormat('en-IN', {
  day: 'numeric',
  month: 'short',
  hour: '2-digit',
  minute: '2-digit',
})

export default function Revision() {
  const [queue, set] = useState(revisionQueue)
  const [mode, show] = useState('all')
  const [language, change] = useState(false)
  const [limit, extend] = useState(10)
  const [source, choose] = useState('All')
  useEffect(() => {
    const reload = () => set(revisionQueue())
    window.addEventListener('pageshow', reload)
    window.addEventListener('storage', reload)
    window.addEventListener('focus', reload)
    const timer = setInterval(reload, 60000)
    return () => {
      window.removeEventListener('pageshow', reload)
      window.removeEventListener('storage', reload)
      window.removeEventListener('focus', reload)
      clearInterval(timer)
    }
  }, [])
  const due = queue.filter((row) => row.ready)
  const rows = queue.filter(
    (row) =>
      (source === 'All' || row.source === source) && (mode === 'all' || row.ready === (mode === 'due')),
  )
  const first = rows[0]
  const begin = () => track('revision_started')
  return (
    <>
      <section className="la-card">
        <div className="la-row space">
          <h2>
            {due.length} due now · {queue.length - due.length} upcoming
          </h2>
          <button aria-pressed={language} onClick={() => change(!language)}>
            Hinglish tips
          </button>
        </div>
        <p lang={language ? 'hi-Latn' : 'en'}>
          {language
            ? 'Pehle khud solve karein. Bookshelf ki galti 1 din baad phir aati hai. Sahi review ke baad 3 din, phir 7 din ka gap milega. Jaldi practice karne se due date nahi badlegi.'
            : 'Missed Bookshelf questions return after one day. Pass a due review to schedule the next one in three days, then seven. Practising early keeps the scheduled date.'}
        </p>
        <p>
          {language
            ? 'Interview aur coding mein saare checks pass karte hi sawaal list se hatega.'
            : 'Interview and coding retries leave this list once your latest check reaches 100%. Interview cards respect any review date you set.'}
        </p>
        <div className="la-row">
          {first && (
            <a className="la-btn" href={first.url} onClick={begin}>
              <RotateCcw size={16} />
              {first.ready ? 'Start next review' : 'Practise early'}
            </a>
          )}
          <a href="/learn#/mission">Daily mission →</a>
          <a href="/revision">Interview flashcards →</a>
          <a href="/my-prep">My dashboard →</a>
        </div>
        <small>
          Uses this browser’s practice history. Click a question to retry it in the original exercise.
        </small>
      </section>
      {queue.length > 0 ? (
        <div className="la-row space">
          <div className="la-row">
            {Object.entries({ all: 'All', due: 'Due now', later: 'Upcoming' }).map(([key, label]) => (
              <button
                key={key}
                aria-pressed={mode === key}
                onClick={() => {
                  show(key)
                  extend(10)
                }}
              >
                {label}
              </button>
            ))}
          </div>
          <label className="co-source">
            Source
            <select
              value={source}
              onChange={(e) => {
                choose(e.target.value)
                extend(10)
              }}
            >
              {['All', 'Bookshelf', 'Interview', 'Coding'].map((name) => (
                <option key={name}>{name}</option>
              ))}
            </select>
          </label>
        </div>
      ) : null}
      <div className="la-list">
        {rows.slice(0, limit).map((item) => (
          <section key={item.id}>
            <a className="la-row space co-title" href={item.url} onClick={begin}>
              <span>{item.title}</span>
              <ArrowUpRight size={18} />
            </a>
            <small className="co-meta">
              <CalendarClock size={15} />
              {item.source} · {item.ready ? 'Due now' : fmt.format(item.due)} ·{' '}
              {item.stage ? 'Review ' + item.stage + ' of 3' : 'Last check ' + item.score + '%'}
            </small>
          </section>
        ))}
        {!rows.length && (
          <section>
            <h3>{queue.length ? 'No questions match these filters.' : 'Your queue is clear.'}</h3>
            {queue.length ? (
              <button
                onClick={() => {
                  show('all')
                  choose('All')
                }}
              >
                Show all reviews
              </button>
            ) : (
              <p>
                Try a <a href="/daily-challenge">practice answer</a>, a{' '}
                <a href="/learn#/courses">Bookshelf lesson</a> or a <a href="/dsa-sheet">coding task</a>.
                Missed checks will appear here.
              </p>
            )}
          </section>
        )}
      </div>
      {rows.length > limit && (
        <button onClick={() => extend((n) => n + 10)}>Show more · {rows.length - limit} left</button>
      )}
    </>
  )
}
