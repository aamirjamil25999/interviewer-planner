import { useEffect, useState } from 'react'
import { request } from '../api'
import { offers } from '../launch/offers.mjs'
import { dailySeries } from './metrics.mjs'
import Sandbox from './Sandbox'
import './metrics.css'

import { channels } from '../prep/privacy.mjs'
const sourceColumns = Object.fromEntries(
  channels.map((c) => ['source_' + c, c[0].toUpperCase() + c.slice(1) + ' arrivals']),
)
const columns = {
  ...sourceColumns,
  active_browser: 'Active browsers',
  first_visit: 'New browsers',
  study_saved: 'Plan saves',
  study_start: 'First sessions',
  study_session_done: 'Sessions done',
  eligible: 'Started seven days earlier',
  study_return7: 'Day 7 returns',
  shared_visit: 'Friend visits',
  invite_shared: 'Invites',
  job_match: 'Role checks',
  revision_started: 'Revision',
  daily_interview_done: 'Daily finishes',
  live_contest_done: 'Contest finishes',
  plus_view: 'Pack visits',
  plus_done: 'Packs reviewed',
  comparison_view: 'Comparisons',
  interest_view: 'Enquiry visits',
}
const rate = (n, total) => (total && n <= total ? Math.round((n / total) * 100) + '%' : '—')
export default function GrowthMetrics() {
  const [period, choose] = useState(7),
    [data, set] = useState(null),
    [error, warn] = useState(false),
    [version, retry] = useState(0)
  useEffect(() => {
    const c = new AbortController()
    warn(false)
    set(null)
    request('/api/admin/growth?days=' + period, { signal: c.signal })
      .then((r) => {
        if (!c.signal.aborted) set(r)
      })
      .catch(() => {
        if (!c.signal.aborted) warn(true)
      })
    return () => c.abort()
  }, [period, version])
  const days = data ? dailySeries(data) : []
  const sum = (k) => days.reduce((n, d) => n + (d[k] || 0), 0)
  const peak = Math.max(...days.map((r) => r.active_browser || 0), 1)
  const a = data?.accounts
  const csv = [
    'Date,' + Object.values(columns).join(','),
    ...days.map((d) => [d.day, ...Object.keys(columns).map((k) => d[k] || 0)].join(',')),
  ].join('\n')
  return (
    <section className="panel gm">
      <div className="panel-head">
        <h2>Student activity</h2>
        <select
          aria-label="Reporting period"
          value={period}
          onChange={(e) => choose(+e.target.value)}
        >
          <option value={7}>Last 7 full days</option>
          <option value={28}>Last 28 full days</option>
        </select>
      </div>
      {error ? (
        <button className="btn" onClick={() => retry((n) => n + 1)}>
          Retry loading activity
        </button>
      ) : !data ? (
        <p role="status">Loading activity…</p>
      ) : (
        <>
          <p>
            {days[0].day} – {days.at(-1).day} · UTC · Browser counts are estimates. Shared devices
            and cleared storage affect them.
          </p>
          <div className="gm-values">
            {[
              [sum('first_visit'), 'New browsers'],
              [sum('study_saved'), 'Plan saves'],
              [sum('study_session_done'), 'Sessions completed'],
              [rate(sum('study_return7'), sum('eligible')), 'Day 7 return'],
            ].map(([n, label]) => (
              <div key={label}>
                <strong>{n}</strong>
                {label}
              </div>
            ))}
          </div>
          <h3>Active browsers per day</h3>
          <div className="gm-graph" aria-hidden="true">
            {days.map((d) => (
              <span
                key={d.day}
                title={d.day + ' · ' + (d.active_browser || 0)}
                style={{
                  height: Math.max(2, (100 * (d.active_browser || 0)) / peak) + '%',
                  opacity: d.active_browser ? 1 : 0.18,
                }}
              />
            ))}
          </div>
          <p>
            {sum('study_return7')} returns from {sum('eligible')} browsers that first completed a
            session seven days earlier. A dash means there is no usable comparison yet. Counts start
            at launch and exclude privacy opt-outs.
          </p>
          <h3>Search and campaign arrivals</h3>
          <p>
            Recognised arrivals on practice pages and worked cases, including repeat visits. These
            totals exclude unknown sources and browsers with counts disabled.
          </p>
          <div className="gm-values">
            {Object.entries(sourceColumns).map(([event, label]) => (
              <div key={event}>
                <strong>{sum(event)}</strong>
                {label}
              </div>
            ))}
          </div>
          <h3>New account outcomes</h3>
          <p>
            Of {a.signups} accounts created in this period, {a.referred} used an invite,{' '}
            {a.converted} finished a mock ({rate(a.converted, a.signups)}) and {a.interested} have a
            pilot enquiry ({rate(a.interested, a.signups)}). Outcomes include later activity to
            date.
          </p>
          <p>
            {sum('invite_shared')} invites copied or shared · {sum('shared_visit')} visits from
            shared links · {sum('plus_done')} packs reviewed · {sum('interest_view')} visits to
            plans.
          </p>
          <h3>All active pilot enquiries</h3>
          {data.products.length ? (
            data.products.map((r) => (
              <p key={r.offer}>
                {offers[r.offer]?.[0]} · {r.total} requests · {r.pending} pending
              </p>
            ))
          ) : (
            <p>No outstanding enquiries.</p>
          )}
          <details>
            <summary>Daily breakdown</summary>
            <div className="gm-scroll">
              <table>
                <thead>
                  <tr>
                    <th>Date</th>
                    {Object.values(columns).map((x) => (
                      <th key={x}>{x}</th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {days.map((d) => (
                    <tr key={d.day}>
                      <th>{d.day}</th>
                      {Object.keys(columns).map((k) => (
                        <td key={k}>{d[k] || 0}</td>
                      ))}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </details>
          <a
            className="btn"
            download={'student-activity-' + period + '.csv'}
            href={'data:text/csv;charset=utf-8,' + encodeURIComponent(csv)}
          >
            Download daily totals
          </a>
          <Sandbox />
        </>
      )}
    </section>
  )
}
