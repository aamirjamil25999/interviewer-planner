import { createHash } from 'node:crypto'
import { drills } from './src/learn/drills.js'
import { readFile, writeFile, mkdir } from 'node:fs/promises'
import { dirname } from 'node:path'
import { pages, questions, topics, companies, findQuestion, practice } from './src/prep/catalog.js'

import { publishing, indexable } from './publishing.js'
import { guidePages, guides, information } from './src/learn/guides.js'
import { tools, formulas } from './src/learn/tools.js'
const { base, preview, client, adsTxt, google } = publishing(process.env)
Object.assign(pages, guidePages)
for (const [key, entry] of Object.entries(tools)) pages['/' + key] = entry
if (adsTxt) await writeFile('dist/ads.txt', adsTxt)
const template = await readFile('dist/index.html', 'utf8')
const esc = (s) =>
  String(s)
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
const link = (path) => '<li><a href="' + path + '">' + esc(pages[path][0]) + '</a></li>'
function content(path) {
  const [, type, id] = path.split('/')
  if (guidePages[path]) {
    const drill = drills[type]
    const exercise = drill
      ? '<section><h2>' +
        esc(drill[0]) +
        '</h2><p>' +
        esc(drill[1]) +
        '</p><p>' +
        esc(drill[2]) +
        '</p><ul>' +
        drill[3].map((option) => '<li>' + esc(option) + '</li>').join('') +
        '</ul><details><summary>Show reasoning</summary>' +
        esc(drill[5]) +
        '</details></section>'
      : ''
    const sections = guides[type]?.[3] || information[type][2]
    return (
      (guides[type] ? '<p>Independent practice material. No employer endorsement.</p>' : '') +
      sections.map(([h, p]) => '<h2>' + esc(h) + '</h2><p>' + esc(p) + '</p>').join('') +
      exercise +
      '<a href="/study-guides">Study guides</a>'
    )
  }
  if (Object.hasOwn(formulas, type)) return formulas[type].map((x) => '<p>' + esc(x) + '</p>').join('')
  if (path === '/')
    return (
      '<h2>Prepare for your interview</h2><p>Choose a role, try a mock and review which points you covered. Try HR questions in English, Hindi or Hinglish. Feedback uses a checklist and cannot predict hiring decisions.</p><ul>' +
      [
        '/student-hub',
        '/study-guides',
        '/interview-questions',
        '/resume-builder',
        '/about',
        '/privacy',
        '/terms',
        '/contact',
      ]
        .map(link)
        .join('') +
      '</ul>'
    )
  if (path === '/study-guides')
    return (
      '<ul>' +
      Object.keys(guides)
        .map((id) => link('/' + id))
        .join('') +
      '</ul>'
    )
  if (type === 'practice') {
    const q = findQuestion(id)
    return (
      (q.example ? '<p>' + esc(q.example) + '</p>' : '') +
      '<ul>' +
      q.concepts.map((c) => '<li>' + esc(c.fix) + '</li>').join('') +
      '</ul>' +
      (q.stretch ? '<p>' + esc(q.stretch) + '</p>' : '') +
      '<a href="/interview-questions/' +
      q.skill +
      '">Related questions</a>'
    )
  }
  let links = Object.keys(pages).filter((p) => p !== '/' && !p.slice(1).includes('/'))
  if (type === 'company')
    links = id
      ? companies.find((c) => c.id === id).ids.map(practice)
      : companies.map((c) => '/company/' + c.id)
  if (type === 'interview-questions')
    links = id
      ? questions.filter((q) => q.skill === id).map((q) => practice(q.id))
      : topics.map((t) => '/interview-questions/' + t.id)
  return '<ul>' + links.map(link).join('') + '</ul>'
}
for (const [path, [title, description]] of Object.entries(pages)) {
  const name = esc(title + ' | Interviewer Planner')
  const meta =
    (preview || !indexable(path) ? '<meta name="robots" content="noindex">' : '') +
    (path === '/' && google ? '<meta name="google-site-verification" content="' + google + '">' : '') +
    (path === '/' && client ? '<meta name="google-adsense-account" content="' + client + '">' : '') +
    '<title>' +
    name +
    '</title><meta name="description" content="' +
    esc(description) +
    '"><meta property="og:title" content="' +
    name +
    '"><meta property="og:description" content="' +
    esc(description) +
    '">' +
    (base
      ? '<link rel="canonical" href="' +
        base +
        path +
        '"><meta property="og:url" content="' +
        base +
        path +
        '">'
      : '')
  const html = template
    .replace('<title>Interviewer Planner</title>', () => meta)
    .replace(
      '<div id="root"></div>',
      () =>
        '<div id="root"><main class="wrap"><a href="/">Interviewer Planner</a><h1>' +
        esc(title) +
        '</h1><p>' +
        esc(description) +
        '</p>' +
        content(path) +
        '</main></div>',
    )
  const file = path === '/' ? 'dist/index.html' : 'dist' + path + '.html'
  await mkdir(dirname(file), { recursive: true })
  await writeFile(file, html)
}
if (base && !preview)
  await writeFile(
    'dist/sitemap.xml',
    '<?xml version="1.0" encoding="UTF-8"?><urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">' +
      Object.keys(pages)
        .filter(indexable)
        .map((p) => '<url><loc>' + base + p + '</loc></url>')
        .join('') +
      '</urlset>',
  )
await writeFile(
  'dist/robots.txt',
  'User-agent: *\nDisallow: /admin\nDisallow: /api/\n' +
    (base && !preview ? 'Sitemap: ' + base + '/sitemap.xml\n' : ''),
)
console.log(
  Object.keys(pages).length +
    ' public pages generated.' +
    (base ? '' : ' Set SITE_URL to enable canonical URLs and sitemap.'),
)

await writeFile(
  'dist/admin.html',
  template.replace(
    '<title>Interviewer Planner</title>',
    '<meta name="robots" content="noindex"><title>Admin | Interviewer Planner</title>',
  ),
)

const pack = Object.entries(guides)
  .map(
    ([key, [title, desc]]) =>
      '<details><summary>' +
      esc(title) +
      '</summary><p>' +
      esc(desc) +
      '</p>' +
      content('/' + key) +
      '</details>',
  )
  .join('')
await writeFile(
  'dist/offline.html',
  '<!doctype html><html lang="en"><head><meta name="viewport" content="width=device-width,initial-scale=1"><meta charset="UTF-8"><meta name="robots" content="noindex"><title>Offline revision · Interviewer Planner</title><style>body{margin:auto;padding:1rem;max-width:700px;font:17px/1.6 system-ui;background:#f6f1e6;color:#183d31}a{color:inherit}summary{padding:1rem 0;font-weight:600;cursor:pointer}details{border-top:1px solid #a3bab3}h2{font-size:21px}</style></head><body data-offline-pack><h1>Offline revision pack</h1><p>Read these guides and practise the cases here. Interactive tools require a connection.</p><a href="/student-hub">Return to the student hub</a>' +
    pack +
    '</body></html>',
)

const packId = createHash('sha256').update(pack).digest('hex').slice(0, 12)
await writeFile(
  'dist/sw.js',
  (await readFile('dist/sw.js', 'utf8')).replace(
    'interviewer-offline-dev',
    'interviewer-offline-' + packId,
  ),
)
