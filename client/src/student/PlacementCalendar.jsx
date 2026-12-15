import { useState } from 'react'
import { dayKey } from '../prep/logic'
import { download } from './student'
import { datesFor, monthCells, placementsICS } from './placements.mjs'
import './placement-calendar.css'

export default function PlacementCalendar({ jobs }) {
  const today = dayKey()
  const [month, view] = useState(today.slice(0, 7))
  const [selected, pick] = useState('')
  const dates = datesFor(jobs)
  const upcoming = dates.filter((x) => x.date >= today)
  const visible = dates.filter((x) => (selected ? x.date === selected : x.date.startsWith(month)))
  const start = new Date(month + '-01T12:00:00')
  function move(delta) {
    const target = new Date(start.getFullYear(), start.getMonth() + delta, 1)
    if (target.getFullYear() < 1900 || target.getFullYear() > 9999) return
    view(dayKey(target).slice(0, 7))
    pick('')
  }
  return (
    <section className="sheet ip-calendar">
      <div className="row between">
        <h2>My placement calendar</h2>
        {upcoming.length > 0 && (
          <button
            className="btn"
            onClick={() => download('placements.ics', placementsICS(upcoming), 'text/calendar')}
          >
            Export upcoming ({upcoming.length})
          </button>
        )}
      </div>
      <div className="ip-month">
        <div>
          <div className="row between">
            <button aria-label="Previous month" className="btn" onClick={() => move(-1)}>
              ←
            </button>
            <strong aria-live="polite">
              {start.toLocaleDateString('en-IN', { month: 'long', year: 'numeric' })}
            </strong>
            <button className="btn" aria-label="Next month" onClick={() => move(1)}>
              →
            </button>
          </div>
          <div className="ip-days">
            {['Mo', 'Tu', 'We', 'Th', 'Fr', 'Sa', 'Su'].map((d) => (
              <small key={d}>{d}</small>
            ))}
            {monthCells(month).map((date, i) => {
              if (!date) return <span key={i} />
              const n = dates.filter((x) => x.date === date).length
              return (
                <button
                  key={date}
                  type="button"
                  aria-label={date + ' · ' + n + ' events'}
                  aria-pressed={selected === date}
                  aria-current={date === today ? 'date' : undefined}
                  disabled={!n}
                  onClick={() => pick(date === selected ? '' : date)}
                >
                  {Number(date.slice(-2))}
                </button>
              )
            })}
          </div>
        </div>
        <div>
          <div className="row between">
            <h3>{selected || 'This month'}</h3>
            {selected && (
              <button className="text-btn" onClick={() => pick('')}>
                All dates
              </button>
            )}
          </div>
          {visible.length === 0 && (
            <p>
              No dates here yet. Add a posting with an application deadline or set an interview date
              below.
            </p>
          )}
          {visible.map((x) => (
            <p key={x.id + x.kind}>
              <strong>{x.title}</strong>
              <br />
              {x.kind} · <time dateTime={x.date}>{x.date}</time>
              {x.date < today ? ' · Past' : ''}
            </p>
          ))}
          {upcoming.length > 0 && (
            <button
              className="text-btn"
              onClick={() => {
                view(upcoming[0].date.slice(0, 7))
                pick(upcoming[0].date)
              }}
            >
              Next event · {upcoming[0].date} →
            </button>
          )}
          <small>
            Your dates stay on this device. Calendar exports contain role titles and all-day
            reminders. Check exact closing times with the employer. Imported dates do not update
            automatically.
          </small>
        </div>
      </div>
    </section>
  )
}
