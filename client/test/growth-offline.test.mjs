import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { runInNewContext } from 'node:vm'
import { chapters } from '../src/bookshelf/academy/catalog.mjs'
import { paths, chapterUrl } from '../src/bookshelf/academy/tracks.mjs'
import { revisionDocument } from '../src/growth/offline.mjs'
import { installState, prepareInstall, promptInstall, savedPack } from '../src/growth/installState.js'

const source = readFileSync(new URL('../public/sw.js', import.meta.url), 'utf8')
const generated = source.replace('/* public-lessons */ []', JSON.stringify(chapters.map(chapterUrl)))
const manifest = JSON.parse(readFileSync(new URL('../public/manifest.webmanifest', import.meta.url), 'utf8'))
const esc = (s) => String(s).replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('>', '&gt;')
const pack = revisionDocument({ chapters, paths, esc, guides: '<p>Reading material</p>' })
test('revision pack covers every lesson with escaped questions and no script or external assets', () => {
  assert.equal(manifest.start_url, '/my-prep')
  assert.equal(manifest.id, '/student-hub')
  assert.match(pack, /data-offline-pack/)
  assert.match(pack, /noindex/)
  assert.equal(pack.match(/<article>/g).length, chapters.length)
  assert.equal(pack.match(/Hinglish hint/g).length, chapters.length)
  assert.equal(pack.match(/Reveal answer/g).length, chapters.length)
  assert.doesNotMatch(pack, /<(?:script|img|iframe|link|form)\b/i)
  for (const c of chapters) {
    for (const text of [c.interview, c.model, c.hi, c.pitfall]) assert.ok(text && pack.includes(esc(text)))
  }
})
function simulate(bad) {
  const requests = []
  const data = new Map()
  const handlers = {}
  const origin = 'https://sample.example'
  const removed = []
  let online = true
  const cache = { put: (path, r) => data.set(path, r), match: (path) => data.get(path)?.clone() }
  const self = {
    addEventListener: (type, h) => (handlers[type] = h),
    skipWaiting: () => {},
    clients: { claim: () => {} },
  }
  const caches = {
    keys: () => ['other-app', 'interviewer-offline-123', 'interviewer-offline-dev'],
    delete: (key) => removed.push(key),
    open: () => cache,
  }
  const fetch = async (req, opts) => {
    if (!online) throw Error('disconnected')
    requests.push({ req, opts })
    if (typeof req === 'string')
      return new Response(bad ? 'Login page' : pack, {
        headers: { 'Content-Type': 'text/html; charset=utf-8' },
      })
    return new Response('Latest private dashboard')
  }
  runInNewContext(generated, { self, location: { origin }, fetch, caches, URL, Response })
  const fire = (event, path = '/', params = {}) => {
    let task
    const capture = (p) => (task = p)
    handlers[event]({
      waitUntil: capture,
      respondWith: capture,
      request: { url: new URL(path, origin).href, method: 'GET', mode: 'navigate', ...params },
    })
    return task
  }
  return {
    requests,
    data,
    removed,
    fire,
    goOffline: () => {
      online = false
    },
  }
}
test('anonymous install caches only the verified public pack, never dashboards or private routes', async () => {
  const { requests, data, removed, fire, goOffline } = simulate()
  await fire('install')
  assert.equal(requests[0].req, '/offline')
  assert.equal(requests[0].opts.credentials, 'omit')
  assert.equal(requests[0].opts.redirect, 'error')
  await fire('activate')
  assert.deepEqual(removed, ['interviewer-offline-123'])
  assert.equal(await (await fire('fetch', '/my-prep')).text(), 'Latest private dashboard')
  goOffline()
  for (const url of [
    '/my-prep',
    '/learn',
    '/learn/python/variables',
    '/student-hub',
    '/',
    '/smart-revision',
    '/offline',
  ])
    assert.equal(await (await fire('fetch', url)).text(), pack)
  for (const url of [
    '/api/live-contest',
    '/learn/private/example',
    '/u/abcd',
    '/admin',
    '/placement-passport',
    '/login',
    '/?invite=abc',
    'https://elsewhere.test/learn',
  ])
    assert.equal(fire('fetch', url), undefined)
  assert.equal(fire('fetch', '/learn', { method: 'POST' }), undefined)
  assert.equal(fire('fetch', '/learn', { mode: 'cors' }), undefined)
  assert.deepEqual([...data.keys()], ['/offline'])
})
test('unverified install fails closed before any cache writes', async () => {
  const { fire, data } = simulate(true)
  await assert.rejects(fire('install'), /unavailable/)
  assert.equal(data.size, 0)
})
test('installation needs a user action and the prompt is consumed at most once', async (t) => {
  const old = Object.getOwnPropertyDescriptor(globalThis, 'window')
  const browser = new EventTarget()
  globalThis.window = browser
  t.after(() => {
    if (old) Object.defineProperty(globalThis, 'window', old)
    else delete globalThis.window
  })
  prepareInstall()
  assert.equal(installState().available, false)
  assert.equal(await savedPack(), false)
  const e = new Event('beforeinstallprompt', { cancelable: true })
  let calls = 0
  e.prompt = () => {
    calls++
  }
  e.userChoice = Promise.resolve({ outcome: 'accepted' })
  browser.dispatchEvent(e)
  assert.equal(calls, 0)
  assert.equal(installState().available, true)
  assert.equal(await promptInstall(), 'accepted')
  await promptInstall()
  assert.equal(calls, 1)
  assert.equal(installState().available, false)
  browser.dispatchEvent(new Event('appinstalled'))
  assert.equal(installState().installed, true)
  browser.caches = {
    keys: async () => ['unrelated', 'interviewer-offline-123'],
    match: async (path, { cacheName }) => path === '/offline' && cacheName === 'interviewer-offline-123',
  }
  assert.equal(await savedPack(), true)
})
