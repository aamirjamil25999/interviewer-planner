import { test } from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { createElement } from 'react'
import { renderToStaticMarkup } from 'react-dom/server'
import initSqlJs from 'sql.js'
import { examples, toolExamples } from '../src/workshops/catalog.mjs'
import Workshop from '../src/workshops/Workshop.mjs'
import { chapters } from '../src/bookshelf/academy/catalog.mjs'
import { paths, chapterUrl } from '../src/bookshelf/academy/tracks.mjs'
import { findMatches, initialRows, students, workshopJoin } from '../src/launch/labs/models.mjs'
import { eventCode, eventTrace, pythonTrace } from '../src/launch/labs/traces.mjs'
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

test('the displayed SQL invitation query agrees with the visualizer before and after the follow-up', async () => {
  const SQL = await initSqlJs()
  const db = new SQL.Database()
  const { code } = examples['/sql-visualizer']
  try {
    db.run('CREATE TABLE students (id INTEGER PRIMARY KEY, name TEXT)')
    db.run('CREATE TABLE attendance (id INTEGER PRIMARY KEY, student INTEGER, topic TEXT)')
    students.forEach((name, i) => db.run('INSERT INTO students VALUES (?, ?)', [i + 1, name]))
    const rows = [...initialRows]
    for (const [student, invited] of [[2, [[1, 'Asha'], [3, 'Tara']]], [1, [[3, 'Tara']]]]) {
      rows.push([student, 'Git'])
      db.run('DELETE FROM attendance')
      rows.forEach(row => db.run('INSERT INTO attendance(student, topic) VALUES (?, ?)', row))
      const joined = workshopJoin(rows, true, 'Git', 'ON')
      assert.equal(joined.length, 4)
      assert.deepEqual(joined.filter(row => row[2] === null).map(row => row.slice(0, 2)), invited)
      assert.deepEqual(db.exec(code)[0].values, invited)
    }
  } finally {
    db.close()
  }
})

test('the visualizers can reproduce the published trace and its changed input', () => {
  const beads = examples['/python-visualizer'].code
  assert.deepEqual(pythonTrace(beads).at(-1).output, ['2', '1', '0', '4'])
  assert.deepEqual(pythonTrace(beads.replace('[8, 5, 11]', '[11, 8, 5]')).at(-1).output, ['5', '1', '0', '4'])

  const actions = [
    { type: 'chain', label: 'preview' },
    { type: 'micro', label: 'saved' },
    { type: 'timer', label: 'idle' },
    { type: 'log', label: 'accepted' },
  ]
  const normalize = text => text.replace(/\s/g, '').replaceAll("'", '"')
  assert.equal(normalize(actions.map(eventCode).join('')), normalize(examples['/javascript-event-loop'].code))
  assert.deepEqual(eventTrace(actions).at(-1).output, ['accepted', 'saved', 'preview', 'idle'])
  actions[0].type = 'promise'
  assert.deepEqual(eventTrace(actions).at(-1).output, ['accepted', 'preview', 'saved', 'idle'])
})

test('the caption exercise matches the playground including case, overlap and newline behavior', () => {
  const { code } = examples['/regex-playground']
  const [, text, pattern, flags] = code.match(/const text = '(.+)'\nconst repeated = \/(.+)\/([a-z]+)/)
  const matches = value => findMatches(pattern, flags, value).list
  assert.deepEqual(matches(text), [
    { at: 0, full: 'Go go', groups: ['Go'] },
    { at: 10, full: 'and AND', groups: ['and'] },
  ])
  assert.equal(matches('Go go go').length, 1)
  assert.equal(matches('Go\ngo').length, 0)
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
