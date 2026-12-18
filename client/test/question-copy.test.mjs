import test from 'node:test'
import assert from 'node:assert/strict'
import { findQuestion, pages, practice, questions } from '../src/prep/catalog.js'
import { check } from '../src/prep/logic.js'
import { answerSources } from '../src/prep/answerSources.mjs'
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

test('each public question has a distinct worked answer covering the feedback students see', () => {
  const seen = new Set()
  for (const q of questions) {
    assert.ok(q.example?.trim(), q.id)
    const normalized = q.example.toLowerCase().replace(/\s+/g, ' ').trim()
    assert.ok(!seen.has(normalized), q.id)
    seen.add(normalized)
    assert.deepEqual(check(q, q.example).filter(c => !c.quote).map(c => c.label), [], q.id)
  }
  for (const [id, [label, href]] of answerSources) {
    assert.ok(findQuestion(id) && label.trim())
    assert.equal(new URL(href).protocol, 'https:')
  }
})

test('the DSA exercise distinguishes a fixed inner loop from an n-step inner loop', () => {
  const q = findQuestion('dsa-complexity')
  const explanation = q.concepts.find((c) => c.label === 'Nested loops').fix
  assert.match(q.stretch, /inner loop/)
  assert.match(explanation, /O\(n\^2\)/)
  assert.match(explanation, /O\(n\)/)
})

test('technical feedback explains exceptions and the worked answers meet their own cues', () => {
  const cases = [
    ['js-async', [/try\/catch/, /caller/, /\.catch\(/]],
    ['mongo-index', [/findOne/, /first match/, /entire collection/]],
    ['cloud-cicd', [/continuous delivery/i, /manual approval/, /continuous deployment/i, /automatically/]],
  ]
  for (const [id, cues] of cases) {
    const q = findQuestion(id)
    const feedback = q.concepts.map(c => c.fix).join(' ')
    for (const cue of cues) assert.match(feedback, cue, id)
    assert.ok(q.example, id)
    assert.deepEqual(check(q, q.example).filter(c => !c.quote), [], id)
  }
})

test('related interview prompts distinguish conditional behavior from guarantees', () => {
  for (const [id, cue] of [
    ['node-errors', /caller/],
    ['react-effect', /Strict Mode/],
    ['ex-errors', /Express 4.*Express 5/],
    ['sql-index', /table scan/],
    ['dsa-binary', /monotonic/],
    ['git-rebase', /fast-forward/],
  ]) {
    assert.match(findQuestion(id).concepts.map(c => c.fix).join(' '), cue, id)
  }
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
