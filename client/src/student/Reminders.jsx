import { useState } from 'react'
import { download } from './student'
import { calendar } from './calendar'
export function CalendarReminder({ plan = false }) {
  const [time, change] = useState('18:00')
  const [days, setDays] = useState(7)
  const [sent, setSent] = useState(false)
  return (
    <details className="sheet">
      <summary>Set a daily calendar reminder</summary>
      <p>
        Choose your local time. Import the calendar file once to schedule reminders starting at the
        next selected time. Your calendar controls notifications.
      </p>
      <div className="pair">
        <label>
          Reminder time
          <input
            type="time"
            value={time}
            onChange={(e) => {
              change(e.target.value)
              setSent(false)
            }}
          />
        </label>
        <label>
          Repeat for
          <select
            value={days}
            onChange={(e) => {
              setDays(+e.target.value)
              setSent(false)
            }}
          >
            {[7, 15, 30, 90].map((n) => (
              <option key={n} value={n}>
                {n} days
              </option>
            ))}
          </select>
        </label>
      </div>
      <button
        className="btn"
        disabled={!time}
        onClick={() => {
          download(
            'daily-practice.ics',
            calendar(time, days, plan, new Date(), location.origin),
            'text/calendar;charset=utf-8',
          )
          setSent(true)
        }}
      >
        Download reminder (.ics)
      </button>
      {sent && (
        <small role="status">
          Open the file in your calendar app to complete setup. No email or notification permission
          is needed here.
        </small>
      )}
    </details>
  )
}
