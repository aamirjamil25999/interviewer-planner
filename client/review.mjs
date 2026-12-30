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
import { answerSources } from './src/prep/answerSources.mjs'
import { books, href, total } from './src/bookshelf/books.mjs'
import { chapters } from './src/bookshelf/academy/catalog.mjs'
import { chapterUrl, exerciseUrl, keyOf, paths } from './src/bookshelf/academy/tracks.mjs'

const { base, preview, adsTxt, client, google } = publishing(process.env)
const files = await readdir('dist', { recursive: true })
const entry = files.find((f) => /^assets\/index-.*\.js$/.test(f))
const initial = gzipSync(await readFile(join('dist', entry))).length
assert(initial < 70000, 'Review homepage bundle growth before release')
console.log('Compressed JS entry in bytes', initial)
const lessons = new Map(chapters.map((chapter) => [chapterUrl(chapter), chapter]))
assert.equal(lessons.size, chapters.length, 'Each lesson must have its own URL')
for (const [track, [, , , count]] of Object.entries(paths))
  assert.equal(chapters.filter((chapter) => chapter.track === track).length, count, track)
import {launchSlugs} from './src/launch/routes.mjs'
import { cases } from './src/learn/cases.mjs'
const routes = new Set([
  ...cases.map(c=>c.path),
  ...launchSlugs.map(slug=>'/'+slug),
  '/learn',
  ...lessons.keys(),
  ...Object.keys(pages),
  ...articles.map((k) => '/' + k),
  ...Object.keys(tools).map((k) => '/' + k),
])
const sitemap = files.includes('sitemap.xml') ? await readFile('dist/sitemap.xml', 'utf8') : ''
if (preview) assert.equal(sitemap, '')
const install = JSON.parse(await readFile('dist/manifest.webmanifest', 'utf8'))
assert.equal(install.name, brand)
for (const icon of install.icons) assert(files.includes(icon.src.slice(1)), icon.src)
for (const asset of ['favicon.png', 'favicon.ico', 'apple-touch-icon.png'])
  assert(files.includes(asset), 'Missing site icon ' + asset)
