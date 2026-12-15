// Attach once in the portal entry, before the dashboard chunk is requested.
let installEvent = null
let installed = false
export function installState() {
  return {
    available: Boolean(installEvent),
    installed:
      installed || window.matchMedia?.('(display-mode: standalone)').matches || navigator.standalone === true,
  }
}
function notify() {
  window.dispatchEvent(new Event('ip-install-state'))
}
export function prepareInstall() {
  window.addEventListener('beforeinstallprompt', (e) => {
    e.preventDefault()
    installEvent = e
    notify()
  })
  window.addEventListener('appinstalled', () => {
    installed = true
    installEvent = null
    notify()
  })
}
export async function promptInstall() {
  const pending = installEvent
  if (!pending) return
  installEvent = null
  notify()
  await pending.prompt()
  return (await pending.userChoice)?.outcome
}
export async function savedPack() {
  if (!('caches' in window)) return false
  // Do not open a new cache during detection.
  const names = await window.caches.keys()
  for (const cacheName of names) {
    if (
      cacheName.startsWith('interviewer-offline-') &&
      (await window.caches.match('/offline', { cacheName }))
    )
      return true
  }
  return false
}
