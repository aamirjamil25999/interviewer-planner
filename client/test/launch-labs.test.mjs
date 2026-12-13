import { test } from 'node:test'
import assert from 'node:assert/strict'
import init from 'sql.js'
import { pages } from '../src/launch/labs/data.mjs'
import { eventTrace, programs, pythonTrace } from '../src/launch/labs/traces.mjs'
import {
  initialRows,
  students,
  workshopJoin,
  queryText,
  findMatches,
  initialGit,
  compare,
  applyGit,
  connect,
  evaluateBoard,
  starterEdges,
  scaledEdges,
} from '../src/launch/labs/models.mjs'
import { deck, machines, patterns } from '../src/launch/labs/exercises.mjs'
import { grade } from '../src/prep/sandbox.js'
import { dsa } from '../src/bookshelf/academy/dsa.mjs'
test('practice labs have original, substantive lesson copy and examples', () => {
  const rows = Object.values(pages)
  assert.equal(rows.length, 8)
  for (const field of ['title', 'intro', 'lesson', 'example', 'tip']) {
    assert.equal(new Set(rows.map((x) => x[field])).size, 8)
    assert(rows.every((x) => x[field].length >= (field === 'title' ? 15 : 70)))
  }
})
test('event model drains recursively scheduled microtasks after the script and between timers', () => {
  const frames = eventTrace(
    ['nested', 'log', 'timer', 'chain', 'promise', 'micro', 'log'].map((type, id) => ({
      type,
      label: String(id),
    })),
  )
  assert.deepEqual(frames.at(-1).output, ['1', '6', '4', '5', '3', '0', '2'])
  assert.deepEqual(frames[0].output, [])
  assert.deepEqual(frames.at(-1).timers, [])
  assert.deepEqual(frames.at(-1).micro, [])
  assert.throws(() => eventTrace([{ type: 'eval' }]))
})
test('bounded Python model traces assignments, indentation, ranges and negative division without executing Python source', () => {
  const run = (s) => pythonTrace(s).at(-1).output
  assert.deepEqual(run(programs['Running total']), ['3', '3', '8'])
  assert.deepEqual(run(programs['Count down']), ['5', '4', '3', '2', '1', '0'])
  assert.deepEqual(run(programs.Multiply), ['120'])
  assert.deepEqual(run('x = 3\nfor i in []:\n  x += 1\nprint(x)'), ['3'])
  assert.deepEqual(run('x=4\nprint(2*(x+3))\nprint(-7 // x)\nprint(-7 % x)'), ['14', '-2', '1'])
  for (const s of [
    'print(missing)',
    'print(1/0)',
    'print(1//0)',
    'import os',
    'print(alert(1))',
    'for i in range(0,3,0):\n  print(i)',
    'for i in range(31):\n  print(i)',
    'for i in range(1):\nprint(i)',
    'if True:\n  x=2',
    'x=1000000001',
  ])
    assert.throws(() => run(s), s)
})
test('all workshop register configurations match the generated SQLite statement, even with duplicates and missing rows', async () => {
  const SQL = await init()
  const db = new SQL.Database()
  try {
    db.run(
      'CREATE TABLE students(id INTEGER PRIMARY KEY,name TEXT);CREATE TABLE attendance(id INTEGER PRIMARY KEY,student INTEGER,topic TEXT)',
    )
    students.forEach((name, i) => db.run('INSERT INTO students VALUES (?,?)', [i + 1, name]))
    for (const rows of [initialRows, [...initialRows, [1, 'SQL']], []]) {
      db.run('DELETE FROM attendance')
      rows.forEach(([student, topic], i) =>
        db.run('INSERT INTO attendance VALUES (?,?,?)', [i + 1, student, topic]),
      )
      for (const left of [false, true])
        for (const topic of ['', 'SQL', 'Git', 'React'])
          for (const placement of ['ON', 'WHERE']) {
            const sql = queryText(left, topic, placement)
            assert.deepEqual(workshopJoin(rows, left, topic, placement), db.exec(sql)[0]?.values || [], sql)
          }
    }
  } finally {
    db.close()
  }
})
test('matcher reports groups, zero-length matches, unicode offsets, limits and syntax errors', () => {
  assert.deepEqual(findMatches('A(\\d+)', 'gi', '🌊a12, A6').list, [
    { at: 2, full: 'a12', groups: ['12'] },
    { at: 7, full: 'A6', groups: ['6'] },
  ])
  assert.equal(findMatches('a', 'i', 'Aa').list.length, 1)
  assert.equal(findMatches('^|$', 'g', 'a').list.length, 2)
  assert.equal(findMatches('(?=.)', 'g', 'a'.repeat(200)).more, true)
  assert.throws(() => findMatches('[', 'g', 'x'))
  assert.throws(() => findMatches('a'.repeat(180), 'g', 'aa'))
})
const edit = (repo, file, value) => applyGit(repo, 'edit', { file, value })
const commit = (repo, file, value) =>
  applyGit(applyGit(edit(repo, file, value), 'stage'), 'commit', 'Change ' + file)
