import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { test } from 'node:test'
import { dsa } from '../src/bookshelf/academy/dsa.mjs'
import { cppReferences, cppSolution } from '../src/bookshelf/academy/cpp-references.mjs'
import { cppShape } from '../src/prep/languages.js'
import { grade } from '../src/prep/sandbox.js'

const runtime = readFileSync(new URL('../node_modules/.practice/JSCPP.txt', import.meta.url), 'utf8')

for (const slug of Object.keys(cppReferences)) {
  test('Academy C++ · ' + slug, async () => {
    const chapter = dsa.find((c) => c.slug === slug)
    const coding = chapter.questions.filter((q) => q.kind === 'code')
    assert.equal(coding.length, 1)
    const cases = coding[0].cases.map(({ input, expected }) => [input, expected])
    const { args } = cppShape(cases[0])
    const results = await grade('cpp', cppSolution(slug, args), cases, runtime)
    assert.equal(results.length, cases.length)
    for (const [i, result] of results.entries()) {
      assert(result.ok, JSON.stringify({ slug, case: cases[i], actual: result.actual }))
    }
  })
}
