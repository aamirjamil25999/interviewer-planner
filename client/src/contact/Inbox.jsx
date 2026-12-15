import { useEffect, useState } from 'react'
import { Inbox, ChevronDown, Mail, RefreshCw, Check, Settings2 } from 'lucide-react'
import { request } from '../api'
import { topics, emailLink } from './topics.mjs'
import './inbox.css'

const filters = { all: 'All', new: 'New', read: 'Read', resolved: 'Resolved' }
const send = (path, body) =>
  request('/api/admin/contact' + path, { method: 'POST', body: JSON.stringify(body) })

function PublicDetails({ guard }) {
  const [settings, set] = useState(null)
  const [version, load] = useState(0)
  const [note, say] = useState('')
  const [busy, wait] = useState(false)
  useEffect(() => {
    const controller = new AbortController()
    request('/api/contact/details', { signal: controller.signal })
      .then((r) => {
        if (!controller.signal.aborted) set(r)
      })
      .catch(() => {
        if (!controller.signal.aborted) set(false)
      })
    return () => controller.abort()
  }, [version])
  async function save(event) {
    event.preventDefault()
    say('')
    wait(true)
    try {
      const details = await send('/details', { ...settings, guard })
      set(details)
      say('Public contact details saved.')
    } catch (error) {
      say(error.message)
    } finally {
      wait(false)
    }
  }
  if (settings === false)
    return (
      <button type="button" className="btn" onClick={() => load((v) => v + 1)}>
        Retry loading public details
      </button>
    )
  if (!settings) return <p role="status">Loading contact details…</p>
  return (
    <form className="inbox-edit" onSubmit={save}>
      <p>
        These details appear on the public{' '}
        <a href="/contact" target="_blank" rel="noreferrer">
          Contact page
        </a>
        . Clear either field to hide it. The form stays available.
      </p>
      <fieldset disabled={busy}>
        <label>
          Public phone number
          <input
            type="tel"
            autoComplete="off"
            value={settings.phone}
            maxLength={50}
            placeholder="Include + and country code"
            onChange={(e) => {
              set({ ...settings, phone: e.target.value })
              say('')
            }}
          />
        </label>
        <label>
          Public email
          <input
            type="email"
            autoComplete="off"
            value={settings.email}
            maxLength={254}
            placeholder="Support email address"
            onChange={(e) => {
              set({ ...settings, email: e.target.value })
              say('')
            }}
          />
        </label>
      </fieldset>
      <div className="inbox-actions">
        <button className="btn primary" disabled={busy}>
          {busy ? 'Saving…' : 'Save public details'}
        </button>
        <span role="status">{note}</span>
      </div>
    </form>
  )
}

