// Build only. Native details/summary keeps the pack usable with zero JS and no network.
export function revisionDocument({ chapters, paths, esc, guides }) {
  const tracks = Object.entries(paths)
    .map(([id, [title]]) => {
      const items = chapters.filter((c) => c.track === id)
      const questions = items
        .map(
          (c, i) => `
      <article>
        <small>${i + 1} · ${esc(c.title)}</small>
        <h3>${esc(c.interview)}</h3>
        <details><summary>Hinglish hint</summary><p lang="hi-Latn">${esc(c.hi)}</p></details>
        <details><summary>Reveal answer</summary><p>${esc(c.model)}</p>
        <p><strong>Common mistake</strong> · ${esc(c.pitfall)}</p></details>
      </article>`,
        )
        .join('')
      return `<details class="track"><summary>${esc(title)} · ${items.length} questions</summary>${questions}</details>`
    })
    .join('')
  return `<!doctype html>
<html lang="en"><head>
<meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<meta name="robots" content="noindex"><title>Offline revision · InterviewPlanner.top</title>
<style>
:root{color-scheme:dark light;--paper:#0d0e13;--ink:#f4f4f6;--gold:#ffdaab;--dim:#c1c2ce;--line:#343540;--panel:#16171e}
@media(prefers-color-scheme:light){:root{--paper:#fffcf6;--ink:#161820;--gold:#79430a;--dim:#444857;--line:#d7d7df;--panel:white}}
body{max-width:760px;margin:auto;background:var(--paper);color:var(--ink);font:16px/1.6 system-ui;padding:1rem 1rem 3rem;overflow-wrap:anywhere}
h1,h2,h3{letter-spacing:-.03em;line-height:1.22}
h1{font-size:clamp(32px,6vw,46px);margin-bottom:12px}
h2{margin:2rem 0 .8rem}
h3{margin:4px 0 .8rem}
a,summary{color:var(--gold);font-weight:650}
nav{display:flex;gap:16px;flex-wrap:wrap;margin:.4rem 0 1.9rem}
details{border-top:1px solid var(--line)}
summary{padding:.8rem 0;cursor:pointer}
summary:focus-visible,a:focus-visible{outline:2px solid currentColor;outline-offset:3px}
p,small{color:var(--dim)}
article{background:var(--panel);border:1px solid var(--line);padding:1.1rem;border-radius:14px;margin-bottom:1rem}
pre{white-space:pre-wrap}
.track>summary{font-size:18px}
</style>
</head><body data-offline-pack>
<nav><a href="/">InterviewPlanner</a><a href="#guides">Study guides</a></nav>
<main><h1>Offline revision pack</h1>
<p>${chapters.length} mini interviews · ${Object.keys(paths).length} tracks</p>
<p>Pick a topic and answer aloud before opening the hint. Compare your answer with the example and try again. This copy works offline. Interactive tools and links to other pages need a connection.</p>
<a href="/my-prep">Back to my preparation →</a>
<h2>Interview questions</h2>
${tracks}
<h2 id="guides">Study guides</h2>
${guides}
</main></body></html>`
}
