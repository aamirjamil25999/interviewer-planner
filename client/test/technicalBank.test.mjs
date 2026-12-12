import test from 'node:test'
import assert from 'node:assert/strict'
import { questions, findQuestion, practice, pages } from '../src/prep/catalog.js'
import { check } from '../src/prep/logic.js'
import { technicalBank } from '../src/prep/technicalBank.js'

for (const skill of ['java', 'python']) {
  test(skill + ' has at least 100 distinct topics, prompts and valid practice links', () => {
    const entries = questions.filter((q) => q.skill === skill)
    assert(entries.length >= 100)
    for (const field of ['topic', 'id', 'prompt']) {
      const values = entries.map((q) => q[field].trim().toLowerCase())
      assert.equal(new Set(values).size, values.length, field)
    }
    for (const q of entries) {
      assert.equal(findQuestion(q.id), q)
      assert(pages[practice(q.id)], q.id)
    }
  })
}
test('technical exercises recognise both cues in the model answer while rejecting a blank one', () => {
  for (const item of technicalBank) {
    assert.match(item.stretch, /\?$/)
    assert.equal(new Set(item.concepts.map((c) => c.label)).size, 2)
    assert(item.concepts.every((c) => c.fix && c.aliases.every(Boolean)))
    assert(
      check(item, item.example).every((c) => c.quote),
      item.id,
    )
    assert(
      check(item, '').every((c) => !c.quote),
      item.id,
    )
  }
})
