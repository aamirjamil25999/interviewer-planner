import { build } from 'vite'
import { readFile } from 'node:fs/promises'
import { cases } from './src/learn/cases.mjs'
import assert from 'node:assert/strict'

// Keep articles readable without the app or its dependencies.
const bundle = await build({
  configFile: false,
  logLevel: 'error',
  publicDir: false,
  build: {
    emptyOutDir: false,
    lib: { entry: 'src/prep/case-activity.js', formats: ['iife'], name: 'caseActivity' },
    rollupOptions: { output: { entryFileNames: 'assets/arrival-[hash].js' } },
  },
})
const counter = [bundle].flat()[0].output.find(entry => entry.isEntry)
assert(counter && counter.code.length < 6000 && !counter.imports.length)
const blocks = (await readFile(new URL('./case-notes.txt', import.meta.url), 'utf8'))
  .trim()
  .split(/^# /m)
  .slice(1)
const bodies = new Map(
  blocks.map((block) => {
    const [slug, ...lines] = block.trim().split(/\r?\n/)
    assert(lines.length >= 8 && lines.length % 2 === 0, slug)
    return ['/' + slug, lines]
  }),
)
assert.equal(blocks.length, cases.length)
assert.equal(bodies.size, new Set(cases.map((c) => c.path)).size)
const style = `<style>
body{margin:0;background:#faf8f4;color:#252322;--accent:#87450f;--panel:#f4eade;--rule:#dbd4ca;font:1.09rem/1.76 system-ui,sans-serif}
[data-theme=dark] body{background:#0d0e12;color:#f7f5f1;--accent:#ffd397;--rule:#34343c;--panel:#1c1b20}
main{max-width:44rem;margin:auto;padding:0 5% 4rem;overflow-wrap:anywhere}
nav,footer{display:flex;flex-wrap:wrap;align-items:center;gap:8px 22px;padding:18px 0;font-size:.94rem}
nav{border-bottom:1px solid var(--rule);margin-bottom:3rem}
nav a:first-child{margin-right:auto;font-size:1.15rem}
a{color:var(--accent);font-weight:650;text-underline-offset:4px}
nav a,footer a{text-decoration:none;padding:8px 0}a:hover{text-decoration:underline}
h1,h2{letter-spacing:-.035em;line-height:1.16;text-wrap:balance}
h1{font-size:clamp(2.05rem,6vw,3.25rem);margin:14px 0}
h2{font-size:1.45rem;margin:2rem 0 .7rem}
p{margin:.6rem 0 1.3rem}
small{display:block;font-size:.89rem}
b{color:var(--accent);font-size:.82rem;letter-spacing:.09em;text-transform:uppercase}
aside,pre,blockquote{background:var(--panel);border-radius:14px;margin:1.6rem 0;padding:1.15rem}
blockquote{border-left:4px solid var(--accent)}
pre{white-space:pre-wrap;font-size:.94rem}
aside h2{margin-top:0}footer{border-top:1px solid var(--rule);margin-top:2rem}
</style>`
export function casePage(item, template, meta, base, esc, pages) {
  const { path, title, category, description, tool, published, updated } = item
  const [intro, ...lines] = bodies.get(path)
  const task = lines.pop()
  const next = cases[(cases.indexOf(item) + 1) % cases.length]
  const schema = {
    '@context': 'https://schema.org',
    '@type': 'Article',
    headline: title,
    description,
    author: { '@type': 'Organization', name: 'InterviewPlanner.top', url: base + '/about' },
    datePublished: published,
    dateModified: updated,
    mainEntityOfPage: base + path,
  }
  let body = ''
  while (lines.length) {
    const heading = lines.shift(),
      text = lines.shift()
    const tag = /^(SELECT |UPDATE |def |console.log)/.test(text)
      ? 'pre'
      : text.startsWith('“')
        ? 'blockquote'
        : 'p'
    body +=
      '<h2>' +
      esc(heading) +
      '</h2><' +
      tag +
      '>' +
      esc(text.replaceAll('\\n', '\n')) +
      '</' +
      tag +
      '>'
  }
  const page = `<main>
 <nav><a href="/">InterviewPlanner</a><a href="/study-guides">All study guides</a></nav>
 <article><b>${esc(category)} · Worked case</b>
 <h1>${esc(title)}</h1><p>${esc(description)}</p>
 <small>By <a href="/about">Aamir Jamil</a>, InterviewPlanner.top · AI-assisted fictional example</small>
 <small>Published <time>${published}</time> · Updated <time>${updated}</time></small>
 <h2>The interview prompt</h2><p>${esc(intro)}</p>${body}
 <aside><h2>Your turn</h2><p>${esc(task)}</p><a href="${tool}">${esc(pages[tool][0])} →</a></aside>
 </article><small>Next case</small><a href="${next.path}">${esc(next.title)} →</a>
 <footer><a href="/interview-planner">Plan practice</a><a href="/contact?topic=feedback">Report an error</a><a href="/privacy">Privacy</a><a href="/terms">Terms</a></footer></main>`
  return template
    .replace(
      /<script type="module"[^>]*><\/script>|<link rel="(?:modulepreload|stylesheet)"[^>]*>/g,
      '',
    )
    .replace(
      '<title>InterviewPlanner.top</title>',
      () =>
        meta +
        style +
        (base
          ? '<script type="application/ld+json">' +
            JSON.stringify(schema).replaceAll('<', '\\u003c') +
            '</script>'
          : ''),
    )
    .replace('</head>', '<script defer src="/' + counter.fileName + '"></script></head>')
    .replace('<div id="root"></div>', () => page)
}
