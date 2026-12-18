import { readFileSync as read, readdirSync } from 'node:fs'
import { gzipSync } from 'node:zlib'
import assert from 'node:assert/strict'
import { cases } from './src/learn/cases.mjs'
import { examples, toolExamples } from './src/workshops/catalog.mjs'
import { reporting } from './src/contact/reporting.mjs'
import { indexable } from './publishing.js'

const navigation = new Map()
const remaining = new Set(Object.keys(examples))
const seen = new Map(),
  descriptions = new Map(),
  links = new Set(),
  short = [],
  bytes = []
const text = (s) =>
  s
    .replace(/<script[^>]*>[\s\S]*?<\/script>|<style>[\s\S]*?<\/style>/g, '')
    .replace(/<[^>]+>/g, ' ')
    .replace(/\s+/g, ' ')
    .trim()
const files = new Set(readdirSync('dist', { recursive: true }))
for (const file of files) {
  if (!file.endsWith('.html')) continue
  const route = file === 'index.html' ? '/' : '/' + file.slice(0, -5)
  const html = read('dist/' + file, 'utf8')
  for (const [, link] of html.matchAll(/(?:href|src)="(\/[^"]*)"/g)) {
    const dest = link.split(/[?#]/)[0]
    links.add(dest)
    assert(
      dest === '/' || (dest === '/library' && process.env.PLANNER_SITE === 'netlify') || files.has(dest.slice(1)) || files.has(dest.slice(1) + '.html'),
      route + ' → ' + dest,
    )
  }
  if (!indexable(route) || route === '/offline') continue
  const destinations = [...html.matchAll(/<a\b[^>]*?\bhref="(\/[^"?#]*)/gi)].map(match => match[1])
  navigation.set(route, destinations)
  const body = text(html.split('<body>')[1] || html)
  assert.doesNotMatch(body, /\{domain\}|\b(?:this|every|the) a shopping app\b/i, route)
  for (const page of ['/contact', '/privacy', '/terms']) {
    assert(destinations.includes(page), route + ' must link to ' + page)
  }
  if (examples[route]) {
    assert.equal(html.split('id="worked-case"').length, 2, route)
    assert(html.includes('<summary>Compare your answer</summary>'), route)
    assert.equal(html.includes(' data-workshop'), !!toolExamples[route], route)
    remaining.delete(route)
  }
  if (route.startsWith('/learn/')) {
    const loaded = [...html.matchAll(/rel="modulepreload" href="\/assets\/track-([^"]+)"/g)]
    assert.equal(loaded.length, 1, route)
    assert(loaded[0][1].startsWith(route.split('/')[2] + '-'), route)
  }
  if (route === '/contact') for (const [heading] of reporting) assert(body.includes(heading))
  if (route === '/terms') assert(body.includes('Sharing a question safely'))
  const count = body.split(' ').length
  assert(!seen.has(body), 'Duplicate ' + route + ' ' + seen.get(body))
  seen.set(body, route)
  const desc = html.match(/name="description" content="([^"]+)"/)?.[1]
  assert(desc && !descriptions.has(desc), 'Missing or repeated description at ' + route)
  descriptions.set(desc, route)
  if (count < 100) short.push([route, count])
  if (cases.some((c) => c.path === route)) {
    assert(
      count >= 180 && html.includes('Report an error') && html.includes('datePublished'),
      route,
    )
    bytes.push(gzipSync(html).length)
  }
}
assert.deepEqual([...remaining], [], 'Each workshop needs an indexable reading view')
// Follow only anchors on indexable pages. Links in the sitemap or in the
// client-side search palette alone do not give a reader a route from home.
const reachable = new Set(['/'])
for (const page of reachable) {
  for (const target of navigation.get(page) || []) {
    if (navigation.has(target)) reachable.add(target)
  }
}
assert.deepEqual([...navigation.keys()].filter(page => !reachable.has(page)), [], 'Unreachable reading views')
assert.equal(bytes.length, 20)
console.log({
  pages: seen.size,
  reachable: reachable.size,
  links: links.size,
  short,
  caseBytes: [Math.min(...bytes), Math.max(...bytes)],
})