test('Git exercise keeps the staged snapshot separate, supports fast-forward and independent merges, and detects conflicts', () => {
  const initial = initialGit()
  const feature = applyGit(initial, 'branch', 'feature')
  let draft = applyGit(edit(feature, 'title', 'A'), 'stage')
  draft = applyGit(edit(draft, 'title', 'B'), 'commit', 'First')
  assert.equal(draft.commits[1].snapshot.title, 'A')
  assert.deepEqual(compare(draft.work, draft.staged), ['title'])
  assert.throws(() => applyGit(draft, 'switch', 'main'))
  const main = applyGit(commit(feature, 'title', 'New title'), 'switch', 'main')
  assert.equal(main.work.title, initial.work.title)
  assert.equal(applyGit(main, 'merge', 'feature').branches.main, 1)
  const merged = applyGit(commit(main, 'subtitle', 'New subtitle'), 'merge', 'feature')
  assert.deepEqual(merged.work, { title: 'New title', subtitle: 'New subtitle' })
  assert.deepEqual(merged.commits.at(-1).parents, [2, 1])
  assert.equal(applyGit(merged, 'merge', 'feature').commits.length, 4)
  assert.throws(() => applyGit(commit(main, 'title', 'Competing title'), 'merge', 'feature'), /Conflict/)
  assert.throws(() => applyGit(initial, 'branch', 'main'))
  assert.equal(initial.commits.length, 1)
})
test('architecture board validates paths before estimating cache misses, writes and per-instance load', () => {
  assert.equal(evaluateBoard(starterEdges, 100, 80, 75).dbLoad, 100)
  assert.deepEqual(evaluateBoard(scaledEdges, 100, 80, 75), {
    notices: [],
    apis: 2,
    cached: 2,
    writes: 20,
    dbReads: 20,
    dbLoad: 40,
    perApi: 50,
    served: 60,
  })
  assert.equal(evaluateBoard(scaledEdges, 100, 80, 0).dbLoad, 100)
  assert.throws(() => connect(starterEdges, 'browser', 'api1'))
  assert.throws(() => connect(starterEdges, 'db', 'db'))
  assert(evaluateBoard([['browser', 'db']], 100, 80, 75).notices.length)
  assert(evaluateBoard([], 100, 80, 75).notices.length)
})
test('frontend machine coding examples all pass the isolated browser evaluator', async () => {
  for (const m of machines) {
    const cases = await grade('js', m.answer, m.tests)
    assert.equal(cases.length, 5)
    assert(
      cases.every((c) => c.ok),
      m.name,
    )
    assert((await grade('js', m.seed, m.tests)).some((c) => !c.ok))
  }
})
test('each pattern question has one answer and a matching DSA lesson', () => {
  const items = deck()
  assert.equal(items.length, patterns.length)
  assert.equal(new Set(items.map((c) => c.slug)).size, 12)
  for (const row of items) {
    assert(row.options.includes(row.answer))
    assert.equal(new Set(row.options).size, 4)
    assert(dsa.some((t) => t.slug === row.slug))
  }
})
