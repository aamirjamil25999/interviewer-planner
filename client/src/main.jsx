import React from 'react'
import { createRoot } from 'react-dom/client'
import App from './App'
import './styles.css'
import './prep/style.css'

import { track } from './prep/tracking'
const query = new URLSearchParams(location.search)
if (/^[0-9a-f]{24}$/.test(query.get('invite') || ''))
  sessionStorage.setItem('prep-invite', query.get('invite'))
if (query.get('from') === 'friend') track('shared_visit')
if (/^\/(practice\/|daily-challenge|hindi-mock-interview)/.test(location.pathname))
  track('practice_view')
createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <App />
  </React.StrictMode>,
)

if (import.meta.env.PROD && 'serviceWorker' in navigator && location.pathname === '/student-hub') {
  window.addEventListener('load', () => navigator.serviceWorker.register('/sw.js').catch(() => {}), {
    once: true,
  })
}
