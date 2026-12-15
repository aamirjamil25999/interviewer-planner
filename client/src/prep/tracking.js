import { visitEvents } from '../growth/metrics.mjs'
import { countsAllowed, preferenceKey, sourceEvent } from './privacy.mjs'
function allowed() {
  try {
    return countsAllowed(navigator, localStorage.getItem(preferenceKey))
  } catch {
    return false
  }
}
let attributed = false
function count(event) {
  fetch('/api/activity', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ event }),
    credentials: 'omit',
    keepalive: true,
    referrerPolicy: 'no-referrer',
  }).catch(() => {})
}
export function observeDay(firstSession = false) {
  if (!allowed()) return
  if (!attributed) {
    attributed = true
    const event = sourceEvent(location.search, document.referrer)
    if (event) count(event)
  }
  try {
    visitEvents(localStorage, Date.now(), firstSession).forEach(count)
  } catch {}
}
export function track(event) {
  if (!allowed()) return
  if (event === 'study_session_done') observeDay(true)
  count(event)
}
