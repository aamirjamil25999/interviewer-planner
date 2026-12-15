import { useState, useEffect } from 'react'
import { Check, Copy, Printer, ArrowRight, CalendarDays, MessageCircle, QrCode, Download } from 'lucide-react'
import { request } from '../api'
import { track } from '../prep/tracking'
import { offers } from './offers.mjs'
import { tracks, validDate, scheduleFor, agendaFile, posterFor } from '../growth/campusToolkit.mjs'
import { dateKey } from '../bookshelf/academy/progress.mjs'
import '../growth/ambassador.css'

function Ambassador() {
  const params = new URLSearchParams(location.search)
  const [title, write] = useState('Campus practice week')
  const [start, date] = useState(() => (validDate(params.get('week')) ? params.get('week') : dateKey()))
  const [focus, pick] = useState(() =>
    Object.hasOwn(tracks, params.get('track')) ? params.get('track') : 'general',
  )
  const week = scheduleFor(start, focus)
  useEffect(() => {
    if (location.hash === '#agenda') document.getElementById('agenda')?.scrollIntoView({ block: 'start' })
  }, [])
  return (
    <div className="cp-invite">
      <div className="la-grid cp-settings">
        <section className="la-card">
          <h2>Invite your club</h2>
          <label>
            Event name · print only
            <input maxLength={70} value={title} onChange={(e) => write(e.target.value)} />
          </label>
          <label>
            Start date
            <input
              type="date"
              min="2000-01-01"
              max="2099-12-31"
              value={start}
              onChange={(e) => date(e.target.value)}
            />
          </label>
          <label>
            Practice track
            <select value={focus} onChange={(e) => pick(e.target.value)}>
              {Object.entries(tracks).map(([id, name]) => (
                <option value={id} key={id}>
                  {name}
                </option>
              ))}
            </select>
          </label>
          {week ? (
            <Invite key={week.url} week={week} />
          ) : (
            <p role="alert">Choose a valid start date between 2000 and 2099.</p>
          )}
        </section>
        <section className="la-card">
          <h2>Host the first session</h2>
          <ol>
            <li>Agree on dates with your placement cell. Ask before sharing an invite in any class group.</li>
            <li>
              <a href="/campus">Create a private group</a> and send the code separately to invited students.
            </li>
            <li>
              For a group comparison, assign a baseline in <a href="/college-league">College league</a> before
              day one. Use the same time limit for the retest.
            </li>
            <li>On day seven, compare results. Share only group summaries with permission.</li>
          </ol>
          <p>Use a separate group for each cohort. Pair and group activities may require an account.</p>
          <div className="la-feature">
            Only the start date and track go into the public schedule link. Event names stay in this tab and
            on your printed agenda. The link never grants access to a class.
          </div>
          <a href="/plans?offer=organiser">Request organiser support →</a>
        </section>
      </div>
      {week && <Agenda key={week.url} title={title} week={week} />}
    </div>
  )
}

function Invite({ week }) {
  const [note, tell] = useState('')
  const [poster, preview] = useState('')
  const [busy, setBusy] = useState(false)
  async function copy() {
    try {
      await navigator.clipboard.writeText(week.message)
      tell('Invitation copied.')
      track('challenge_shared')
    } catch {
      tell('Select the invitation above and copy it manually.')
    }
  }
  async function makePoster() {
    setBusy(true)
    tell('')
    try {
      preview(await posterFor(week))
    } catch {
      tell('Could not create a poster. You can copy the invite or print the schedule.')
    } finally {
      setBusy(false)
    }
  }
  return (
    <>
      <label>
        Invitation
        <textarea readOnly rows={6} onFocus={(e) => e.target.select()} value={week.message} />
      </label>
      <small>WhatsApp opens a draft. Choose the recipients and send it yourself.</small>
      <div className="la-row">
        <button className="la-btn" onClick={copy}>
          <Copy size={16} />
          Copy invitation
        </button>
        <a
          className="la-btn secondary"
          href={week.whatsApp}
          onClick={() => track('share_opened')}
          target="_blank"
          rel="noopener noreferrer"
        >
          <MessageCircle size={16} />
          WhatsApp
        </a>
        {!poster && (
          <button onClick={makePoster} disabled={busy}>
            <QrCode size={16} />
            {busy ? 'Preparing…' : 'Create QR poster'}
          </button>
        )}
      </div>
      {poster && (
        <div className="la-row">
          <img width="132" height="165" src={poster} alt="Seven-day challenge poster with QR code" />
          <a className="la-btn secondary" href={poster} download="campus-practice.png">
            <Download size={16} />
            Download poster
          </a>
        </div>
      )}
      <small role="status">{note}</small>
    </>
  )
}

