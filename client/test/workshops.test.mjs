import { test } from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { createElement } from 'react'
import { renderToStaticMarkup } from 'react-dom/server'
import { examples, toolExamples } from '../src/workshops/catalog.mjs'
import Workshop from '../src/workshops/Workshop.mjs'
import { chapters } from '../src/bookshelf/academy/catalog.mjs'
import { paths, chapterUrl } from '../src/bookshelf/academy/tracks.mjs'
import loaders from '../node_modules/.practice/track-loaders.mjs'

const json = (path) => JSON.parse(readFileSync(new URL(path, import.meta.url), 'utf8'))
const baseline = json('./fixtures/reading-sample.json')
const render = (example) => renderToStaticMarkup(createElement(Workshop, { example }))

test('each short reading view gets its own case or dedicated support information', () => {
  // Snapshot from 569960c2. The word count selects pages for review, not a quality threshold.
  const routes = Object.keys(baseline)
  assert.equal(routes.length, 80)
  const learning = routes.filter(route => !['/contact', '/terms'].includes(route))
  assert.deepEqual(Object.keys(examples).sort(), learning.sort())
  assert.equal(Object.keys(toolExamples).length, 44)
  assert.equal(Object.keys(examples).filter(path => path.startsWith('/learn/')).length, 34)
  for (const field of ['title', 'scenario', 'walkthrough', 'pitfall', 'task', 'solution']) {
    const observed = new Set()
    for (const [path, item] of Object.entries(examples)) {
      const value = item[field]?.trim().replace(/\s+/g, ' ').toLowerCase()
      assert(value && !observed.has(value), path + ' missing or duplicated ' + field)
      observed.add(value)
    }
  }
})

test('the static reading view has an accessible answer and escapes code and text', () => {
  assert.equal(render(null), '')
  for (const [route, example] of Object.entries(examples)) {
    const html = render(example)
    assert.match(html, /<details><summary>Compare your answer<\/summary><p>.+<\/p><\/details>/s, route)
    assert.match(html, /href="\/contact\?topic=feedback"/, route)
    if (example.expected != null) assert(example.code && html.includes('class="ip-result"'), route)
  }
  const escaped = render({ code: '<button>Sample</button>', task: '<input>', solution: 'x < y' })
  assert(escaped.includes('&lt;button&gt;') && escaped.includes('&lt;input&gt;') && escaped.includes('x &lt; y'))
})

test('track chunks reproduce the author data and keep the full exercises out of navigation', async () => {
  const overview = json('../node_modules/.practice/chapters.json')
  assert.equal(overview.length, chapters.length)
  assert.deepEqual(Object.keys(loaders), Object.keys(paths))
  assert.deepEqual(json('../node_modules/.practice/toolExamples.json'), toolExamples)
  for (const [track, load] of Object.entries(loaders)) {
    const { default: lessons } = await load()
    const group = chapters.filter(c => c.track === track)
    assert.deepEqual(Object.keys(lessons), group.map(c => c.slug))
    for (const c of group) {
      const summary = overview.find(item => chapterUrl(item) === chapterUrl(c))
      assert(!summary.questions && !summary.model && !summary.workshop)
      assert.deepEqual(summary.kinds, c.questions.map(q => q.kind))
      const { workshop, ...loaded } = lessons[c.slug]
      assert.deepEqual(loaded, JSON.parse(JSON.stringify(c)))
      assert.deepEqual(workshop, examples[chapterUrl(c)])
    }
  }
})

test('debugging covers three distinct failure modes and gives specific feedback on each question', () => {
  const group = chapters.filter(c => c.track === 'debugging')
  assert.deepEqual(group.map(c => c.slug), ['minimal-reproduction', 'tracing-errors', 'regression-tests'])
  const explanations = group.flatMap(c => c.questions.map(q => q.explain))
  assert.equal(new Set(explanations).size, 30)
  for (const c of group) assert(!explanations.includes(c.pitfall))
})
