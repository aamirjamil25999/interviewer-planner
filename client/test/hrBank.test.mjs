import { test } from 'node:test'
import assert from 'node:assert/strict'
import { hrBank, extraExamplesHi } from '../src/prep/hrBank.js'
import { hr } from '../src/prep/catalog.js'
import { check } from '../src/prep/logic.js'

test('new HR exercises use distinct prompts, follow-ups and samples', () => {
  assert.equal(hrBank.length, 45)
  for (const field of ['id', 'topic', 'prompt', 'hi', 'mix', 'stretch', 'example', 'exampleHi']) {
    const content = hrBank.map((q) => q[field])
    assert(
      content.every((v) => v.trim()),
      field,
    )
    assert.equal(new Set(content).size, 45, field)
  }
})
test('both HR samples contain their three cues and blank answers score zero', () => {
  const originals = Object.entries(extraExamplesHi).map(([id, exampleHi]) => ({
    ...hr.find((q) => q.id === id),
    exampleHi,
  }))
  assert.equal(originals.length, 5)
  const all = [...originals, ...hrBank]
  assert.equal(new Set(all.map((q) => q.id)).size, 50)
  for (const q of all) {
    assert.equal(q.concepts.length, 3, q.id)
    assert(
      check(q, '').every((x) => !x.quote),
      q.id,
    )
    for (const key of ['example', 'exampleHi']) {
      const missed = check(q, q[key])
        .filter((x) => !x.quote)
        .map((x) => x.label)
      assert.deepEqual(missed, [], q.id + ' ' + key)
    }
  }
})
