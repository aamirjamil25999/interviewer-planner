import test from 'node:test'
import assert from 'node:assert/strict'
import { publishing, indexable, candidates } from '../client/publishing.js'
import { cgpa, salary, weekly, portfolio } from '../client/src/learn/metrics.js'
import { guides } from '../client/src/learn/guides.js'
import { articles } from '../client/src/learn/paths.js'
import { drills } from '../client/src/learn/drills.js'
import { quiz, selectQuiz } from '../client/src/learn/questionSets.js'
import { query, setup, exercises } from '../client/src/learn/dataset.js'
import init from '../client/node_modules/sql.js/dist/sql-wasm.js'
test('ad verification requires confirmed hosting, production and a custom domain', () => {
  const env = {
    SITE_URL: 'https://example.test',
    ADSENSE_CLIENT: 'ca-pub-1234567890123456',
    COMMERCIAL_HOSTING_CONFIRMED: 'yes',
    VERCEL_ENV: 'production',
    GOOGLE_SITE_VERIFICATION: 'example-1234567',
  }
  assert.match(publishing(env).adsTxt, /^google.com, pub-1234567890123456, DIRECT/)
  for (const change of [
    { SITE_URL: 'https://example.vercel.app' },
    { VERCEL_ENV: 'preview' },
    { COMMERCIAL_HOSTING_CONFIRMED: '' },
    { ADSENSE_CLIENT: 'ca-pub-0000000000000000' },
  ])
    assert.equal(publishing({ ...env, ...change }).adsTxt, '')
  assert.equal(publishing({ ...env, VERCEL_ENV: 'preview' }).google, '')
  for (const url of [
    '/weekly-report',
    '/practice/why-hire',
    '/admin',
    '/account-security',
    '/discussion',
  ])
    assert(!indexable(url))
})
test('guide coverage, original scenarios and candidate restrictions', () => {
  const cases = new Set()
  for (const key of Object.keys(guides)) {
    assert(articles.includes(key))
    const item = drills[key]
    assert(item[3][item[4]] && item[5].length > 40)
    cases.add(item[1])
  }
  assert.equal(cases.size, Object.keys(guides).length)
  for (const key of candidates) assert(Object.hasOwn(guides, key))
})
test('calculators handle weights, zero and impossible deductions', () => {
  assert.equal(
    cgpa([
      [8, 20],
      [9, 30],
    ]).average,
    8.6,
  )
  assert.equal(cgpa([[10, 0]]), null)
  assert.equal(cgpa([[0, 10]]).average, 0)
  assert.equal(salary([600000, 60000, 24000, 3000]).monthly, 40000)
  assert.equal(salary([100, 200, 0, 0]), null)
})
test('exports escape custom text and weekly reports exclude older days', () => {
  assert(!portfolio({ 'Full name': '<Demo>', Profile: '<em>test</em>' }).includes('<em>'))
  const values = weekly(
    [
      { day: '2026-01-01', score: 25 },
      { day: '2025-12-25', score: 80 },
    ],
    '2026-01-01',
  )
  assert.equal(values[6].mean, 25)
  assert.equal(
    values.reduce((n, d) => n + d.count, 0),
    1,
  )
})
test('daily quizzes have answer explanations and repeatable challenge links', () => {
  for (const key of Object.keys(quiz)) {
    const list = selectQuiz(key, 9)
    assert.equal(new Set(list).size, 5)
    assert.deepEqual(list, selectQuiz(key, 9))
    assert(list.every(([, answers, i, why]) => answers[i] && why))
  }
})
test('SQLite exercises use disposable data and correct sample results', async () => {
  const SQL = await init()
  const db = new SQL.Database()
  try {
    db.run(setup)
    for (const [i, [, answer]] of exercises.entries()) assert(query(db, answer, i).passed)
    assert(!query(db, 'SELECT * FROM applicants', 0).passed)
    assert.throws(() => query(db, 'SELECT 1; SELECT 2', 0))
  } finally {
    db.close()
  }
})
