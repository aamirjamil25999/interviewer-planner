import './appearance/fonts.css'

// Keep the self-contained coding library out of interview and account pages.
if (location.pathname.replace(/\/+$/, '') === '/learn') {
  import('./bookshelf/app.jsx')
} else {
  import('./portal.jsx')
}
