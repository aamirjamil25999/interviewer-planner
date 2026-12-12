import assert from 'node:assert/strict'
import { test } from 'node:test'
import { questions, pages } from '../src/prep/catalog.js'
import { check, resumeReview } from '../src/prep/logic.js'
import { traces } from '../src/prep/traces.js'
import { demoCv, demoJob, reviewLines } from '../src/prep/evidence.js'
import { examples } from '../src/learn/examples.js'
import { sets, review, questionsFor } from '../src/student/nqtQuestions.js'
test('topic coverage and trace checklists', () => {
  for (const skill of ['java', 'python', 'sql'])
    assert(questions.filter((q) => q.skill === skill).length >= 15)
  for (const q of traces)
    assert(
      check(q, q.example).every((item) => item.quote),
      q.id,
    )
})
test('sample shows evidence and actionable gaps', () => {
  assert.deepEqual(resumeReview(demoCv, demoJob).missing, ['Docker', 'API'])
  assert.equal(reviewLines(demoCv).length, 2)
  assert.equal(reviewLines('• Contact name@example.test').length, 0)
})
test('first round, partial score, retest and skipped items', () => {
  const seen = new Set()
  for (const group of sets)
    for (const [question, choices, key, why] of group) {
      assert(!seen.has(question))
      seen.add(question)
      assert(choices[key] && why)
    }
  for (const attempt of [0, 1]) {
    const topics = [0, 1, 2, 3, 4]
    const answers = Object.fromEntries(
      sets.flatMap((_, i) => questionsFor(i, attempt).map((q, j) => [i + '-' + j, q[2]])),
    )
    assert(review(topics, attempt, answers, 100).every((x) => x.score === 100))
    assert(review(topics, attempt, {}, 0).every((x) => x.score === 0))
    delete answers['2-1']
    assert.deepEqual(
      review([2, 4], attempt, answers, 80).map((r) => r.score),
      [50, 80],
    )
  }
})
test('tool examples have specific instructions and unique content', () => {
  assert.equal(Object.keys(examples).length, 19)
  assert.equal(new Set(Object.values(examples).map((e) => e[1])).size, 19)
  assert(pages['/tcs-nqt-mock-test'])
})
