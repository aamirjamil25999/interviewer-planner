import { useState } from 'react'
import { countsAllowed, preferenceKey } from '../prep/privacy.mjs'

export default function PrivacySettings() {
  const [choice, set] = useState(() => {
    try {
      return localStorage.getItem(preferenceKey)
    } catch {
      return 'off'
    }
  })
  const [note, show] = useState('')
  const locked = !countsAllowed(navigator, null)
  function change(on) {
    try {
      localStorage.setItem(preferenceKey, on ? 'on' : 'off')
      if (!on) localStorage.removeItem('ip:practice-days:1')
      set(on ? 'on' : 'off')
      show('Preference saved on this browser.')
    } catch {
      show('This browser blocked storage. The preference could not be saved.')
    }
  }
  return (
    <section className="sheet" aria-label="Activity preferences">
      <h2>Privacy choices</h2>
      <p>
        Essential login cookies keep your account signed in. We do not load ad trackers or session
        replay tools. You can disable the site’s optional activity counter independently of saving
        your study progress.
      </p>
      <strong role="status">
        Activity counts · {countsAllowed(navigator, choice) ? 'On' : 'Off'}
      </strong>
      {locked ? (
        <p>Your browser has requested privacy protection. Activity counts are paused.</p>
      ) : (
        <div className="row">
          <button className="btn" aria-pressed={choice === 'off'} onClick={() => change(false)}>
            Turn off counts
          </button>
          <button className="btn" aria-pressed={choice === 'on'} onClick={() => change(true)}>
            Allow counts
          </button>
        </div>
      )}
      <small aria-live="polite">{note}</small>
    </section>
  )
}
