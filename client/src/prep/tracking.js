import { visitEvents } from '../growth/metrics.mjs'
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
  if (navigator.doNotTrack === '1' || navigator.globalPrivacyControl === true) return
  try {
    visitEvents(localStorage, Date.now(), firstSession).forEach(count)
  } catch {}
}
export function track(event) {
  if (navigator.doNotTrack === '1' || navigator.globalPrivacyControl === true) return
  if (event === 'study_session_done') observeDay(true)
  count(event)
}
