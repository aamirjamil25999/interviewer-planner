import { useState, useEffect } from 'react'
import { BookOpen, Plus, ChartNoAxesCombined, PenLine, ArrowUpRight } from 'lucide-react'
import { request } from '../api'
import { validateEntry, limits, paragraphs } from '../../../server/editorial.js'
import { readReport } from './report'
import './studio.css'

const endpoint = '/api/admin/library'
const newEntry = () => ({
  kind: 'article',
  title: '',
  slug: '',
  seo: '',
  description: '',
  body: '',
  revision: 0,
  live: false,
})
const demoEntry = {
  ...newEntry(),
  title: 'How do you explain a missed deadline?',
  kind: 'question',
  slug: 'missed-deadline',
  seo: 'How to discuss a missed deadline in an interview',
  description: 'Show what changed, when you told the team and how you adjusted your next estimate.',
  body: 'Our project demo was due on Friday. On Wednesday I discovered that the sample file used a different date format. I let my team know that morning and agreed to support one format for the demo.\n\n## What I changed\n\nI added an example file to the next planning meeting. We tested it together before estimating the import work. I would bring a second file with missing dates next time.',
  revision: 1,
}
const cacheKey = 'ip:studio-demo-v1'
function demoEntries() {
  try {
    return JSON.parse(sessionStorage.getItem(cacheKey)) || [demoEntry]
  } catch {
    return [demoEntry]
  }
}
function Report({ demo }) {
  function example() {
    const csv = [
      'Top queries,Clicks,Impressions,CTR,Position',
      'mock interview,12,200,6%,8.3',
      'SQL interview practice,8,320,2.5%,9.5',
      'project viva,6,60,10%,4.1',
    ].join('\n')
    setReport({ ...readReport(csv), sample: true })
    filter('')
    setError('')
  }
  const [report, setReport] = useState(null)
  const [by, sort] = useState('clicks')
  const [term, filter] = useState('')
  const [error, setError] = useState('')
  async function upload(file) {
    if (!file) return
    try {
      if (file.size > 2_000_000) throw new Error('Use a CSV under 2 MB.')
      setReport(readReport(await file.text()))
      setError('')
      filter('')
    } catch (e) {
      setError(e.message)
      setReport(null)
    }
  }
  const rows = report?.rows
    .filter((x) => x.label.toLowerCase().includes(term.toLowerCase()))
    .sort((a, b) => (by === 'position' ? a[by] - b[by] : b[by] - a[by]))
  return (
    <section className="panel">
      <h2>Google search performance</h2>
      <p>
        Open{' '}
        <a href="https://search.google.com/search-console" target="_blank" rel="noreferrer">
          Search Console ↗
        </a>
        , choose Performance and export the results as CSV. Unzip the download and select
        Queries.csv or Pages.csv (English labels).
      </p>
      <label>
        Open a report
        <input type="file" accept=".csv,text/csv" onChange={(e) => upload(e.target.files[0])} />
      </label>
      <small>Read in this tab only. Switching sections clears the report.</small>
      {demo && !report && (
        <button className="btn" onClick={example}>
          Try sample report
        </button>
      )}
      {report?.sample && (
        <p role="status" className="sandbox">
          Example numbers only. Import a report to see your own performance.
        </p>
      )}
      {error && (
        <p className="error" role="alert">
          {error}
        </p>
      )}
      {report && (
        <>
          <div className="studio-pair">
            <label>
              Filter {report.type}
              <input type="search" value={term} onChange={(e) => filter(e.target.value)} />
            </label>
            <label>
              Sort by
              <select value={by} onChange={(e) => sort(e.target.value)}>
                <option value="clicks">Most clicks</option>
                <option value="impressions">Most impressions</option>
                <option value="ctr">Highest CTR</option>
                <option value="position">Best position</option>
              </select>
            </label>
          </div>
          <p>
            Showing {Math.min(100, rows.length)} of {rows.length} matching{' '}
            {report.type.toLowerCase()}.
          </p>
          <div className="report-table">
            <table>
              <thead>
                <tr>
                  <th>{report.type}</th>
                  <th>Clicks</th>
                  <th>Impressions</th>
                  <th>CTR</th>
                  <th>Avg. position</th>
                </tr>
              </thead>
              <tbody>
                {rows.slice(0, 100).map((row, i) => (
                  <tr key={i}>
                    <td>{row.label}</td>
                    <td>{row.clicks}</td>
                    <td>{row.impressions}</td>
                    <td>{row.ctr.toFixed(1)}%</td>
                    <td>{row.position.toFixed(1)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </>
      )}
    </section>
  )
}
export default function Studio({ demo = false }) {
  const [view, show] = useState('editor')
  const [entries, setEntries] = useState(() => (demo ? demoEntries() : []))
  const [entry, set] = useState(() => (demo ? demoEntries()[0] || newEntry() : newEntry()))
  const [message, tell] = useState('')
  const [busy, working] = useState(!demo)
  const [dirty, change] = useState(false)
  const [failed, fail] = useState(false)
  const [confirm, ask] = useState('')
  const [reading, read] = useState(false)
  function notify(s, err = false) {
    tell(s)
    fail(err)
  }
  useEffect(() => {
    if (demo) return
    let active = true
    request(endpoint)
      .then((data) => {
        if (active) setEntries(data.entries)
      })
      .catch((e) => {
        if (active) notify(e.message, true)
      })
      .finally(() => {
        if (active) working(false)
      })
    return () => {
      active = false
    }
  }, [demo])
  async function pick(slug) {
    if (dirty && !window.confirm('Discard unsaved changes?')) return
    working(true)
    ask('')
    notify('')
    read(false)
    try {
      const item = slug
        ? demo
          ? entries.find((x) => x.slug === slug)
          : await request(endpoint + '/' + slug)
        : newEntry()
      set({ ...(item.draft || item), revision: item.revision, live: item.live })
      change(false)
    } catch (e) {
      notify(e.message, true)
    } finally {
      working(false)
    }
  }
  function update(key, value) {
    set({ ...entry, [key]: value })
    change(true)
    notify('')
    ask('')
  }
  async function save(action) {
    try {
      const data = validateEntry({ ...entry, action })
      if (action !== 'save' && !demo && confirm !== action) {
        ask(action)
        notify('')
        return
      }
      working(true)
      let saved
      if (demo) {
        if (!entry.revision && entries.some((x) => x.slug === data.slug))
          throw new Error('Choose a different URL.')
        saved = {
          ...data,
          live: action === 'publish' || (entry.live && action === 'save'),
          revision: entry.revision + 1,
        }
      } else
        saved = await request(endpoint, {
          method: 'POST',
          body: JSON.stringify({ ...data, action, revision: entry.revision }),
        })
      const next = [saved, ...entries.filter((x) => x.slug !== saved.slug)]
      if (demo) sessionStorage.setItem(cacheKey, JSON.stringify(next))
      setEntries(next)
      set({ ...data, live: saved.live, revision: saved.revision })
      change(false)
      ask('')
      notify(
        (demo ? 'Demo only · ' : '') +
          { save: 'Draft saved', publish: 'Published', unpublish: 'Removed from public library' }[
            action
          ],
      )
    } catch (e) {
      notify(e.message, true)
    } finally {
      working(false)
    }
  }
  const field = (k, label, placeholder = '') => {
    const props = {
      value: entry[k],
      placeholder,
      maxLength: limits[k],
      onChange: (e) => update(k, e.target.value),
    }
    return (
      <label>
        {label}
        {k === 'body' ? (
          <textarea rows={10} {...props} />
        ) : (
          <input disabled={k === 'slug' && !!entry.revision} {...props} />
        )}
      </label>
    )
  }
  return (
    <section className="studio">
      <div className="studio-head">
        <div>
          <small>InterviewPlanner.top</small>
          <h1>Search &amp; publishing</h1>
        </div>
        <a href="/">
          Visit site <ArrowUpRight size={16} />
        </a>
      </div>
      {demo && (
        <p className="sandbox">
          Preview only · Sample content stays in this tab. No public changes. Use sample data here.
        </p>
      )}
      <div className="studio-row tabs">
        <button type="button" aria-pressed={view === 'editor'} onClick={() => show('editor')}>
          <PenLine size={17} /> Content
        </button>
        <button type="button" aria-pressed={view === 'search'} onClick={() => show('search')}>
          <ChartNoAxesCombined size={18} /> Search reports
        </button>
      </div>
      {view === 'search' ? (
        <Report demo={demo} />
      ) : (
        <div className="workbench">
          <aside className="panel">
            <div className="studio-row">
              <BookOpen size={18} />
              <strong>Library ({entries.length})</strong>
            </div>
            <button className="btn primary" disabled={busy} onClick={() => pick()}>
              <Plus size={16} /> New entry
            </button>
            {entries.map((item) => (
              <button
                className="entry"
                key={item.slug}
                disabled={busy}
                aria-pressed={!!entry.revision && item.slug === entry.slug}
                onClick={() => pick(item.slug)}
              >
                {item.title}
                <small>{item.live ? 'Published' : 'Draft'}</small>
              </button>
            ))}
          </aside>
          <section className="panel">
            <div className="studio-row">
              <h2>{entry.revision ? 'Edit entry' : 'New entry'}</h2>
              <button className="text-btn" onClick={() => read(!reading)}>
                {reading ? 'Back to editor' : 'Preview article'}
              </button>
            </div>
            {reading ? (
              <article>
                <h2>{entry.title || 'Untitled'}</h2>
                {entry.kind === 'question' && <h3>Sample answer</h3>}
                {paragraphs(entry.body).map(([tag, text], i) =>
                  tag === 'h2' ? <h3 key={i}>{text}</h3> : <p key={i}>{text}</p>,
                )}
              </article>
            ) : (
              <fieldset disabled={busy}>
                <div className="studio-pair">
                  <label>
                    Type
                    <select value={entry.kind} onChange={(e) => update('kind', e.target.value)}>
                      <option value="article">Article</option>
                      <option value="question">Interview question</option>
                    </select>
                  </label>
                  {field('slug', 'URL slug', 'my-first-interview')}
                </div>
                {field('title', entry.kind === 'question' ? 'Question' : 'Article title')}
                {field(
                  'body',
                  entry.kind === 'question' ? 'Sample answer' : 'Article body',
                  'Write a paragraph. Leave a blank line before and after each ## Heading.',
                )}
                <small>
                  Separate paragraphs with blank lines. Use ## for a heading on its own. Plain text
                  only.
                </small>
                {field('seo', 'SEO title')}
                {field('description', 'Meta description')}
              </fieldset>
            )}
            <div className="snippet">
              <small>Search preview · Google may display different wording</small>
              <p>interviewplanner.top/library/{entry.slug || 'your-url'}</p>
              <strong>{entry.seo || entry.title || 'Your title'} | InterviewPlanner.top</strong>
              <p>{entry.description || 'Write a short summary for search visitors.'}</p>
            </div>
            {message && (
              <p role="status" className={failed ? 'error' : 'fine'}>
                {message}
              </p>
            )}
            {confirm && <p>Confirm that you want to {confirm} this entry on the public website.</p>}
            <div className="studio-row">
              {confirm && (
                <button className="text-btn" onClick={() => ask('')}>
                  Cancel
                </button>
              )}
              <button className="btn" disabled={busy} onClick={() => save('save')}>
                Save draft
              </button>
              <button className="btn primary" disabled={busy} onClick={() => save('publish')}>
                {demo
                  ? 'Simulate publish'
                  : confirm === 'publish'
                    ? 'Confirm publish'
                    : entry.live
                      ? 'Publish update'
                      : 'Publish'}
              </button>
              {entry.live && (
                <button className="text-btn" disabled={busy} onClick={() => save('unpublish')}>
                  {confirm === 'unpublish' ? 'Confirm unpublish' : 'Unpublish'}
                </button>
              )}
              {entry.live && !demo && (
                <a href={'/library/' + entry.slug} target="_blank" rel="noreferrer">
                  View page ↗
                </a>
              )}
            </div>
          </section>
        </div>
      )}
    </section>
  )
}
