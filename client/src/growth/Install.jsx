import { useState, useEffect } from 'react'
import { BookOpen, Download, WifiOff } from 'lucide-react'
import lessons from '../../node_modules/.practice/index.json' with { type: 'json' }
import { installState, promptInstall, savedPack } from './installState.js'

export default function Install() {
  const [{ available, installed }, set] = useState(installState)
  const [saved, ready] = useState(false)
  const [note, say] = useState('')
  useEffect(() => {
    let mounted = true
    const refresh = () => set(installState())
    const check = () =>
      savedPack()
        .then((found) => {
          if (mounted) ready(found)
        })
        .catch(() => {})
    window.addEventListener('ip-install-state', refresh)
    navigator.serviceWorker?.addEventListener('controllerchange', check)
    check()
    refresh()
    return () => {
      mounted = false
      window.removeEventListener('ip-install-state', refresh)
      navigator.serviceWorker?.removeEventListener('controllerchange', check)
    }
  }, [])
  async function install() {
    try {
      const outcome = await promptInstall()
      say(
        outcome === 'accepted' ? 'Installation requested.' : 'You can install later from your browser menu.',
      )
    } catch {
      say('Open the browser menu for installation options.')
    }
  }
  return (
    <section className="la-card">
      <div className="la-row">
        <WifiOff size={19} />
        <h2 style={{ margin: 0 }}>Offline revision</h2>
      </div>
      <p>
        Practise {lessons.length} interview questions with Hinglish hints and worked answers. Your dashboard,
        account and live tools need a connection.
      </p>
      <div className="la-row">
        <a className="la-btn" href="/offline">
          <BookOpen size={17} />
          Open revision pack
        </a>
        {!installed && available && (
          <button onClick={install}>
            <Download size={16} />
            Install app
          </button>
        )}
      </div>
      <p role="status">
        {saved
          ? 'Revision pack saved in this browser. Open My preparation or Bookshelf offline to use it.'
          : 'Offline access is not confirmed yet. Keep this page online while the pack downloads in supported browsers.'}
      </p>
      {!installed && note && <p role="status">{note}</p>}
      {installed ? (
        <small>App installed on this device</small>
      ) : (
        <details>
          <summary>How to install on your device</summary>
          <p>
            <strong>Android</strong> · Open the Chrome menu and choose Install app or Add to Home screen.
          </p>
          <p>
            <strong>iPhone or iPad</strong> · Open this site in Safari, tap Share, then Add to Home Screen and
            confirm.
          </p>
          <p>
            <strong>Desktop</strong> · Look for the install icon in the address bar or your browser menu.
            Installation options vary by browser.
          </p>
        </details>
      )}
    </section>
  )
}
