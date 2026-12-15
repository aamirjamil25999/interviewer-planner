import { isPreview } from './runtime.js'
import { validateEntry, paragraphs } from './editorial.js'
import { one, many, q } from './db.js'

const base = 'https://interviewplanner.top'
const escape = (text) =>
  text
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
const summary = "slug, revision, draft->>'title' as title, published is not null as live"
let setup
function install() {
  setup ??= q(`CREATE TABLE IF NOT EXISTS library_entries (
    slug TEXT PRIMARY KEY, draft JSONB NOT NULL, published JSONB,
    revision INTEGER NOT NULL DEFAULT 1, published_at TIMESTAMPTZ
  )`).catch((error) => {
    setup = null
    throw error
  })
  return setup
}
function page(path, title, description, html) {
  return `<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
    <title>${escape(title)} | InterviewPlanner.top</title><meta name="description" content="${escape(description)}">
    <meta property="og:site_name" content="InterviewPlanner.top">
    <link rel="canonical" href="${base + path}"><link rel="stylesheet" href="/library.css">
    <link rel="icon" href="/favicon.png" type="image/png" sizes="96x96">
    <link rel="icon" href="/favicon.ico" type="image/x-icon" sizes="16x16 32x32 48x48 96x96">
    <link rel="apple-touch-icon" href="/apple-touch-icon.png" sizes="180x180"></head>
    <body><header><a href="/">InterviewPlanner.top</a><a href="/study-guides">Study guides</a></header>
    <main>${html}</main><footer><a href="/interview-questions">Practise questions</a><a href="/privacy">Privacy</a><a href="/contact">Contact</a></footer></body></html>`
}
export function libraryRoutes(api, { requireUser, publicUser }) {
  const admin = (action) => async (req, res) => {
    const session = await requireUser(req, res)
    if (!session) return
    if (!publicUser(session.row).admin)
      return res.status(403).json({ error: 'Admin access required.' })
    await install()
    return action(req, res)
  }
  api.get(
    '/api/admin/library',
    admin(async (req, res) => {
      res.json({ entries: await many('SELECT ' + summary + ' FROM library_entries ORDER BY slug') })
    }),
  )
  api.get(
    '/api/admin/library/:slug',
    admin(async (req, res) => {
      const item = await one('SELECT ' + summary + ', draft FROM library_entries WHERE slug=?', [
        req.params.slug,
      ])
      if (!item) return res.status(404).json({ error: 'Draft not found.' })
      res.json(item)
    }),
  )
  api.post(
    '/api/admin/library',
    admin(async (req, res) => {
      const { revision, action } = req.body || {}
      let entry
      try {
        entry = validateEntry(req.body)
      } catch (error) {
        return res.status(400).json({ error: error.message })
      }
      if (
        !Number.isSafeInteger(revision) ||
        revision < 0 ||
        revision > 2147483646 ||
        (!revision && action === 'unpublish')
      )
        return res.status(400).json({ error: 'Invalid version.' })
      const payload = JSON.stringify(entry)
      // Persist edits separately. Saving a draft must never replace the public version.
      const row =
        revision === 0
          ? await one(
              `INSERT INTO library_entries(slug,draft,published,published_at)
          VALUES(?,?,?,CASE WHEN ? THEN NOW() END) ON CONFLICT DO NOTHING RETURNING ${summary}`,
              [entry.slug, payload, action === 'publish' ? payload : null, action === 'publish'],
            )
          : await one(
              `UPDATE library_entries SET draft=?, revision=revision+1,
          published=CASE WHEN ? THEN published WHEN ? THEN ?::jsonb ELSE NULL END,
          published_at=CASE WHEN ? THEN published_at WHEN ? THEN NOW() ELSE NULL END
          WHERE slug=? AND revision=? RETURNING ${summary}`,
              [
                payload,
                action === 'save',
                action === 'publish',
                payload,
                action === 'save',
                action === 'publish',
                entry.slug,
                revision,
              ],
            )
      if (!row)
        return res.status(409).json({
          error:
            'URL already used or draft changed. Reload the latest version or choose another URL.',
        })
      res.json(row)
    }),
  )
  const read = (action) => async (req, res) => {
    res.set(
      'Content-Security-Policy',
      "default-src 'none'; style-src 'self'; img-src 'self'; base-uri 'none'; frame-ancestors 'none'; form-action 'none'",
    )
    if (isPreview()) res.set('X-Robots-Tag', 'noindex')
    await install()
    return action(req, res)
  }
  api.get(
    '/api/library/sitemap.xml',
    read(async (req, res) => {
      if (isPreview()) return res.sendStatus(404)
      const links = await many(
        'SELECT slug FROM library_entries WHERE published IS NOT NULL ORDER BY slug',
      )
      const paths = ['/library', ...links.map((x) => '/library/' + x.slug)]
      res
        .type('application/xml')
        .send(
          '<?xml version="1.0" encoding="UTF-8"?><urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">' +
            paths.map((path) => '<url><loc>' + base + path + '</loc></url>').join('') +
            '</urlset>',
        )
    }),
  )
  api.get(
    '/api/library',
    read(async (req, res) => {
      const rows = await many(
        "SELECT slug,published->>'title' as title,published->>'description' as description FROM library_entries WHERE published IS NOT NULL ORDER BY published_at DESC",
      )
      const list = rows
        .map(
          (x) =>
            `<section><h2><a href="/library/${x.slug}">${escape(x.title)}</a></h2><p>${escape(x.description)}</p></section>`,
        )
        .join('')
      res.send(
        page(
          '/library',
          'Interview preparation library',
          'Read interview examples, technical walkthroughs and practice questions.',
          '<h1>Interview preparation library</h1>' +
            list +
            '<h2>Start practising</h2><p><a href="/self-introduction-for-interview">Prepare a self-introduction</a> with two timed examples.</p><p><a href="/sql-interview-questions-for-freshers">Work through a SQL join</a> and predict the result before running the query.</p><p><a href="/interview-readiness">Check your preparation</a> before your next mock.</p>',
        ),
      )
    }),
  )
  api.get(
    '/api/library/:slug',
    read(async (req, res) => {
      const row = await one(
        'SELECT published FROM library_entries WHERE slug=? AND published IS NOT NULL',
        [req.params.slug],
      )
      if (!row) return res.status(404).type('text').send('Page unavailable.')
      const x = row.published
      const sections = paragraphs(x.body)
        .map(([tag, text]) => `<${tag}>${escape(text)}</${tag}>`)
        .join('')
      res.send(
        page(
          '/library/' + x.slug,
          x.seo,
          x.description,
          `<a href="/library">← Interview library</a><article><h1>${escape(x.title)}</h1>${x.kind === 'question' ? '<h2>Sample answer</h2>' : ''}${sections}</article><a href="/#practice">Start a mock interview →</a>`,
        ),
      )
    }),
  )
}
