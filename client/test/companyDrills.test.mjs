import assert from 'node:assert/strict'
import { test } from 'node:test'
import { companies } from '../src/prep/options.js'
import { tests } from '../src/student/more.js'
import { companyDrills, placementItems } from '../src/student/companyDrills.js'

test('12 independent placement packs keep the shared questions and add a scenario per aptitude round', () => {
  const prompts = new Set()
  assert.deepEqual(Object.keys(companyDrills).sort(), companies.map((c) => c.id).sort())
  for (const { id } of companies) {
    assert.equal(companyDrills[id].length, 3)
    for (const [round, common] of tests.entries()) {
      const items = placementItems(tests, id, round)
      assert.equal(items.length, 4)
      assert.deepEqual(items.slice(0, -1), common)
      const [q, choices, key, why] = items.at(-1)
      assert.equal(new Set(choices).size, 3)
      assert(Number.isInteger(key) && choices[key] && why)
      assert(!prompts.has(q))
      prompts.add(q)
    }
    for (const round of [-1, 3, 4, 5, 6]) assert.equal(placementItems(tests, id, round), undefined)
  }
  assert.equal(prompts.size, 36)
})