assert.equal(files.includes('ads.txt') ? await readFile('dist/ads.txt', 'utf8') : '', adsTxt)
if (!preview && process.env.COMMERCIAL_HOSTING_CONFIRMED === 'yes' && process.env.PLANNER_SITE === 'netlify') {
  assert(client, 'Production publisher verification is missing. Check the HTTPS origin and publisher ID.')
}
if (client) {
  const robots = await readFile('dist/robots.txt', 'utf8')
  assert(robots.includes('Sitemap: ' + base + '/sitemap.xml'))
  assert.deepEqual(robots.match(/^Disallow:.*$/gm), ['Disallow: /admin', 'Disallow: /api/'])
  assert.equal(adsTxt, 'google.com, ' + client.slice(3) + ', DIRECT, f08c47fec0942fa0\n')
}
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
    !/doubleclick\.net|googleadservices\.com|connect\.facebook\.net|googletagmanager\.com/i.test(html),
    'Unexpected advertising or tracking script in ' + name,
  )
  if (!name.endsWith('.html')) continue
  if (name !== 'offline.html') {
    const head = html.split('</head>', 1)[0]
    assert(head.includes('rel="icon" href="/favicon.png"'), 'Missing search icon on ' + name)
    assert(head.includes('rel="apple-touch-icon" href="/apple-touch-icon.png"'), name)
  }
  const route = name === 'index.html' ? '/' : '/' + name.slice(0, -5)
  if (cases.some(c=>c.path===route)) {
    assert(!html.includes('<script type="module"') && html.includes('Your turn') && html.includes('<article>'),route)
    assert(html.includes('<script defer src="/assets/arrival-'),route)
    if(base) assert(html.includes('"@type":"Article"'),route)
  }
  const chapter = lessons.get(route)
  const library = route === '/learn' || !!chapter
  const landing = route === '/' || library
  assert.equal(html.includes('id="route-opening" hidden'), landing, name)
  if (landing) {
    assert.equal(html.includes('rel="preload" as="image"'), route === '/', name)
    const expected = library ? 'app' : 'portal'
    const other = library ? 'portal' : 'app'
    for (const [rel, ext] of [['modulepreload', 'js'], ['stylesheet', 'css']]) {
      const urls = [...html.matchAll(new RegExp('<link rel="' + rel + '" href="/([^"]+)"', 'g'))]
      assert(urls.some(([, url]) => url.startsWith('assets/' + expected + '-') && url.endsWith('.' + ext)), name)
      for (const [, url] of urls) {
        assert(!url.startsWith('assets/' + other + '-') && files.includes(url), url)
      }
    }
  }
  assert(
    !/guaranteed (job|placement|selection)|100% placement|leaked (papers|questions)|click (on )?(our |the )?ads/i.test(
      html,
    ),
    'Review claim in ' + name,
  )
  const publisherTags = html.match(/<meta\b[^>]*\bname=["']google-adsense-account["'][^>]*>/gi) || []
  const verify = !!client && !preview && indexable(route) && route !== '/offline'
  assert.equal(publisherTags.length, Number(verify), 'AdSense publisher tag on ' + name)
  const loaders = html.match(/<script\b[^>]*googlesyndication\.com[^>]*>/gi) || []
  assert.equal(loaders.length, Number(verify), 'AdSense loader count on ' + name)
  if (verify) {
    const src = 'https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=' + client
    assert(loaders[0].includes('src="' + src + '"') && html.split('</head>')[0].includes(loaders[0]), name)
  }
  if (publisherTags.length) {
    assert(publisherTags[0].includes('content="' + client + '"') && html.split('</head>')[0].includes(publisherTags[0]), name)
  }
  if (route === '/privacy') {
    for (const [, , links] of information.privacy[2])
      for (const [, url] of links || []) assert(html.includes('href="' + url + '"'), url)
    assert(html.includes('Google AdSense') && html.includes('personalised Google ads'))
  }
  assert.equal(html.includes('name="google-site-verification"'), route === '/' && !!google)
  if (['/admin', '/offline'].includes(route)) {
    assert(html.includes('noindex'))
    continue
  }
  assert(routes.delete(route), name)
  assert(html.includes('<h1>') && html.includes('name="description"'), name)
  assert.equal(html.includes('content="noindex"'), preview || !indexable(route), name)
  if (route === '/') assert(html.includes('href="/learn"'), 'Missing bookshelf link')
  if (chapter) {
    assert(indexable(route) && !candidates.has(route.slice(1)), route)
    for (const key of ['title', 'concept', 'hi', 'example', 'output', 'pitfall', 'interview', 'model']) {
      const text = chapter[key]
      assert(typeof text === 'string' && text.trim(), route + ' missing ' + key)
      assert(html.includes(text.replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;')), route + ' missing ' + key)
    }
    assert.equal(chapter.questions.length, 10, route)
    assert(html.includes('href="/learn"'), route)
    for (const step of ['1', 'talk'])
      assert(html.includes('href="' + exerciseUrl(keyOf(chapter)) + '/' + step + '"'), route)
  }
  if (route === '/learn') {
    assert(indexable(route) && !candidates.has('learn'))
    for (const path of lessons.keys()) assert(html.includes('href="' + path + '"'), path)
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
      assert.equal(data.alternateName, install.short_name)
      assert.equal(data.url, base + '/')
      for (const [path] of startingPoints) assert(html.includes('href="' + path + '"'), path)
    } else {
      assert.equal(data['@type'], 'BreadcrumbList')
      const trail = data.itemListElement
      assert.equal(trail[0].item, base + '/')
      if (chapter) assert.equal(trail[1].item, base + '/learn')
      assert.equal(trail.at(-1).item, base + route)
      assert(trail.every((item, i) => item.position === i + 1 && item.name))
    }
  }
  if (route.startsWith('/interview-questions/')) {
    const topic = route.split('/').pop()
    for (const q of questions.filter(q => q.skill === topic)) {
      assert(q.example && html.includes(q.example.replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('>', '&gt;').replaceAll('"', '&quot;')), 'Missing answer ' + q.id)
      const source = answerSources.get(q.id)
      if (source) assert(html.includes('href="' + source[1] + '"'), 'Missing source ' + q.id)
    }
    for (const [, id] of html.matchAll(/href="#(question-\d+)"/g))
      assert(html.includes('id="' + id + '"'), route + ' missing jump target ' + id)
    assert.equal(
      html.split('<summary>Answer notes for ').length - 1,
      questions.filter((q) => q.skill === topic).length,
      route,
    )
  }
  if (sitemap)
    assert.equal(sitemap.includes('<loc>' + base + route + '</loc>'), indexable(route), name)
  for (const [, href] of html.matchAll(/href="(\/[^"]*)"/g)) {
    // The library is rendered by the Netlify function. Its output is covered
    // by the server tests rather than by a static HTML file.
    if (href === '/library' && process.env.PLANNER_SITE === 'netlify') continue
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
  'Checked static pages, sitemap, unique guide sections and AdSense tag placement. This does not represent approval by an ad network.',
)
