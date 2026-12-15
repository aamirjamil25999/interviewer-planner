// The only cache entry is the static, anonymous revision document. Even a
// signed-in visit to /my-prep never writes a dashboard response to storage.
const cacheName = 'interviewer-offline-dev'
const path = '/offline'
// The build inserts the exact paths of public lessons. No prefix matching.
const lessons = /* public-lessons */ []
const publicPaths = new Set([
  ...lessons,
  '/',
  '/student-hub',
  '/study-guides',
  '/learn',
  '/my-prep',
  '/placement-studio',
  '/daily-interview',
  '/smart-revision',
  '/prep-coach',
  path,
])
self.addEventListener('install', (event) =>
  event.waitUntil(
    (async () => {
      const response = await fetch(path, { credentials: 'omit', cache: 'reload', redirect: 'error' })
      if (
        !response.ok ||
        response.redirected ||
        !response.headers.get('Content-Type')?.startsWith('text/html') ||
        !(await response.clone().text()).includes('data-offline-pack')
      ) {
        // Failing installation preserves an older, valid pack.
        throw Error('Revision document unavailable')
      }
      await (await caches.open(cacheName)).put(path, response)
      await self.skipWaiting()
    })(),
  ),
)
self.addEventListener('activate', (event) =>
  event.waitUntil(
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
self.addEventListener('fetch', (event) => {
  const request = event.request
  if (request.method !== 'GET' || request.mode !== 'navigate') return
  const url = new URL(request.url)
  if (url.origin !== location.origin || url.search || !publicPaths.has(url.pathname)) return
  event.respondWith(
    fetch(request).catch(async () => (await (await caches.open(cacheName)).match(path)) || Response.error()),
  )
})
