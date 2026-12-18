import { test } from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import init from 'sql.js'
import { chapters, allKeys } from '../src/bookshelf/academy/catalog.mjs'
import {
  attempt,
  blank,
  dateKey,
  interviewDone,
  mission,
  complete,
  passed,
  ids,
  streak,
  feedback,
} from '../src/bookshelf/academy/progress.mjs'
import { runSheet } from '../src/bookshelf/academy/lab.mjs'
import { grade } from '../src/prep/sandbox.js'
import { gradeSql } from '../src/bookshelf/sqlRunner.js'
import { seed } from '../src/bookshelf/sql.mjs'
import { books } from '../src/bookshelf/books.mjs'
import { matchesLesson, relatedLessons, paths, keyOf, courseTotal } from '../src/bookshelf/academy/tracks.mjs'
test('each chapter has ten checkable exercises, an example, interview and unique route', () => {
  assert.equal(chapters.length, 103)
  assert.equal(allKeys.size, 103)
  for (const [id, path] of Object.entries(paths))
    assert.equal(chapters.filter((c) => c.track === id).length, path[3])
  let count = 0
  for (const c of chapters) {
    assert.equal(c.questions.length, 10, keyOf(c))
    for (const prop of ['title', 'hi', 'model', 'concept', 'interview', 'example', 'output', 'pitfall'])
      assert(String(c[prop] ?? '').trim(), keyOf(c) + ' ' + prop)
    assert(c.keywords.length > 0)
    assert(c.questions.filter((q) => q.options).length >= 5)
    for (const q of c.questions) {
      count++
      assert(q.prompt && q.explain)
      if (q.kind === 'code') {
        assert(q.starter && q.solution && q.cases.length >= 3)
        continue
      }
      assert(typeof q.answer === 'string' && q.answer.trim())
      if (q.options) {
        assert.equal(new Set(q.options).size, q.options.length)
        assert(q.options.every((o) => typeof o === 'string' && o.trim()))
        assert(q.options.includes(q.answer))
      }
    }
  }
  assert.equal(count, courseTotal)
  assert.equal(count, 1030)
})
test('all new reference programs pass isolated runner tests', async () => {
  const sql = await init()
  const runtime = ['skulpt.min.js', 'skulpt-stdlib.js']
    .map((name) => readFileSync('node_modules/skulpt/dist/' + name, 'utf8'))
    .join('\n')
  let count = 0
  for (const c of chapters)
    for (const q of c.questions.filter((q) => q.kind === 'code')) {
      const pairs = q.cases.map((x) => [x.input, x.expected])
      const results =
        c.track === 'sql'
          ? gradeSql(sql, q.solution, pairs)
          : await grade(
              c.track === 'python' ? 'py' : 'js',
              q.solution,
              pairs,
              c.track === 'python' ? runtime : '',
            )
      assert(
        results.every((x) => x.ok),
        keyOf(c) + ' ' + q.prompt,
      )
      count += results.length
    }
  assert.equal(count, 280)
})
test('worksheet supports edits and does not persist a table between runs', async () => {
  const SQL = await init()
  assert.deepEqual(runSheet(SQL, seed, 'SELECT count(*) FROM students').rows, [[4]])
  assert.deepEqual(
    runSheet(SQL, 'CREATE TABLE events(n int); INSERT INTO events VALUES(21);', 'SELECT 2*n FROM events;')
      .rows,
    [[42]],
  )
  assert.throws(() => runSheet(SQL, seed, 'SELECT * FROM events'))
  assert.throws(() => runSheet(SQL, seed, 'DELETE FROM students'))
  assert.throws(() => runSheet(SQL, seed, 'SELECT 1; SELECT 2;'))
})
test('a miss creates spaced reviews, a premature retry does not erase them', () => {
  const day = 86400000,
    t = Date.UTC(2026, 11, 10, 3),
    key = keyOf(chapters[0]),
    id = key + '/1'
  let p = attempt(blank(), id, false, t)
  assert.equal(mission(p, [...allKeys], t + day)[0], id)
  p = attempt(p, id, true, t + 3000)
  assert.equal(p.reviews[id].due, t + day)
  p = attempt(p, id, true, t + day)
  assert.equal(p.reviews[id].due, t + 4 * day)
  assert.equal(streak(p.activity, t + day), 2)
  assert.equal(p.activity[dateKey(t)], 1)
  p = attempt(p, id, true, t + 4 * day)
  assert.equal(p.reviews[id].due, t + 11 * day)
  p = attempt(p, id, true, t + 11 * day)
  assert.equal(p.reviews[id], undefined)
})
test('certificate requirements include all ten questions and an interview', () => {
  const key = keyOf(chapters[0])
  let p = blank()
  p.daily = { day: dateKey(), items: mission(p, [...allKeys]), checked: [] }
  for (const id of ids(key)) p = attempt(p, id, true)
  assert.equal(p.daily.checked.length, 3)
  assert.equal(passed(p, key), 10)
  assert(!complete(p, key))
  assert(complete(interviewDone(p, key), key))
  assert.equal(
    feedback('For example, input 0 is valid because the array can be empty', ['array']).filter((r) => r[0])
      .length,
    4,
  )
})

test('every DSA bug actually changes an answer on at least one supplied case', async () => {
  for (const c of chapters.filter((entry) => entry.track === 'dsa')) {
    const broken = c.questions.find((q) => q.kind === 'bug')
    const exercise = c.questions.find((q) => q.kind === 'code')
    assert(!broken.snippet.includes('throw new Error()'))
    const results = await grade(
      'js',
      broken.snippet,
      exercise.cases.map(({ input, expected }) => [input, expected]),
    )
    assert(
      results.some((r) => !r.ok),
      c.slug,
    )
  }
})

test('every original book has a valid related lesson', () => {
  assert.equal(books.length, 23)
  for (const book of books) assert(allKeys.has(relatedLessons[book.id]), book.id)
})

test('search matches both track names and topic slugs even when the chapter title differs', () => {
  const results = chapters.filter((c) => matchesLesson(c, 'JavaScript variables'))
  assert.deepEqual(results.map(keyOf), ['javascript/variables'])
  assert(chapters.some((c) => c.slug === 'binary-search' && matchesLesson(c, 'DSA binary search')))
})
