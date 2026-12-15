import React from 'react'
import { createRoot } from 'react-dom/client'
import App from './App'
import './styles.css'
import './prep/style.css'
import './harbour-theme.css'
import './appearance/header.css'

import { track } from './prep/tracking'
const query = new URLSearchParams(location.search)
if (/^[0-9a-f]{24}$/.test(query.get('invite') || '')) {
  try { sessionStorage.setItem('prep-invite', query.get('invite')) } catch {}
}
if (query.get('from') === 'friend') track('shared_visit')
if (/^\/(practice\/|daily-challenge|hindi-mock-interview)/.test(location.pathname))
  track('practice_view')
const demo = __PREVIEW__ && location.pathname === '/admin' && query.get('demo') === 'studio'
const Studio = React.lazy(() => import('./studio/Studio'))
createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    {demo ? (
      <main className="demo-studio">
        <React.Suspense fallback="Opening editor…">
          <Studio demo />
        </React.Suspense>
      </main>
    ) : (
      <App />
    )}
  </React.StrictMode>,
)

import { prepareInstall } from './growth/installState.js'
if (import.meta.env.PROD && 'serviceWorker' in navigator) {
  const path = location.pathname.replace(/\/+$/, '') || '/'
  if (path === '/my-prep') prepareInstall()
  if (['/', '/student-hub', '/my-prep', '/daily-interview', '/placement-studio'].includes(path)) {
    const register = () => navigator.serviceWorker.register('/sw.js').catch(() => {})
    if (document.readyState === 'complete') register()
    else window.addEventListener('load', register, { once: true })
  }
}
