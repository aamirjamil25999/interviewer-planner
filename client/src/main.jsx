import './appearance/fonts.css'
import './appearance/navigation.css'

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
