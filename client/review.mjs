import { readFile, readdir } from 'node:fs/promises'
import { PDFDocument } from 'pdf-lib'
import { gzipSync } from 'node:zlib'
import { join } from 'node:path'
import assert from 'node:assert/strict'
import { indexable, publishing, candidates } from './publishing.js'
import { guides, information } from './src/learn/guides.js'
import { drills } from './src/learn/drills.js'
import { articles } from './src/learn/paths.js'
import { tools } from './src/learn/tools.js'
import { planOptions, mockLabel } from './src/prep/planOptions.js'
import { brand, startingPoints } from './src/search.js'
import { pages, questions } from './src/prep/catalog.js'
import { books, href, total } from './src/bookshelf/books.mjs'

const { base, preview, adsTxt, client, google } = publishing(process.env)
const files = await readdir('dist', { recursive: true })
const entry = files.find((f) => /^assets\/index-.*\.js$/.test(f))
const initial = gzipSync(await readFile(join('dist', entry))).length
assert(initial < 70000, 'Review homepage bundle growth before release')
console.log('Compressed JS entry in bytes', initial)
const routes = new Set([
  '/learn',
  ...Object.keys(pages),
  ...articles.map((k) => '/' + k),
  ...Object.keys(tools).map((k) => '/' + k),
])
const sitemap = files.includes('sitemap.xml') ? await readFile('dist/sitemap.xml', 'utf8') : ''
if (preview) assert.equal(sitemap, '')
assert.equal(files.includes('ads.txt') ? await readFile('dist/ads.txt', 'utf8') : '', adsTxt)
for (const id of ['hr', 'java', 'python', 'sql', 'analyst-resume', 'developer-resume']) {
  const pdf = await PDFDocument.load(await readFile('dist/resources/' + id + '.pdf'))
  const count = pdf.getPageCount()
  assert(id.endsWith('-resume') ? count === 1 : count > 5, 'Check page count for ' + id)
}
const sections = new Set()
const searchTitles = new Set()
for (const key of candidates) assert(Object.hasOwn(guides, key))
for (const [key, data] of Object.entries(guides)) {
  assert(articles.includes(key))
  assert(drills[key] && routes.has('/practice/' + data[2]))
  for (const [, p] of data[3]) {
    assert(!sections.has(p), 'Duplicate article section in ' + key)
    sections.add(p)
  }
}
for (const key of Object.keys(information)) assert(articles.includes(key))
for (const name of files.filter((f) => /\.(html|js)$/.test(f))) {
  const html = await readFile(join('dist', name), 'utf8')
  assert(
    !/googlesyndication\.com|adsbygoogle|connect\.facebook\.net|googletagmanager\.com/i.test(html),
    'Unexpected advertising or tracking script in ' + name,
  )
  if (!name.endsWith('.html')) continue
  const route = name === 'index.html' ? '/' : '/' + name.slice(0, -5)
  assert(
    !/guaranteed (job|placement|selection)|100% placement|leaked (papers|questions)|click (on )?(our |the )?ads/i.test(
      html,
    ),
    'Review claim in ' + name,
  )
  assert.equal(html.includes('name="google-adsense-account"'), route === '/' && !!client)
  assert.equal(html.includes('name="google-site-verification"'), route === '/' && !!google)
  if (['/admin', '/offline'].includes(route)) {
    assert(html.includes('noindex'))
    continue
  }
  assert(routes.delete(route), name)
  assert(html.includes('<h1>') && html.includes('name="description"'), name)
  assert.equal(html.includes('content="noindex"'), preview || !indexable(route), name)
  if (route === '/') assert(html.includes('href="/learn"'), 'Missing bookshelf link')
  if (route === '/learn') {
    assert(indexable(route) && !candidates.has('learn'))
    assert(
      html.includes(`${books.length} free coding courses`) && html.includes(`${total} exercises`),
    )
    for (const book of books) {
      assert(html.includes('href="' + href(book) + '"'), book.title)
      for (const [index, lesson] of book.lessons.entries())
        assert(html.includes('href="' + href(book, index) + '"'), lesson.title)
    }
  }
  if (route === '/' || route === '/interview-planner') {
    assert.match(html, /<title>[^<]*interview planner\b/i)
    assert.match(html, /<h1>[^<]*interview planner\b/i)
    assert(!html.toLowerCase().includes('interviewer planner'))
  }
  if (route === '/interview-planner') {
    for (const { days, mocks } of planOptions)
      assert(html.includes(days + ' days · ' + mockLabel(mocks)))
  } else if (route === '/' || guides[route.slice(1)] || route.startsWith('/interview-questions')) {
    assert(html.includes('href="/interview-planner"'), 'Missing planner link on ' + route)
  }
  const schema = html.match(/<script type="application\/ld\+json">(.+?)<\/script>/)?.[1]
  assert.equal(!!schema, !!base && indexable(route), name)
  if (schema) {
    const data = JSON.parse(schema)
    assert.equal(data['@context'], 'https://schema.org')
    assert(html.includes('<link rel="canonical" href="' + base + route + '">'), name)
    assert(html.includes('<meta property="og:site_name" content="' + brand + '">'), name)
    const title = html.match(/<title>(.*?)<\/title>/)?.[1]
    assert(title?.includes(brand) && !searchTitles.has(title), name)
    searchTitles.add(title)
    if (route === '/') {
      assert.equal(data['@type'], 'WebSite')
      assert.equal(data.name, brand)
      assert.equal(data.url, base + '/')
      for (const [path] of startingPoints) assert(html.includes('href="' + path + '"'), path)
    } else {
      assert.equal(data['@type'], 'BreadcrumbList')
      const trail = data.itemListElement
      assert.equal(trail[0].item, base + '/')
      assert.equal(trail.at(-1).item, base + route)
      assert(trail.every((item, i) => item.position === i + 1 && item.name))
    }
  }
  if (route.startsWith('/interview-questions/')) {
    const topic = route.split('/').pop()
    assert.equal(
      html.split('<summary>Answer notes for ').length - 1,
      questions.filter((q) => q.skill === topic).length,
      route,
    )
  }
  if (sitemap)
    assert.equal(sitemap.includes('<loc>' + base + route + '</loc>'), indexable(route), name)
  for (const [, href] of html.matchAll(/href="(\/[^"]*)"/g)) {
    if (href.startsWith('/resources/')) assert(files.includes(href.slice(1)), href)
    if (href.startsWith('/#') || href.startsWith('/assets/') || href.includes('.')) continue
    assert(
      files.includes(href === '/' ? 'index.html' : href.slice(1).split('?')[0] + '.html'),
      'Broken internal route ' + href,
    )
  }
}
assert.equal(routes.size, 0)
console.log(
  'Checked static pages, sitemap, unique guide sections and ad-free build. This does not represent approval by an ad network.',
)
