import { readFile, writeFile, mkdir } from 'node:fs/promises'
import { dirname } from 'node:path'
import { pages, questions, topics, companies, findQuestion, practice } from './src/prep/catalog.js'

const template = await readFile('dist/index.html', 'utf8')
const host = process.env.SITE_URL || process.env.VERCEL_PROJECT_PRODUCTION_URL || process.env.VERCEL_URL
const base = host ? new URL(host.startsWith('http') ? host : 'https://' + host).origin : ''
const esc = (s) =>
  String(s)
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
const link = (path) => '<li><a href="' + path + '">' + esc(pages[path][0]) + '</a></li>'
function content(path) {
  const [, type, id] = path.split('/')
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
if (base)
  await writeFile(
    'dist/sitemap.xml',
    '<?xml version="1.0" encoding="UTF-8"?><urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">' +
      Object.keys(pages)
        .map((p) => '<url><loc>' + base + p + '</loc></url>')
        .join('') +
      '</urlset>',
  )
await writeFile(
  'dist/robots.txt',
  'User-agent: *\nDisallow: /admin\nDisallow: /api/\n' +
    (base ? 'Sitemap: ' + base + '/sitemap.xml\n' : ''),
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
