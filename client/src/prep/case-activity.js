import { observeDay } from './tracking.js'

// Static articles use the same preference and source allowlist as practice pages.
// Avoid counting browser prerenders that a reader may never see.
function countVisible() {
  if (document.visibilityState === 'visible') observeDay()
}
countVisible()
document.addEventListener('visibilitychange', countVisible)
