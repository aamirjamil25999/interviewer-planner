import { useState } from 'react'
import { request } from '../api'
import { track } from '../prep/tracking'
import { referralURL } from './referral.js'
import { Copy, Share2 } from 'lucide-react'
const destinations = {
  '/daily-interview': 'Daily interview',
  '/skill-assessment': '10-minute assessment',
  '/live-contest': 'Saturday contest',
  '/placement-studio': 'Placement studio',
}
export default function Invites({ user, login }) {
  return <Share user={user} key={user?.id || 'guest'} login={login} />
}
function Share({ user, login }) {
  const [path, pick] = useState('/daily-interview'),
    [invite, set] = useState(null),
    [error, warn] = useState(''),
    [status, say] = useState(''),
    [busy, wait] = useState(false),
    [personal, usePersonal] = useState(false)
  const url = referralURL(path, personal && invite ? invite.invite : '')
  const text = 'Practise with me on InterviewPlanner · ' + destinations[path]
  async function activate() {
    wait(true)
    warn('')
    say('')
    try {
      const r = await request('/api/invites')
      set(r)
      usePersonal(true)
    } catch (e) {
      warn(e.message)
    } finally {
      wait(false)
    }
  }
  async function share(copy) {
    try {
      if (copy) await navigator.clipboard.writeText(url)
      else await navigator.share({ text, url })
      say(copy ? 'Link copied.' : 'Share sheet closed.')
      track('invite_shared')
    } catch (e) {
      if (e.name !== 'AbortError') say('Select the link above to copy it manually.')
    }
  }
  return (
    <>
      <div className="la-grid">
        <section className="la-card">
          <h2>Choose a challenge</h2>
          <label>
            Practice activity
            <select
              value={path}
              onChange={(e) => {
                pick(e.target.value)
                say('')
              }}
            >
              {Object.entries(destinations).map(([p, name]) => (
                <option key={p} value={p}>
                  {name}
                </option>
              ))}
            </select>
          </label>
          {invite && (
            <label>
              <input
                type="checkbox"
                checked={personal}
                onChange={(e) => {
                  usePersonal(e.target.checked)
                  say('')
                }}
              />{' '}
              Include my referral code
            </label>
          )}
          <label>
            Invitation link
            <input readOnly value={url} onFocus={(e) => e.target.select()} />
          </label>
          <div className="mp-actions">
            <button className="la-btn" onClick={() => share(true)}>
              <Copy size={16} /> Copy link
            </button>
            {navigator.share && (
              <button onClick={() => share(false)}>
                <Share2 size={16} /> Share
              </button>
            )}
            <a
              className="la-btn secondary"
              target="_blank"
              rel="noreferrer"
              href={'https://wa.me/?text=' + encodeURIComponent(text + ' ' + url)}
              onClick={() => track('share_opened')}
            >
              WhatsApp ↗
            </a>
          </div>
          <div role="status">{status}</div>
        </section>
        <section className="la-card">
          <h2>Referral progress</h2>
          {invite && (
            <>
              <h3>
                {invite.joined} joined · {invite.activated} finished a mock
              </h3>
              <p>{invite.finished * 30} bonus XP including any qualifying invitation you accepted.</p>
            </>
          )}
          <p>
            Enable your personal link to count new accounts that sign up from your invitation in the same tab.
            Both people earn 30 practice XP after the new student completes a mock. No cash value.
          </p>
          <small>
            Only send to people who want the invitation. Your link contains a reusable code. Friends’ names,
            scores and contact details stay private.
          </small>
          <div className="la-row">
            <button disabled={busy} onClick={user ? activate : login}>
              {user
                ? invite
                  ? 'Refresh and use my code'
                  : 'Enable referral link'
                : 'Log in for referral XP'}
            </button>
          </div>
          {error && <p role="alert">{error}</p>}
        </section>
      </div>
      <a href="/ambassadors">Plan a seven-day campus event →</a>
    </>
  )
}
