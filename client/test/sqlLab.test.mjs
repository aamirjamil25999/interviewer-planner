import test from 'node:test'
import assert from 'node:assert/strict'
import init from 'sql.js'
import {
  setup,
  exercises,
  sqlTopics,
  sqlExamples,
  query,
  exerciseIndex,
  searchExercises,
} from '../src/learn/dataset.js'
import { tables } from '../src/learn/sqlData.js'

test('SQL library has 100 distinct tasks, ten lessons and working challenge links', () => {
  assert.equal(exercises.length, 100)
  assert.equal(sqlTopics.length, 10)
  for (const topic of sqlTopics) assert.equal(searchExercises(topic, '').length, 10)
  for (const column of [0, 1, 2])
    assert.equal(new Set(exercises.map((row) => row[column])).size, 100)
  assert.equal(new Set(sqlExamples.map((i) => exercises[i][3])).size, 10)
  for (const [i, [prompt, , hint, , names]] of exercises.entries()) {
    assert(prompt.length > 25 && hint.length > 25)
    assert(names.every((name) => Object.hasOwn(tables, name)))
    assert.equal(exerciseIndex(String(i + 1)), i)
  }
  assert.deepEqual(searchExercises('', '#42'), [41])
  assert.deepEqual(searchExercises('Window functions', '#42'), [])
  assert(searchExercises('', 'LEFt Join').includes(5))
  assert(searchExercises('', 'rank attempts').includes(71))
  for (const input of [null, '0', '1.2', 'bad', '101']) assert.equal(exerciseIndex(input), 0)
})

test('executable SQL results, sample schema and per-topic outcomes', async () => {
  const SQL = await init()
  const db = new SQL.Database()
  try {
    db.run(setup)
    for (const [name, data] of Object.entries(tables)) {
      const [result] = db.exec('SELECT * FROM ' + name)
      assert.deepEqual(result.columns, data.columns)
      assert.deepEqual(result.values, data.rows)
    }
    const rowCounts = [
      3, 2, 1, 2, 4, 2, 5, 2, 2, 3, 8, 8, 6, 2, 2, 8, 6, 3, 3, 8, 3, 10, 2, 6, 1, 6, 2, 2, 2, 1, 3,
      3, 1, 3, 5, 2, 1, 5, 3, 4, 8, 1, 6, 2, 6, 3, 4, 2, 3, 12, 5, 3, 2, 2, 1, 2, 1, 1, 5, 8, 3, 1,
      3, 6, 8, 3, 4, 3, 2, 2, 15, 15, 15, 6, 15, 15, 15, 15, 15, 6, 4, 2, 4, 1, 3, 1, 1, 3, 1, 3, 2,
      2, 3, 2, 8, 2, 3, 1, 6, 5,
    ]
    const results = exercises.map(([, sql, , , names], i) => {
      const { passed, rows, columns, limited } = query(db, sql, i)
      assert(passed && !limited)
      assert.equal(rows.length, rowCounts[i], 'row count for challenge ' + (i + 1))
      assert(rows.every((row) => row.length === columns.length))
      for (const name of Object.keys(tables))
        if (new RegExp('\\b(?:from|join) ' + name + '\\b', 'i').test(sql))
          assert(names.includes(name), 'missing table in exercise ' + (i + 1))
      return rows
    })
    assert.deepEqual(results[5], [['Riya'], ['Vikram']])
    assert.deepEqual(results[14], [
      ['campus.test', 4],
      ['alumni.test', 2],
    ])
    assert.deepEqual(results[24], [[4]])
    assert.deepEqual(results[36], [[16.7]])
    assert(results[49].every(([, actual, calculated]) => actual === calculated))
    assert.deepEqual(results[54], [[900000]])
    assert.deepEqual(results[60], [[1], [3], [5]])
    assert.deepEqual(results[71].slice(0, 3), [
      [6, 93, 1],
      [13, 93, 1],
      [3, 90, 3],
    ])
    assert.deepEqual(results[83], [[75]])
    assert.deepEqual(results[99], [
      ['Java', 'Farah Ali', 90],
      ['Java', 'Isha Rao', 90],
      ['Java', 'Asha Rai', 84],
      ['SQL', 'Farah Ali', 93],
      ['SQL', 'Riya Paul', 88],
    ])
    assert.equal(query(db, 'SELECT * FROM students', 0).passed, false)
    assert.equal(query(db, 'SELECT a.id FROM attempts a CROSS JOIN attempts b', 0).limited, true)
    assert.throws(() => query(db, 'SELECT 1; SELECT 2', 0))
    assert.throws(() => query(db, 'DELETE FROM interviews', 5))
    assert.throws(() => db.run('DELETE FROM interviews'))
  } finally {
    db.close()
  }
})
