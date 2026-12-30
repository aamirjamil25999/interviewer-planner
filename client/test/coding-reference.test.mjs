import { test } from 'node:test'
import assert from 'node:assert/strict'
import { grade } from '../src/prep/sandbox.js'
import { problems } from '../src/student/more.js'

async function verifyReference(name, cases, setup = '') {
  const [, , , , , body] = problems.find((problem) => problem[1] === name)
  const results = await grade('js', `function solve(input) {
    ${setup}
    ${body}
  }`, cases)
  assert.deepEqual(results.map((r) => r.ok), cases.map(() => true), name)
}

test('a zero maximum is possible without choosing an empty range', async () => {
  await verifyReference('Best running total', [[[-3, 0, -2], 0], [[-3, -2], -2], [[], 0]])
  await verifyReference('Zero sum pair', [[[1, 2, -1], true], [[0], false], [[0, 0], true]])
})

test('binary search reference solutions handle indices above the signed 32-bit limit', async () => {
  // Generate a virtual increasing sequence on access, without allocating billions of entries.
  const setup = `
    input = new Proxy({length: 2147483649}, {
      get(target, key) {
        if (key === 'length') return target.length
        const i = Number(key)
        if (i < 0 || i >= target.length) throw new Error('Index out of bounds')
        return i - 2147483648
      }
    })`
  for (const name of ['First nonnegative', 'Peak position']) {
    await verifyReference(name, [[null, 2147483648]], setup)
  }
})
