import test from 'node:test'
import assert from 'node:assert/strict'
import { createHandler } from '../netlify/adapter.mjs'
import { libraryReading } from '../server/library-reading.js'
import { pages } from '../client/src/prep/catalog.js'
import { cases } from '../client/src/learn/cases.mjs'
import { guidePages } from '../client/src/learn/guides.js'
import { tools } from '../client/src/learn/tools.js'
import { exerciseIndex, query, setup } from '../client/src/learn/dataset.js'
import { caseIndex, excelCases } from '../client/src/student/excelCases.js'
import init from '../client/node_modules/sql.js/dist/sql-wasm.js'

test('an empty library serves guided practice, real destinations and no empty article links', async () => {
  delete process.env.PREVIEW_DATABASE_URL
  process.env.DATABASE_URL = 'invalid-production-url'
  const handler = createHandler(false)
  const { temporary, q } = await import('../server/db.js')
  assert.equal(temporary, true)
  const read = () =>
    handler({ path: '/library', httpMethod: 'GET', headers: { host: 'preview.example' } }, {})
  const { statusCode, headers, body } = await read()
  assert.equal(statusCode, 200)
  assert.match(headers['x-robots-tag'], /noindex/)
  assert.match(headers['content-security-policy'], /default-src 'none'/)
  assert.match(body, /rel="canonical" href="https:\/\/interviewplanner\.top\/library"/)
  assert.doesNotMatch(body, /<script|href="#articles"|id="articles"/)
  assert.equal(body.match(/<h1>/g).length, 1)

  const casePaths = new Set(cases.map((c) => c.path))
  const known = new Set([
    ...casePaths,
    ...Object.keys(pages),
    ...Object.keys(guidePages),
    ...Object.keys(tools).map((tool) => '/' + tool),
  ])
  for (const [, href] of body.matchAll(/<a href="([^"]+)"/g)) {
    if (href.startsWith('#')) assert(body.includes('id="' + href.slice(1) + '"'), href)
    else assert(known.has(href.split('?')[0]), href)
  }
  const lessons = [...body.matchAll(/<section class="library-lesson"[^>]*>([\s\S]*?)<\/section>/g)]
  assert.equal(lessons.length, 4)
  for (const [, lesson] of lessons) {
    assert.match(lesson, /<h2>.+<\/h2>[\s\S]+<h3>.+<\/h3>/)
    assert.match(lesson, /<summary>.+\?<\/summary>\s*<p>.+<\/p>/)
    assert([...lesson.matchAll(/<a href="([^"]+)"/g)].some(([, href]) => casePaths.has(href)))
  }

  const post = JSON.stringify({ title: 'A & B', description: 'Compare <tags>' })
  await q('INSERT INTO library_entries(slug, draft, published) VALUES(?,?,?)', [
    'sample-post',
    JSON.stringify({ title: 'Private changes' }),
    post,
  ])
  const live = (await read()).body
  assert.match(live, /href="#articles"/)
  assert.match(live, /id="articles"[\s\S]+href="\/library\/sample-post">A &amp; B/)
  assert.match(live, /Compare &lt;tags&gt;/)
  assert.doesNotMatch(live, /Private changes/)
})

test('the displayed SQL passes the linked lab exercise, including zero bookings', async () => {
  const html = libraryReading(false)
  const [, number] = html.match(/href="\/sql-lab\?exercise=(\d+)"/)
  const [, sql] = html.match(/<pre><code>([\s\S]*?)<\/code><\/pre>/)
  const SQL = await init()
  const db = new SQL.Database()
  try {
    db.run(setup)
    const result = query(db, sql, exerciseIndex(number))
    assert(result.passed)
    assert.deepEqual(result.rows.map(([, bookings]) => bookings), [2, 0, 1, 0, 1])
    const [, filter] = html.match(/<code>(AND i\.round = '[^']+')<\/code>/)
    const followUp = sql.replace('GROUP BY', filter + '\nGROUP BY')
    assert.deepEqual(db.exec(followUp)[0].values.map(([, bookings]) => bookings), [1, 0, 1, 0, 0])
  } finally {
    db.close()
  }
})

test('invoice totals and the Excel formula agree with the linked worksheet', () => {
  const html = libraryReading(false)
  const [, number] = html.match(/href="\/excel-interview-practice\?case=(\d+)"/)
  const { id, sheet, formula, answer } = excelCases[caseIndex(number)]
  assert.equal(id, 'city-balance')
  assert(html.includes(formula))
  const overdue = sheet.rows
    .filter(([, city, status, , days]) => city === 'Pune' && status === 'Open' && days > 0)
    .reduce((sum, row) => sum + row[3], 0)
  for (const amount of [answer, overdue, answer - overdue])
    assert(html.includes('₹' + amount.toLocaleString('en-IN')))
})
