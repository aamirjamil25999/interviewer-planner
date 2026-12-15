import { readFileSync as read, readdirSync } from 'node:fs'
import { gzipSync } from 'node:zlib'
import assert from 'node:assert/strict'
import { cases } from './src/learn/cases.mjs'
import { indexable } from './publishing.js'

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
      dest === '/' || files.has(dest.slice(1)) || files.has(dest.slice(1) + '.html'),
      route + ' → ' + dest,
    )
  }
  if (!indexable(route) || route === '/offline') continue
  const body = text(html.split('<body>')[1] || html)
  const count = body.split(' ').length
  assert(!seen.has(body), 'Duplicate ' + route + ' ' + seen.get(body))
  seen.set(body, route)
  const desc = html.match(/name="description" content="([^"]+)"/)?.[1]
  if (descriptions.has(desc)) console.log('Shared description', route, descriptions.get(desc))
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
assert.equal(bytes.length, 20)
console.log({
  pages: seen.size,
  links: links.size,
  short,
  caseBytes: [Math.min(...bytes), Math.max(...bytes)],
})
