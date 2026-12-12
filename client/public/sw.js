// Only this public, self-contained page is cached. API requests and account screens pass through.
const cacheName = 'interviewer-offline-dev'
const path = '/offline'
self.addEventListener('install', (e) =>
  e.waitUntil(
    (async () => {
      const response = await fetch(path, { credentials: 'same-origin', cache: 'reload' })
      if (
        !response.ok ||
        response.redirected ||
        !(await response.clone().text()).includes('data-offline-pack')
      )
        return
      await (await caches.open(cacheName)).put(path, response)
    })(),
  ),
)
self.addEventListener('activate', (e) =>
  e.waitUntil(
    (async () => {
      const keys = await caches.keys()
      await Promise.all(
        keys
          .filter((k) => k.startsWith('interviewer-offline-') && k !== cacheName)
          .map((k) => caches.delete(k)),
      )
      await self.clients.claim()
    })(),
  ),
)
self.addEventListener('fetch', (e) => {
  const url = new URL(e.request.url)
  if (
    e.request.mode !== 'navigate' ||
    url.origin !== location.origin ||
    url.search ||
    !['/', '/student-hub', '/study-guides', path].includes(url.pathname)
  )
    return
  e.respondWith(
    fetch(e.request).catch(
      async () => (await (await caches.open(cacheName)).match(path)) || Response.error(),
    ),
  )
})
