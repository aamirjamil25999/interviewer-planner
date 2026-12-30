import assert from 'node:assert/strict'
import test from 'node:test'
import { evaluateAnswer, summarize, unknownAnswer } from '../server/evaluate.js'
import { publicInterview } from '../server/interviewView.js'
import { buildRoundQuestions } from '../server/rounds.js'

const question = {
  prompt: 'How would you speed up a database read?',
  concepts: ['table', 'index', 'query'].map(label => ({ label, aliases: [label], fix: 'Explain ' + label })),
}

test('full concept coverage never implies missing points, even when the length cap applies', () => {
  for (const [score, answer] of [
    [3, 'I use a table index on a fast query.'],
    [6, 'I use a table index on a fast query for my website and I can store my data.'],
    [10, 'First I inspect the slow query, then I add an index on the table because it reduces the number of rows to read. I compare the timings on representative data before keeping the change.'],
  ]) {
    const result = evaluateAnswer(question, answer, 'intermediate')
    assert.equal(result.score, score)
    assert.match(result.note, /^Matched 3 of 3 expected points\./)
    assert.doesNotMatch(result.note, /missing|gap|remaining/i)
    assert.deepEqual(result.gaps, [])
  }
  assert.doesNotMatch(summarize(60), /gaps|75/)
})

test('unmatched points, very short and unknown answers keep their separate guidance', () => {
  const partial = evaluateAnswer(question, 'My query retrieves a row from the customer table.', 'beginner')
  assert.match(partial.note, /^Matched 2 of 3/)
  assert.deepEqual(partial.gaps.map(g => g.topic), ['index'])
  const none = evaluateAnswer(question, 'I would first examine the problem with my team.', 'beginner')
  assert.match(none.note, /^Matched 0 of 3/)
  assert.equal(none.gaps.length, 3)
  assert.match(evaluateAnswer(question, 'just an index', 'beginner').note, /too short/)
  assert.match(unknownAnswer(question).note, /marked this as unknown/)
})

test('a full coding answer gets actionable guidance without claiming the code was tested', () => {
  const result = evaluateAnswer(question, 'function query(table, index) { return table[index] }', 'advanced', { coding: true })
  assert.match(result.note, /Matched 3 of 3.*Check your code/)
})

test('behavioral checklist, concept labels and suggested improvements agree', () => {
  const [story] = buildRoundQuestions({ round: 'behavioral', level: 'beginner' }).questions
  const evaluate = answer => evaluateAnswer(story, answer, 'beginner', { round: 'behavioral' })
  const done = evaluate('During a release I had to investigate a bug and fixed it.')
  assert.deepEqual(done.strengths, ['Situation', 'Action', 'Result'])
  assert.equal(done.star.result, true)
  assert.deepEqual(done.gaps, [])
  assert.doesNotMatch(done.note, /missing|gap/i)
  const pending = evaluate('During a release in 2024 I had to investigate a bug so I examined logs.')
  assert.deepEqual(pending.gaps.map(g => g.topic), ['Result'])
  assert.equal(pending.star.result, false)
  assert.ok(pending.score <= 6)
})

test('saved reports repair only known contradictory templates in the read view', () => {
  for (const ending of [
    'The idea is thin. Give one sentence for each missing point.',
    'Add an example for each gap and this answer is interview-ready.',
  ]) {
    const note = 'Matched 3 of 3 expected points. ' + ending
    const feedback = Object.freeze({ note, strengths: ['table', 'index', 'query'], gaps: [] })
    const saved = Object.freeze({ ...question, score: 3, feedback })
    const original = { note: 'Matched 3 of 3 expected points. Custom note.' }
    const partial = { note: 'Matched 2 of 3 expected points. ' + ending }
    const report = publicInterview({ questions: [saved, { feedback: original }, { feedback: partial }] })
    assert.doesNotMatch(report.questions[0].feedback.note, /gap|missing/)
    assert.equal(report.questions[0].score, 3)
    assert.equal(saved.feedback.note, note)
    assert.equal(report.questions[1].feedback, original)
    assert.equal(report.questions[2].feedback, partial)
  }
})
