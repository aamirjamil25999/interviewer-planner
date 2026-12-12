import { useState } from 'react'
import { login, signup } from '../api'

const EMPTY = { name: '', email: '', password: '' }

export default function Auth({ initialMode = 'signup', purpose = '', onDone, onBack }) {
  const [mode, setMode] = useState(initialMode)
  const [form, setForm] = useState(EMPTY)
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)

  function update(key, value) {
    setForm((current) => ({ ...current, [key]: value }))
  }

  async function submit(event) {
    event.preventDefault()
    setBusy(true)
    setError('')
    try {
      const payload = { email: form.email.trim(), password: form.password }
      const result = mode === 'signup'
        ? await signup({ ...payload, name: form.name.trim() })
        : await login(payload)
      onDone(result.user)
    } catch (err) {
      setError(err.message)
    } finally {
      setBusy(false)
    }
  }

  return (
    <main className="wrap narrow">
      <button className="text-btn" type="button" onClick={onBack}>
        ← Practice without an account
      </button>
      <p className="eyebrow">{purpose === 'admin' ? 'Admin' : mode === 'signup' ? 'Optional' : 'Welcome back'}</p>
      <h1 className="auth-title">
        {purpose === 'admin'
          ? 'Log in with an admin account to open the user list.'
          : mode === 'signup'
            ? 'Sign up to save your profile and practice with the same context.'
            : 'Log in to use the profile and scores saved on this account.'}
      </h1>
      <form className="sheet" onSubmit={submit}>
        {mode === 'signup' && (
          <label>
            Name
            <input
              value={form.name}
              onChange={(event) => update('name', event.target.value)}
              placeholder="Your name"
              required
            />
          </label>
        )}
        <label>
          Email
          <input
            type="email"
            autoComplete="email"
            value={form.email}
            onChange={(event) => update('email', event.target.value)}
            placeholder="you@email.com"
            required
          />
        </label>
        <label>
          Password
          <input
            type="password"
            autoComplete={mode === 'signup' ? 'new-password' : 'current-password'}
            value={form.password}
            onChange={(event) => update('password', event.target.value)}
            placeholder="At least 8 characters"
            minLength={8}
            required
          />
        </label>
        {mode==='login'&&<a href="/account-security">Forgot password?</a>}
        {error && <p className="error">{error}</p>}
        <button className="btn primary" type="submit" disabled={busy}>
          {busy ? 'Please wait…' : mode === 'signup' ? 'Create account' : 'Log in'}
        </button>
        <button
          className="text-btn"
          type="button"
          onClick={() => {
            setMode(mode === 'signup' ? 'login' : 'signup')
            setError('')
          }}
        >
          {mode === 'signup' ? 'Already have an account? Log in' : 'New here? Create an account'}
        </button>
      </form>
    </main>
  )
}