function Agenda({ week, title }) {
  const [note, tell] = useState('')
  function calendar() {
    try {
      const data = agendaFile(week.rows[0].date, week.track)
      const a = document.createElement('a')
      a.href = URL.createObjectURL(new Blob([data], { type: 'text/calendar;charset=utf-8' }))
      a.download = 'campus-practice.ics'
      a.click()
      setTimeout(() => URL.revokeObjectURL(a.href), 30000)
      tell('Open the downloaded .ics file in your calendar to import seven all-day tasks.')
    } catch {
      tell('Calendar export unavailable. Use Print schedule to save a copy.')
    }
  }
  return (
    <section id="agenda">
      <div className="la-row space">
        <div>
          <h2>{title.trim() || 'Campus practice week'}</h2>
          <small>{week.title} · Seven-day agenda</small>
        </div>
        <div className="la-row cp-actions">
          <button onClick={calendar}>
            <CalendarDays size={16} />
            Download calendar
          </button>
          <button onClick={() => window.print()}>
            <Printer size={15} />
            Print schedule
          </button>
        </div>
      </div>
      <small role="status">{note}</small>
      <div className="la-list">
        {week.rows.map(({ name, task, date, short, path }, i) => (
          <section key={name}>
            <time dateTime={date}>{short}</time>
            <div>
              <h3>
                Day {i + 1} · {name}
              </h3>
              <a href={path}>{task} →</a>
            </div>
          </section>
        ))}
      </div>
    </section>
  )
}

export default function Partners({ slug, user, login }) {
  const [account, set] = useState(null),
    [status, notice] = useState(''),
    [busy, wait] = useState(false)
  const [offer, pick] = useState(() => {
    const id = new URLSearchParams(location.search).get('offer')
    return Object.hasOwn(offers, id) ? id : 'pro'
  })
  const [checked, confirm] = useState(false)
  useEffect(() => {
    if (!user || slug !== 'plans') {
      set(null)
      return
    }
    const c = new AbortController()
    request('/api/pilots', { signal: c.signal })
      .then((data) => {
        if (!c.signal.aborted) set(data)
      })
      .catch((e) => {
        if (!c.signal.aborted) notice(e.message)
      })
    return () => c.abort()
  }, [user, slug])
  if (slug === 'ambassadors') return <Ambassador />
  async function update(action) {
    if (busy || !account) return
    wait(true)
    notice('')
    try {
      const res = await request('/api/pilots', {
        method: 'POST',
        body: JSON.stringify({ token: account.guard, offer, action, consent: checked }),
      })
      set(res)
      confirm(false)
      notice(action === 'withdraw' ? 'Request withdrawn.' : 'Interest registered. No charge or subscription.')
    } catch (e) {
      notice(e.message)
    } finally {
      wait(false)
    }
  }
  const active = account?.items.some((i) => i.offer === offer)
  return (
    <>
      <section className="la-card">
        <h2>Free practice · ₹0</h2>
        <p>Keep using lessons, mock interviews, the placement passport and college groups for free.</p>
        <div className="la-row"><a className="la-btn" href="/practice-plus">Try the practice pack · ₹0</a>
        <a className="la-btn secondary" href="/placement-studio">
          Explore free tools <ArrowRight size={15} />
        </a></div>
      </section>
      <h2 style={{ marginTop: 32 }}>Pilot interest</h2>
      <p>
        These are proposed prices. We’re collecting requests before launching paid services. No payment,
        subscription or automatic billing.
      </p>
      <div className="la-split">
        <section className="la-choice">
          {Object.entries(offers).map(([k, [name, price]]) => (
            <button
              key={k}
              disabled={busy}
              aria-pressed={k === offer}
              onClick={() => {
                const url = new URL(location.href)
                url.searchParams.set('offer', k)
                history.replaceState(history.state, '', url)
                pick(k)
                confirm(false)
                notice('')
              }}
            >
              {account?.items.some((row) => row.offer === k) && <Check size={14} />}
              {name} · {price}
            </button>
          ))}
        </section>
        <section className="la-card">
          <h2>{offers[offer][0]}</h2>
          <p>{offers[offer][2]}</p>
          {!user ? (
            <>
              <p>Use your account to request a follow-up. You can withdraw here at any time.</p>
              <button className="la-btn" onClick={login}>
                Log in to enquire
              </button>
            </>
          ) : account ? (
            active ? (
              <>
                <p>Your request is registered.</p>
                <button onClick={() => update('withdraw')} disabled={busy}>
                  Withdraw request
                </button>
              </>
            ) : (
              <>
                <label className="la-check">
                  <input type="checkbox" checked={checked} onChange={(e) => confirm(e.target.checked)} />I
                  agree to share my interest and account email ({account.email}) with InterviewPlanner admins
                  so they can contact me about this pilot.
                </label>
                <button className="la-btn" onClick={() => update('request')} disabled={busy || !checked}>
                  Register interest
                </button>
              </>
            )
          ) : (
            !status && <p>Checking your requests…</p>
          )}
          <p role="status">{status}</p>
          <small>
            You can withdraw before launch. See <a href="/privacy">privacy details</a>.
          </small>
        </section>
      </div>
    </>
  )
}
