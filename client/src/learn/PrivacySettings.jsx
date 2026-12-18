import { useEffect, useState } from 'react'
import { countsAllowed, preferenceKey } from '../prep/privacy.mjs'

function readChoice() {
  try {
    return localStorage.getItem(preferenceKey)
  } catch {
    return 'off'
  }
}

export default function PrivacySettings() {
  const [choice, set] = useState(readChoice)
  const [note, show] = useState('')
  const locked = !countsAllowed(navigator, null)
  const enabled = countsAllowed(navigator, choice)
  useEffect(() => {
    function sync(event) {
      if (event.key !== preferenceKey && event.key !== null) return
      set(readChoice())
      show('Privacy choices updated in another tab.')
    }
    window.addEventListener('storage', sync)
    return () => window.removeEventListener('storage', sync)
  }, [])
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
        This switch controls anonymous activity counts in this browser. Turning them off keeps
        your study progress. Neither choice enables ads or gives consent to personalised advertising.
      </p>
      <strong role="status">
        Activity counts · {enabled ? 'On' : 'Off'}
      </strong>
      {locked ? (
        <p>Your browser has requested privacy protection. Activity counts are paused.</p>
      ) : (
        <div className="row">
          <button className="btn" aria-pressed={!enabled} onClick={() => change(false)}>
            Turn off counts
          </button>
          <button className="btn" aria-pressed={enabled} onClick={() => change(true)}>
            Allow counts
          </button>
        </div>
      )}
      <small aria-live="polite">{note}</small>
    </section>
  )
}
