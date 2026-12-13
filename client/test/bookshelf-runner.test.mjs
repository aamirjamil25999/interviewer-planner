import { test } from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import init from 'sql.js'
import { grade } from '../src/prep/sandbox.js'
import { gradeSql } from '../src/bookshelf/sqlRunner.js'
import { books, total } from '../src/bookshelf/books.mjs'

const skulpt = ['skulpt.min.js', 'skulpt-stdlib.js']
  .map((file) => readFileSync('node_modules/skulpt/dist/' + file, 'utf8'))
  .join('\n')

test('all bookshelf reference answers pass, starters leave work for the learner', async () => {
  const SQL = await init()
  let count = 0
  for (const book of books) {
    const { language } = book
    for (const lesson of book.lessons) {
      const cases = lesson.cases.map(({ input, expected }) => [input, expected])
      const run = (code) =>
        language === 'sql'
          ? gradeSql(SQL, code, cases)
          : grade(language, code, cases, language === 'py' ? skulpt : '')
      const results = await run(lesson.solution)
      const context = book.id + ' / ' + lesson.title
      assert.equal(results.length, 3, context)
      assert(
        results.every((r) => r.ok),
        context,
      )
      assert(
        (await run(lesson.starter)).some((r) => !r.ok),
        context,
      )
      count++
    }
  }
  assert.equal(count, total)
  assert(count >= 55)
})

test('SQL books use separate, query-only fixtures and bound output size', async () => {
  const SQL = await init()
  const cases = [
    ['DELETE FROM students', [[0]]],
    ['', [[4]]],
  ]
  assert(gradeSql(SQL, 'SELECT COUNT(*) FROM students;', cases).every((r) => r.ok))
  for (const invalid of [
    'DELETE FROM students',
    'SELECT 1; SELECT 2',
    'WITH n AS (SELECT 1) DELETE FROM students',
    'SELECT a.id FROM students a CROSS JOIN students b CROSS JOIN students c',
    'SELECT zeroblob(40)',
  ])
    assert.throws(() => gradeSql(SQL, invalid, cases))
})
