import test from 'node:test'
import assert from 'node:assert/strict'
import { findQuestion, pages, practice, questions } from '../src/prep/catalog.js'
import { questionRanges } from '../src/prep/questionRanges.mjs'
import { buildQuestions } from '../../server/questions.js'

test('published questions, practice descriptions and follow-ups use complete sentences', () => {
  for (const q of questions) {
    const text = JSON.stringify([q, pages[practice(q.id)]])
    assert.doesNotMatch(text, /\{domain\}/, q.id)
    assert.doesNotMatch(text, /\b(?:a|an|this|your|the|one|every|same|missing|which) an? shopping app\b/i, q.id)
    assert.equal(pages[practice(q.id)][1], q.prompt, q.id)
  }
  for (const id of ['mongo-embed', 'mongo-index', 'oop-encap', 'oop-compose', 'dsa-complexity', 'git-rebase']) {
    assert.match(findQuestion(id).prompt, /shopping app/i, id)
  }
  for (const id of ['java-pillars', 'dsa-complexity']) {
    assert.match(findQuestion(id).stretch, /shopping app/i, id)
  }
})

test('the DSA exercise distinguishes a fixed inner loop from an n-step inner loop', () => {
  const q = findQuestion('dsa-complexity')
  const explanation = q.concepts.find((c) => c.label === 'Nested loops').fix
  assert.match(q.stretch, /inner loop/)
  assert.match(explanation, /O\(n\^2\)/)
  assert.match(explanation, /O\(n\)/)
})

test('mock prompts and follow-ups use the selected CV context independently of the public bank', () => {
  for (const [cvText, context] of [['clinic', 'a clinic app'], ['analytics', 'an analytics dashboard']]) {
    for (const [skill, id] of [['java', 'java-pillars'], ['dsa', 'dsa-complexity']]) {
      const mock = buildQuestions({ skills: [skill], cvText, level: 'beginner' })
      const q = mock.questions.find((item) => item.templateId === id)
      assert.ok(q.prompt.toLowerCase().includes(context), q.prompt)
      assert.ok(q.stretch.includes(context), q.stretch)
      assert.doesNotMatch(JSON.stringify(mock.questions), /\{domain\}|shopping app/i)
      assert.match(findQuestion(id).stretch, /shopping app/i)
    }
  }
})

test('topic links include the final question without an extra empty group', () => {
  assert.deepEqual(questionRanges(15), [])
  assert.deepEqual(questionRanges(30).at(-1), { href: '#question-16', label: '16–30' })
  assert.deepEqual(questionRanges(100).at(-1), { href: '#question-91', label: '91–100' })
})
