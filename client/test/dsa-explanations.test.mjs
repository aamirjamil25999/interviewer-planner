import assert from 'node:assert/strict'
import { test } from 'node:test'
import { dsa } from '../src/bookshelf/academy/dsa.mjs'
import { explanations } from '../src/bookshelf/academy/dsa-explanations.mjs'
import { feedback } from '../src/bookshelf/academy/progress.mjs'

test('each DSA chapter has its own interview tied to the working example', () => {
  assert.equal(dsa.length, 20)
  assert.deepEqual(Object.keys(explanations).sort(), dsa.map(c => c.slug).sort())
  for (const field of ['interview', 'model']) {
    assert.equal(new Set(dsa.map(c => c[field])).size, dsa.length, field)
  }
  for (const chapter of dsa) {
    const { slug, interview, model, questions, keywords } = chapter
    // The lab runs the reference function to produce these cases. A change
    // to its example should trigger a review of the corresponding prose.
    const [sample] = questions.find(q => q.kind === 'code').cases
    const { walkthrough } = explanations[slug]
    assert(interview.replaceAll(' ', '').includes(JSON.stringify(sample.input)), slug)
    assert(walkthrough.replaceAll(' ', '').includes(JSON.stringify(sample.expected)), slug)
    assert(!model.includes(chapter.pitfall), slug)
    for (const [ok, label] of feedback(model, keywords)) assert(ok, slug + ' · ' + label)
  }
})

test('running-time feedback explains the chosen answer and space costs', () => {
  for (const { slug, model, questions } of dsa) {
    const quiz = questions.find(q => q.prompt.startsWith('Which running time'))
    assert(quiz.explain.includes(quiz.answer), slug)
    assert.match(quiz.explain, /space/, slug)
    assert(model.includes(quiz.explain), slug)
  }
  // Use the actual implementations, including temporary copies and stacks.
  assert.match(explanations.merge.cost, /O\(n\) extra space.*O\(n\) result/)
  assert.match(explanations.queue.cost, /O\(n\) extra space.*O\(s\) output/)
  assert.match(explanations['binary-tree'].cost, /O\(log n\) extra space.*O\(n\) output/)
  assert.match(explanations['breadth-first-search'].cost, /O\(V\) extra space.*O\(V\) distance/)
  assert.match(explanations.recursion.cost, /stack frame.*O\(n\)/)
  assert.match(explanations.bitwise.cost, /31 iterations/)
})
