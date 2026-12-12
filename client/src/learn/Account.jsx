import { useEffect, useState } from 'react'
import { request } from '../api'
export default function Account({ user, login }) {
  const [link] = useState(() => new URLSearchParams(location.hash.slice(1)))
  const [mail, setMail] = useState(null),
    [feedback, F] = useState(''),
    [busy, B] = useState(false)
  const purpose = link.has('verify') ? 'verify' : link.has('reset') ? 'reset' : ''
  useEffect(() => {
    request('/api/auth/settings')
      .then((x) => setMail(x.mail))
      .catch(() => setMail(false))
  }, [])
  async function post(endpoint, data, message) {
    B(true)
    F('')
    try {
      await request('/api/auth/' + endpoint, { method: 'POST', body: JSON.stringify(data) })
      if (endpoint === 'use-link') {
        history.replaceState({}, '', '/account-security#complete')
        location.reload()
        return
      }
      F(message)
    } catch (e) {
      F(e.message)
    } finally {
      B(false)
    }
  }
  return (
    <div className="sheet">
      {link.has('complete') && <p>Done. If you reset your password, log in again.</p>}
      {user ? (
        <>
          <h2>Signed in as {user.name}</h2>
          <p>Email · {user.verified ? 'Verified' : 'Unverified'}</p>
          <button
            className="btn"
            disabled={busy}
            onClick={() => post('revoke-others', {}, 'All other sessions signed out.')}
          >
            Sign out other sessions
          </button>
          {mail && !purpose && !user.verified && (
            <button
              className="btn primary"
              disabled={busy}
              onClick={() =>
                post(
                  'send-link',
                  { purpose: 'verify' },
                  'Check your inbox. Allow two minutes between requests.',
                )
              }
            >
              Send verification email
            </button>
          )}
        </>
      ) : (
        <button className="btn" onClick={login}>
          Log in
        </button>
      )}
      {mail === false && (
        <p>
          Email verification and password reset are off on this installation. Use sample credentials in
          previews.
        </p>
      )}
      {mail && ((!user && !purpose) || purpose === 'reset' || (purpose === 'verify' && user)) && (
        <form
          className="sheet"
          onSubmit={(e) => {
            e.preventDefault()
            const data = Object.fromEntries(new FormData(e.target))
            if (purpose) post('use-link', { purpose, token: link.get(purpose), ...data }, '')
            else
              post(
                'send-link',
                { purpose: 'reset', ...data },
                'If this account exists, check your email for a link valid for 20 minutes.',
              )
          }}
        >
          <h3>{purpose === 'verify' ? 'Confirm your email' : 'Reset password'}</h3>
          {!purpose && (
            <label>
              Account email
              <input type="email" name="email" required maxLength={254} />
            </label>
          )}
          {purpose === 'reset' && (
            <label>
              New password
              <input
                name="password"
                type="password"
                autoComplete="new-password"
                minLength={8}
                maxLength={256}
                required
              />
            </label>
          )}
          <button className="btn primary" disabled={busy}>
            {!purpose
              ? 'Request reset link'
              : purpose === 'verify'
                ? 'Confirm email'
                : 'Save new password'}
          </button>
        </form>
      )}
      {purpose === 'verify' && !user && (
        <p>Log in to the account that requested this link to finish verification.</p>
      )}
      <p role="status">{feedback}</p>
    </div>
  )
}
