import { useState } from 'react'
import { dayKey, save, read } from '../prep/logic'
import { matchRules, safeLink, download } from './student'
import PlacementCalendar from './PlacementCalendar'
import { verifiedSources, placementIntro, placementsICS, datesFor } from './placements.mjs'
const sources = [
  ['Microsoft', 'Students', 'https://careers.microsoft.com/v2/global/en/students'],
  ['Amazon', 'Students', 'https://www.amazon.jobs/content/en/career-programs/university'],
  ['AICTE', 'Internships', 'https://internship.aicte-india.org/'],
  ['TCS', 'Graduates', 'https://www.tcs.com/careers/india'],
  ['Infosys', 'Graduates', 'https://www.infosys.com/careers/graduates.html'],
  ['National Career Service', 'Government', 'https://www.ncs.gov.in/pages/govt-job-vacancies.aspx'],
]
function Eligibility() {
  const [values, set] = useState(Array(6).fill(''))
  const results = matchRules(values)
  return (
    <details className="sheet">
      <summary>Check eligibility against a posting</summary>
      <p>
        Enter the criteria printed in the listing. Missing or invalid values stay unchecked. Use
        CGPA out of 10.
      </p>
      <div className="pair">
        {[
          'Your CGPA',
          'Minimum CGPA',
          'Graduation year',
          'Required year',
          'Active backlogs',
          'Maximum allowed',
        ].map((label, i) => (
          <label key={label}>
            {label}
            <input
              type="number"
              step={i < 2 ? '0.01' : 1}
              min={i === 2 || i === 3 ? 1900 : 0}
              max={i < 2 ? 10 : i < 4 ? 2200 : 999}
              value={values[i]}
              onChange={(e) => {
                set(values.map((v, j) => (i === j ? e.target.value : v)))
              }}
            />
          </label>
        ))}
      </div>
      <div className="row">
        {results.map(([label, ok]) => (
          <strong key={label}>
            {label} · {ok === null ? 'Unchecked' : ok ? 'Matches' : 'Outside criteria'}
          </strong>
        ))}
      </div>
      <small>Confirm the full requirements with the employer.</small>
    </details>
  )
}
function calendar(item) {
  const text = placementsICS(datesFor([item]).filter((event) => event.kind === 'Apply by'))
  download('application.ics', text, 'text/calendar')
}
export default function Jobs({ onMock }) {
  const [filter, F] = useState('All'),
    [jobs, J] = useState(() => read('applications')),
    [saved, S] = useState(() => read('portals')),
    [view, V] = useState('All'),
    [error, E] = useState('')
  function update(list) {
    if (!save('applications', list)) {
      E('Allow browser storage to track applications.')
      return false
    }
    J(list)
    E('')
    return true
  }
  function add(e) {
    e.preventDefault()
    const data = Object.fromEntries(new FormData(e.target))
    if (!data.title.trim() || (data.url && !safeLink(data.url)))
      return E('Enter a role and use HTTPS for the optional posting link.')
    if (
      update([
        ...jobs,
        { ...data, url: safeLink(data.url), status: 'Saved', id: crypto.randomUUID() },
      ])
    ) {
      V('All')
      e.target.reset()
    }
  }
  return (
    <>
      <PlacementCalendar jobs={jobs} />
      <details className="sheet">
        <summary>Hiring updates from official sources</summary>
        <p>{placementIntro}</p>
        {verifiedSources.map(([name, group, url, note]) => (
          <div key={name}>
            <a href={url} target="_blank" rel="noreferrer">
              {name} · {group} ↗
            </a>
            <p>{note}</p>
          </div>
        ))}
      </details>
      <div className="split">
        <section className="sheet">
          <h2>Official career portals</h2>
          <small>Open a portal to see current vacancies, location and deadlines.</small>
          <select aria-label="Portal category" value={filter} onChange={(e) => F(e.target.value)}>
            {['All', 'Bookmarks', ...new Set(sources.map((s) => s[1]))].map((s) => (
              <option key={s}>{s}</option>
            ))}
          </select>
          {sources
            .filter(
              ([name, group]) =>
                filter === 'All' ||
                filter === group ||
                (filter === 'Bookmarks' && saved.includes(name)),
            )
            .map(([name, group, url]) => (
              <div className="row between" key={name}>
                <div>
                  <a href={url} rel="noreferrer" target="_blank">
                    {name} ↗
                  </a>
                  <small>{group}</small>
                </div>
                <button
                  className="text-btn"
                  aria-pressed={saved.includes(name)}
                  onClick={() => {
                    const list = saved.includes(name)
                      ? saved.filter((n) => n !== name)
                      : [...saved, name]
                    if (save('portals', list)) S(list)
                  }}
                >
                  {saved.includes(name) ? '★ Saved' : '☆ Save'}
                </button>
              </div>
            ))}
          {filter === 'Bookmarks' && !saved.length && <p>Save a portal first.</p>}
          <a href="/company">Practise by company</a>
        </section>
        <form className="sheet" onSubmit={add}>
          <h2>Track a posting</h2>
          <label>
            Company and role
            <input name="title" required maxLength={90} />
          </label>
          <label>
            Posting link
            <input type="url" name="url" placeholder="https://" maxLength={500} />
          </label>
          <label>
            Work mode
            <select name="mode">
              <option>Unspecified</option>
              <option>Remote</option>
              <option>Hybrid</option>
              <option>On-site</option>
            </select>
          </label>
          <label>
            Apply by
            <input name="deadline" type="date" min="1900-01-01" max="9999-12-31" />
          </label>
          <small>Stored only in this browser. Avoid private links or personal details.</small>
          <button className="btn primary">Add application</button>
          {error && <p role="alert">{error}</p>}
        </form>
      </div>
      <Eligibility />
      <section className="sheet">
        <div className="row between">
          <h2>Applications · {jobs.length}</h2>
          <select aria-label="Filter applications" value={view} onChange={(e) => V(e.target.value)}>
            {['All', 'Remote', 'Hybrid', 'On-site', 'Unspecified'].map((x) => (
              <option key={x}>{x}</option>
            ))}
          </select>
        </div>
        {jobs
          .filter((x) => view === 'All' || x.mode === view)
          .sort((a, b) => (a.deadline || 'z').localeCompare(b.deadline || 'z'))
          .map((x) => (
            <div className="sheet" key={x.id}>
              <strong>
                {x.title} · {x.mode}
              </strong>
              {safeLink(x.url) && (
                <a href={safeLink(x.url)} rel="noreferrer" target="_blank">
                  View posting ↗
                </a>
              )}
              <div className="row">
                {['Saved', 'Applied'].includes(x.status) && (
                  <label>
                    Application deadline
                    <input
                      type="date"
                      min="1900-01-01"
                      max="9999-12-31"
                      value={x.deadline || ''}
                      onChange={(e) =>
                        update(
                          jobs.map((j) => (j.id === x.id ? { ...j, deadline: e.target.value } : j)),
                        )
                      }
                    />
                  </label>
                )}
                {!['Offer', 'Closed'].includes(x.status) && (
                  <label>
                    Interview date
                    <input
                      type="date"
                      min="1900-01-01"
                      max="9999-12-31"
                      value={x.interview || ''}
                      onChange={(e) =>
                        update(
                          jobs.map((j) =>
                            j.id === x.id ? { ...j, interview: e.target.value } : j,
                          ),
                        )
                      }
                    />
                  </label>
                )}
              </div>
              {x.deadline && x.status === 'Saved' && (
                <div className="row">
                  {x.deadline < dayKey() ? 'Deadline passed' : 'Apply by'} {x.deadline}
                  <button className="text-btn" onClick={() => calendar(x)}>
                    Export calendar date
                  </button>
                </div>
              )}
              <div className="row">
                <select
                  aria-label={'Status for ' + x.title}
                  value={x.status}
                  onChange={(e) =>
                    update(jobs.map((j) => (j.id === x.id ? { ...j, status: e.target.value } : j)))
                  }
                >
                  {['Saved', 'Applied', 'Interview', 'Offer', 'Closed'].map((n) => (
                    <option key={n}>{n}</option>
                  ))}
                </select>
                <button className="btn" onClick={() => onMock('', x.title)}>
                  Prepare mock
                </button>
                <button
                  className="text-btn"
                  onClick={() => {
                    if (confirm('Remove this application?'))
                      update(jobs.filter((j) => j.id !== x.id))
                  }}
                >
                  Remove
                </button>
              </div>
            </div>
          ))}
      </section>
    </>
  )
}
