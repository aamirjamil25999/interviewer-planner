import './appearance/fonts.css'
import './workshops/workshop.css'
import './appearance/navigation.css'

import { observeDay } from './prep/tracking'
if (location.pathname !== '/admin' && !location.pathname.startsWith('/u/')) {
  observeDay()
  window.addEventListener('pageshow',e=>{if(e.persisted)observeDay()})
  document.addEventListener('visibilitychange',()=>{if(!document.hidden)observeDay()})
}
function showReadingView(error) {
  // A failed chunk must leave the original, readable page available.
  document.getElementById('route-opening')?.remove()
  console.error(error)
}

// Separate statements keep Vite's CSS preload lists distinct for each entry.
if (/^\/learn(?:\/|$)/.test(location.pathname)) {
  import('./bookshelf/app.jsx').catch(showReadingView)
} else {
  import('./portal.jsx').catch(showReadingView)
}