function Message({ row, busy, update }) {
  const subject = encodeURIComponent('InterviewPlanner · ' + topics[row.topic])
  return (
    <details className="inbox-row">
      <summary>
        <span>
          <strong>{row.name}</strong> · {topics[row.topic]}
        </span>
        <small>
          {new Date(row.createdAt).toLocaleString('en-IN', {
            dateStyle: 'medium',
            timeStyle: 'short',
          })}
        </small>
        <span data-status={row.status}>{filters[row.status]}</span>
        <ChevronDown size={16} aria-hidden />
      </summary>
      <div>
        <p>{row.email}</p>
        {row.reference && <p>Reported post · {row.reference}</p>}
        <p className="inbox-text">{row.message}</p>
        <div className="inbox-actions">
          <a className="btn primary" href={emailLink(row.email) + '?subject=' + subject}>
            <Mail size={16} aria-hidden />
            Reply by email
          </a>
          {row.status === 'new' && (
            <button className="btn" disabled={busy} onClick={() => update(row.id, 'read')}>
              Mark read
            </button>
          )}
          {row.status !== 'resolved' ? (
            <button className="btn" disabled={busy} onClick={() => update(row.id, 'resolved')}>
              <Check size={16} aria-hidden />
              Resolve
            </button>
          ) : (
            <button className="btn" disabled={busy} onClick={() => update(row.id, 'new')}>
              Reopen
            </button>
          )}
        </div>
      </div>
    </details>
  )
}
export default function SupportInbox() {
  const [open, show] = useState(location.hash === '#contact')
  const [mode, choose] = useState('messages')
  const [filter, pick] = useState('all')
  const [page, turn] = useState(1)
  const [version, refresh] = useState(0)
  const [data, set] = useState(null)
  const [loading, load] = useState(true)
  const [busy, wait] = useState(false)
  const [notice, say] = useState('')
  const [error, warn] = useState('')
  useEffect(() => {
    const controller = new AbortController()
    load(true)
    warn('')
    request('/api/admin/contact?status=' + filter + '&page=' + page, { signal: controller.signal })
      .then((r) => {
        if (!controller.signal.aborted) {
          set(r)
          load(false)
        }
      })
      .catch((e) => {
        if (!controller.signal.aborted) {
          set(null)
          load(false)
          warn(e.message)
        }
      })
    return () => controller.abort()
  }, [version, filter, page])
  async function update(id, status) {
    wait(true)
    say('')
    warn('')
    try {
      await send('', { guard: data.guard, id, status })
      say(
        status === 'read'
          ? 'Marked as read.'
          : status === 'resolved'
            ? 'Message resolved.'
            : 'Message reopened.',
      )
      refresh((v) => v + 1)
    } catch (e) {
      warn(e.message)
    } finally {
      wait(false)
    }
  }
  return (
    <section id="contact" className="panel support-inbox">
      <div className="inbox-header">
        <h2>
          <button
            type="button"
            aria-expanded={open}
            aria-controls="student-messages"
            onClick={() => show(!open)}
          >
            <Inbox size={20} aria-hidden />
            Contact inbox {data && <span>{data.counts.new} new</span>}
            <ChevronDown size={17} aria-hidden />
          </button>
        </h2>
        <button
          className="btn"
          onClick={() => {
            show(true)
            choose(mode === 'settings' && open ? 'messages' : 'settings')
            say('')
          }}
        >
          <Settings2 size={17} aria-hidden />
          {mode === 'settings' && open ? 'View messages' : 'Public details'}
        </button>
      </div>
      {error && (
        <div role="alert">
          {error}{' '}
          <button type="button" className="text-btn" onClick={() => refresh((v) => v + 1)}>
            Retry
          </button>
        </div>
      )}
      <div hidden={!open} id="student-messages">
        {mode === 'settings' && data && <PublicDetails guard={data.guard} />}
        {mode === 'settings' && data && (
          <section>
            <h3>Private inbox alerts</h3>
            <p>
              Netlify sends a generic alert to the notification address configured for inbox-alert.
              The public reply address above is separate. Open this dashboard to read messages.
            </p>
            <button
              className="btn"
              disabled={busy}
              onClick={async () => {
                wait(true)
                say('')
                warn('')
                try {
                  await send('/test-alert', { guard: data.guard })
                  say('Test submitted to Netlify. Confirm delivery in your notification inbox.')
                } catch (e) {
                  warn(e.message)
                } finally {
                  wait(false)
                }
              }}
            >
              Send test alert
            </button>
          </section>
        )}
        <div role="status">{notice}</div>
        {mode === 'messages' && data && (
          <>
            <p>Messages expire after 90 days. Reply opens your email app.</p>
            <div className="inbox-actions">
              {Object.entries(filters).map(([key, label]) => (
                <button
                  className="btn"
                  key={key}
                  disabled={busy}
                  aria-pressed={filter === key}
                  onClick={() => {
                    pick(key)
                    turn(1)
                    say('')
                  }}
                >
                  {label} · {data.counts[key]}
                </button>
              ))}
              <button
                type="button"
                className="btn"
                disabled={loading || busy}
                onClick={() => {
                  refresh((v) => v + 1)
                  say('')
                }}
              >
                <RefreshCw size={15} aria-hidden />
                Refresh
              </button>
            </div>
            {!loading && (
              <>
                {data.rows.length === 0 && (
                  <p>{filter === 'all' ? 'No messages yet.' : 'No messages in this view.'}</p>
                )}
                {data.rows.map((row) => (
                  <Message key={row.id} row={row} busy={busy} update={update} />
                ))}
                {data.pages > 1 && (
                  <div className="inbox-actions">
                    <button
                      className="btn"
                      disabled={busy || data.page === 1}
                      onClick={() => turn(data.page - 1)}
                    >
                      Previous
                    </button>
                    Page {data.page} of {data.pages}
                    <button
                      className="btn"
                      disabled={busy || data.page === data.pages}
                      onClick={() => turn(data.page + 1)}
                    >
                      Next
                    </button>
                  </div>
                )}
              </>
            )}
          </>
        )}
        {loading && <p role="status">Loading inbox…</p>}
      </div>
    </section>
  )
}
