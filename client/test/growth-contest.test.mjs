import test from 'node:test'
import assert from 'node:assert/strict'
import { dayInIndia, localRound, localGrade } from '../src/growth/contestData.mjs'

test('daily interview rotates at midnight IST and includes a bilingual rehearsal', () => {
  const time = Date.parse('2026-12-16T00:00:00+05:30')
  const day = dayInIndia(time)
  assert.equal(dayInIndia(time - 1), day - 1)
  assert.equal(dayInIndia(time + 86399999), day)
  for (let n = day; n < day + 365; n++) {
    const { hr, questions } = localRound(n)
    assert.ok(hr.mix && hr.exampleHi && hr.stretch)
    assert.notEqual(hr.id, localRound(n - 1).hr.id)
    assert.equal(questions.length, 5)
    assert.equal(new Set(questions.map((q) => q.prompt)).size, 5)
    assert.equal(new Set([...questions, ...localRound(n - 1).questions].map((q) => q.prompt)).size, 10)
    assert.deepEqual(localRound(n).questions, questions)
    const warm = localRound(n, true).questions
    assert.equal(new Set(warm.map((q) => q.prompt)).size, 5)
    for (const { options, key, why } of [...questions, ...warm]) {
      assert.equal(new Set(options).size, 3)
      assert.ok(options[key] && why)
    }
    assert.equal(
      localGrade(
        questions,
        questions.map((q) => q.key),
      ).score,
      5,
    )
    assert.equal(localGrade(warm, []).score, 0)
  }
})
