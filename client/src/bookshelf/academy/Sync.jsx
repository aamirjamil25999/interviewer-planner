import { useEffect, useState } from 'react'
import { ArrowUpRight, Cloud, RefreshCw, Trophy } from 'lucide-react'
import { request } from '../../api.js'
import './sync.css'

const ownerKey = 'interviewplanner.bookshelf.owner.v1'
const post = (path, body) => request('/api/academy/' + path, { method: 'POST', body: JSON.stringify(body) })
const entries = (map) => Object.keys(map || {}).length
const groupLink = (label) => (
  <a className="sync-link" href="/campus" target="_blank" rel="noopener noreferrer">
    {label}<ArrowUpRight size={15} aria-hidden="true" />
  </a>
)

// The two local learning stores also work while signed out. An account change
// must never automatically attach someone else's completions to a new account.
function canMerge(owner) {
  try {
    const previous = localStorage.getItem(ownerKey)
    return !previous || previous === owner
  } catch {
    return false
  }
}

export default function Sync({ progress, merge, legacy, mergeLegacy }) {
  const [account, setAccount] = useState(null)
  const [consent, consentToMerge] = useState(false)
  const [busy, setBusy] = useState(true)
  const [message, notify] = useState('')
  const [revision, reload] = useState(0)

  useEffect(() => {
    const controller = new AbortController()
    setBusy(true)
    setAccount(null)
    consentToMerge(false)
    notify('')
    request('/api/academy', { signal: controller.signal })
      .then((result) => {
        if (!controller.signal.aborted) setAccount(result)
      })
      .catch(() => {
        if (!controller.signal.aborted) notify('Could not reach your account. Your local work is still available.')
      })
      .finally(() => {
        if (!controller.signal.aborted) setBusy(false)
      })
    return () => controller.abort()
  }, [revision])

  const available = account?.signedIn && canMerge(account.owner)
  const local = entries(progress?.solved) + entries(legacy?.won)

  async function update(action) {
    if (busy || !account?.signedIn) return
    setBusy(true)
    notify('')
    consentToMerge(false)
    try {
      if (action === 'sync') {
        if (!consent || !canMerge(account.owner)) throw new Error('Refresh and check your account first.')
        const { solved = {}, interviews = {}, activity = {} } = progress || {}
        const result = await post('sync', {
          guard: account.guard,
          history: { solved, interviews, activity, won: legacy?.won || {} },
        })
        if (!canMerge(account.owner)) throw new Error('Another account used this browser. Refresh to continue.')
        localStorage.setItem(ownerKey, account.owner)
        const { won, ...merged } = result.history
        merge(merged)
        mergeLegacy({ won })
        setAccount(result.overview)
        notify('Progress merged. Sync again on your other device to pick up these completions.')
      } else {
        const result = await post('board', {
          guard: account.guard,
          alias: account.alias,
          score: account.score,
          action,
        })
        setAccount(result)
        notify(action === 'share' ? 'Score shared with your group.' : 'Your score is off the leaderboard.')
      }
    } catch (err) {
      notify(err.message || 'Could not connect. Refresh and try again.')
    } finally {
      setBusy(false)
    }
  }

  return (
    <section className="academy-sync" aria-label="Account and college" aria-busy={busy}>
      <header>
        <h2><Cloud size={19} /> Progress sync</h2>
        <button type="button" disabled={busy} onClick={() => reload((v) => v + 1)}>
          <RefreshCw size={14} /> Refresh
        </button>
      </header>
      {account?.signedIn === false && (
        <>
          <p>Sign in to merge completions across devices and join a private college leaderboard.
            Your work stays here until you choose to sync.</p>
          <p>{groupLink('Log in on the campus page')} Then return here and press Refresh.</p>
        </>
      )}
      {!account && busy && <p>Checking your account…</p>}
      {account?.signedIn && (
        <>
          <p><strong>{account.name}</strong> · {local} completed here · {account.score ?? 0} on account</p>
          {account.temporary && <p className="sync-note">Local preview. Account data resets when the test server restarts.</p>}
          {available ? (
            <>
              <p>Merge questions, chapter completions, interview checks and daily activity once.
                Notes, code and review reminders stay on this device. People using this browser can see local progress.</p>
              <div className="sync-action">
                <label>
                  <input type="checkbox" checked={consent} disabled={busy}
                    onChange={(event) => consentToMerge(event.target.checked)} />
                  This progress is mine. Merge it with my account.
                </label>
                <button type="button" className="sync-primary" disabled={!consent || busy} onClick={() => update('sync')}>
                  Sync now
                </button>
              </div>
            </>
          ) : (
            <p>This browser has another account’s progress or storage is blocked.
              Use your own browser profile with storage enabled to sync.</p>
          )}

          <h2><Trophy size={18} /> College leaderboard</h2>
          {account.alias ? (
            <>
              <p>Anyone who joins your campus group with its invite code can see the count you share as
                {' '}<strong>{account.alias}</strong>. Scores are self-reported. Syncing never publishes a new score.</p>
              <div className="sync-action">
                {account.score > 0 && account.shared !== account.score && (
                  <button type="button" disabled={busy} onClick={() => update('share')}>
                    Share score of {account.score}
                  </button>
                )}
                {account.shared != null && (
                  <button type="button" disabled={busy} onClick={() => update('hide')}>Remove my score</button>
                )}
                {!account.score && <span>Sync a completed question to share a score.</span>}
                {groupLink('Manage group')}
              </div>
              {account.rows.length > 0 ? (
                <table>
                  <caption>Top 100 by questions and chapters completed</caption>
                  <thead><tr><th>Rank</th><th>Alias</th><th>Completed</th></tr></thead>
                  <tbody>{account.rows.map((row, i) => (
                    <tr key={i}>
                      <td>{row.position}</td>
                      <td>{row.alias}{row.alias === account.alias && <strong> (you)</strong>}</td>
                      <td>{row.score}</td>
                    </tr>
                  ))}</tbody>
                </table>
              ) : <p>No shared scores yet.</p>}
            </>
          ) : (
            <p>{groupLink('Join or create a campus group')} to compare your score with classmates.
              Come back and refresh to see the board. Sharing your score is optional.</p>
          )}
        </>
      )}
      {message && <p role="status" className="sync-note">{message}</p>}
    </section>
  )
}
