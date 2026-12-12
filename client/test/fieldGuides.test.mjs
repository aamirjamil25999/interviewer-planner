import test from 'node:test'
import assert from 'node:assert/strict'
import init from 'sql.js'
import { fieldGuides, fieldDrills, fieldSources, fieldNext } from '../src/learn/fieldGuides.js'
import { questions } from '../src/prep/catalog.js'
import { query, setup, exercises } from '../src/learn/dataset.js'

function paragraphs(slug) {
  return fieldGuides[slug][3].map(([, text]) => text)
}
function selectedAnswer(slug) {
  const [, , , options, answer] = fieldDrills[slug]
  return options[answer]
}

test('all six guides have matching practice questions, distinct cases, drills and primary sources', () => {
  const keys = Object.keys(fieldGuides).sort()
  assert.equal(keys.length, 6)
  for (const map of [fieldDrills, fieldSources, fieldNext])
    assert.deepEqual(Object.keys(map).sort(), keys)
  const cases = new Set()
  const paragraphsSeen = new Set()
  for (const slug of keys) {
    const [title, intro, questionId, sections] = fieldGuides[slug]
    assert(title && intro && sections.length >= 5, slug)
    assert(
      questions.some((q) => q.id === questionId),
      questionId,
    )
    for (const [heading, body] of sections) {
      assert(heading && body && !paragraphsSeen.has(body), slug)
      paragraphsSeen.add(body)
    }
    const [name, scenario, prompt, options, correct, explanation] = fieldDrills[slug]
    assert(name && scenario && prompt && explanation, slug)
    assert.equal(options.length, 3)
    assert.equal(new Set(options).size, options.length)
    assert(Number.isInteger(correct) && options[correct], slug)
    cases.add(scenario)
    assert(fieldSources[slug].length > 0)
    for (const [label, href] of fieldSources[slug]) {
      assert(label)
      assert.equal(new URL(href).protocol, 'https:')
    }
    const [path, linkLabel] = fieldNext[slug]
    assert.match(path, /^\/[a-z0-9-]+$/)
    assert(linkLabel)
  }
  assert.equal(cases.size, keys.length)
})

test('both printed JOIN queries work against the actual SQL lab and lead into challenge 95', async () => {
  const slug = 'sql-join-interview-questions'
  const statements = paragraphs(slug).filter((text) => text.startsWith('SELECT '))
  assert.equal(statements.length, 2)
  const SQL = await init()
  const db = new SQL.Database()
  try {
    db.run(setup)
    const [inflated, corrected] = statements.map((text) => query(db, text, 94))
    assert.deepEqual(inflated.rows, [[6, 136]])
    assert.equal(corrected.rows.length, 8)
    assert.deepEqual(corrected.rows[0], ['Asha Rai', 68, 2])
    assert.deepEqual(
      corrected.rows.find(([name]) => name === 'Aman Dey'),
      ['Aman Dey', 0, 0],
    )
    const counts = query(db, exercises[94][1], 94)
    assert.deepEqual(counts.rows[0], ['Asha Rai', 3, 2])
    assert.deepEqual(
      corrected.rows.map(([name, , offers]) => [name, offers]),
      counts.rows.map(([name, , offers]) => [name, offers]),
    )
    const [duplicateDurations] = db.exec(
      'WITH attempts(minutes) AS (VALUES(20),(20)), offers(id) AS (VALUES(1),(2),(3)) SELECT SUM(minutes), SUM(DISTINCT minutes), (SELECT SUM(minutes) FROM attempts) FROM attempts CROSS JOIN offers',
    )
    assert.equal(selectedAnswer(slug), duplicateDurations.values[0].join(', '))
  } finally {
    db.close()
  }
})

test('the Excel example reconciles the printed rows and keeps a separate payment of the same amount', () => {
  const slug = 'bcom-excel-interview-questions'
  const text = paragraphs(slug).join(' ')
  const rows = [...text.matchAll(/Row (\d) is (C\d+), (\w+), (\w+), (\d+)\./g)]
  assert.deepEqual(
    rows.map((row) => Number(row[1])),
    [2, 3, 4, 5, 6, 7],
  )
  assert(text.includes('=SUMIFS(D2:D7,B2:B7,"Pune",C2:C7,"Paid")'))
  assert(text.includes('=COUNTIF($A$2:$A$7,A2)'))
  const paid = rows.filter(([, , , branch, status]) => branch === 'Pune' && status === 'Paid')
  const payments = paid.map(([, , id, , , amount]) => [id, Number(amount)])
  const total = (amounts) => amounts.reduce((sum, value) => sum + value, 0)
  assert.equal(total(payments.map(([, amount]) => amount)), 2950)
  const confirmed = new Map(payments)
  assert.equal(total([...confirmed.values()]), 2300)
  confirmed.set('C006', 650)
  assert(
    selectedAnswer(slug).startsWith('₹' + total([...confirmed.values()]).toLocaleString('en-IN')),
  )
})

test('the React drill distinguishes a replacement and an updater in both orders', () => {
  const slug = 'react-debugging-interview'
  const snapshot = 4
  const replace = () => snapshot + 2
  const double = (n) => n * 2
  assert.equal(selectedAnswer(slug), String(double(replace())))
  assert.equal(replace(double(snapshot)), 6)
})
