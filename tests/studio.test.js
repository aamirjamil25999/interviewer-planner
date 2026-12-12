import { test } from 'node:test'
import assert from 'node:assert/strict'
import { readReport } from '../client/src/studio/report.js'
import {
  compose,
  letterFields,
  starFields,
  tasks,
  readiness,
} from '../client/src/learn/workshops.js'
import { companyGuides, articles } from '../client/src/learn/paths.js'
import { companies, findQuestion } from '../client/src/prep/catalog.js'
import { guides } from '../client/src/learn/guides.js'
import { validateEntry, paragraphs } from '../server/editorial.js'

test('editor checks URL shape and requires complete metadata for publication', () => {
  const entry = {
    title: 'How do I practise?',
    kind: 'question',
    action: 'save',
    slug: 'practise',
    body: '',
    seo: '',
    description: '',
  }
  assert.equal(validateEntry(entry).slug, 'practise')
  for (const slug of [
    '',
    ' /abc',
    '../a',
    'a/b',
    'A',
    'title.xml',
    'a--b',
    '-title',
    'a'.repeat(81),
  ])
    assert.throws(() => validateEntry({ ...entry, slug }))
  assert.throws(() => validateEntry({ ...entry, action: 'publish' }))
  assert.deepEqual(paragraphs('Hello\n\n## One\n\nBody'), [
    ['p', 'Hello'],
    ['h2', 'One'],
    ['p', 'Body'],
  ])
})
test('search reports handle quoted CSV values and reject malformed inputs', () => {
  const data = readReport(
    '\uFEFFTop queries,Clicks,Impressions,CTR,Position\r\n"hr, ""round""",50,"1,000",5%,3.1\r\n',
  )
  assert.equal(data.type, 'Queries')
  assert.deepEqual(data.rows[0], {
    label: 'hr, "round"',
    clicks: 50,
    impressions: 1000,
    ctr: 5,
    position: 3.1,
  })
  assert.equal(
    readReport('Top pages,Clicks,Impressions,Position\nhttps://example.test,0,0,0').type,
    'Pages',
  )
  for (const invalid of [
    'A,B,C',
    'Top pages,Clicks,Impressions,Position\nx,4,1,5',
    'Top queries,Clicks,Impressions,Position\n"oops,1,3,4',
  ])
    assert.throws(() => readReport(invalid))
})
test('workshop drafts use typed fields and readiness is weighted equally', () => {
  assert.equal(compose('cover-letter-generator', {}), '')
  const letter = compose('cover-letter-generator', Object.fromEntries(letterFields))
  for (const [, text] of letterFields) assert.ok(letter.includes(text))
  assert.equal(
    compose('star-answer-builder', Object.fromEntries(starFields)),
    starFields.map((x) => x[1]).join(' '),
  )
  assert.equal(readiness([]).score, 0)
  assert.equal(readiness(tasks.slice(0, 4).map((x) => x[0])).score, 50)
  assert.equal(readiness(tasks.map((x) => x[0])).score, 100)
})
test('company practice links use existing guides and real practice IDs', () => {
  for (const [id, key] of Object.entries(companyGuides)) {
    assert(companies.some((c) => c.id === id))
    assert(articles.includes(key))
    assert(findQuestion(guides[key][2]))
  }
})
