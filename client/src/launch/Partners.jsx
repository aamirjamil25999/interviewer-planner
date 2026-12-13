import { useState, useEffect } from 'react'
import { Check, Copy, Printer, ArrowRight } from 'lucide-react'
import { request } from '../api'
import { track } from '../prep/tracking'
import { offers } from './offers.mjs'
const week = [
  [
    'Set a baseline',
    'Take a 10-minute assessment privately. Note one topic to practise.',
    '/skill-assessment',
  ],
  ['Work through a pattern', 'Compare two solutions to a search problem.', '/dsa-patterns'],
  ['Explain data', 'Predict which customers have no orders. Run a left join.', '/sql-visualizer'],
  ['Learn in pairs', 'Review a practice answer and give one specific improvement.', '/peer-review'],
  ['Practise under time pressure', 'Pair up for a short coding round. Discuss edge cases.', '/code-battle'],
  ['Rehearse an interview', 'Practise a scenario and a behavioural follow-up.', '/company-simulator'],
  ['Review as a group', 'Run the second assignment and compare the group summary.', '/college-league'],
]
function Ambassador() {
  const [title, write] = useState('Campus practice week'),
    [start, date] = useState(''),
    [copied, set] = useState(false)
  const url = location.origin + '/ambassadors?from=campus'
  const invitation =
    (title.trim() || 'Campus practice week') +
    (start ? ' · Starts ' + start : '') +
    '\nJoin seven days of free placement practice. We’ll try an assessment, solve challenges and practise explaining a project. Independent student event. No job or interview offer.\n' +
    url
  return (
    <>
      <div className="la-grid">
        <section className="la-card">
          <h2>Invite your club</h2>
          <label>
            Event name
            <input
              maxLength={70}
              value={title}
              onChange={(e) => {
                set(false)
                write(e.target.value)
              }}
            />
          </label>
          <label>
            Start date
            <input
              type="date"
              value={start}
              onChange={(e) => {
                set(false)
                date(e.target.value)
              }}
            />
          </label>
          <label>
            Invitation
            <textarea readOnly rows={6} onFocus={(e) => e.target.select()} value={invitation} />
          </label>
          <button
            className="la-btn"
            onClick={async () => {
              try {
                await navigator.clipboard.writeText(invitation)
                set('Copied')
                track('challenge_shared')
              } catch {
                set('Select and copy the invitation above')
              }
            }}
          >
            <Copy size={15} />
            {copied || 'Copy invitation'}
          </button>
        </section>
        <section className="la-card">
          <h2>Host the first session</h2>
          <ol>
            <li>Agree on dates with your placement cell. Ask before sharing an invite in any class group.</li>
            <li>
              <a href="/campus">Create a private group</a> and share its code only with invited students.
            </li>
            <li>
              Choose a baseline assignment in <a href="/college-league">College league</a>. Allow everyone the
              same time.
            </li>
            <li>Compare with the retest. Report group participation and improvement only with permission.</li>
          </ol>
          <p>Use a separate group for each cohort. Keep the invite code out of public announcements.</p>
          <a href="/plans?offer=organiser">Request organiser support →</a>
        </section>
      </div>
      <div className="la-row space">
        <h2>Your seven-day agenda</h2>
        <button onClick={() => window.print()}>
          <Printer size={15} />
          Print schedule
        </button>
      </div>
      <div className="la-list">
        {week.map(([name, task, path], i) => (
          <section key={name}>
            <h3>
              Day {i + 1} · {name}
            </h3>
            <a href={path}>{task} →</a>
          </section>
        ))}
      </div>
    </>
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
        <a className="la-btn" href="/placement-studio">
          Explore free tools <ArrowRight size={15} />
        </a>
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
