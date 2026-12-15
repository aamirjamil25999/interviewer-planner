import test from 'node:test'
import assert from 'node:assert/strict'
import { articles, companyGuides } from '../src/learn/paths.js'
import { companies, questions } from '../src/prep/catalog.js'
import { guides, guidePages } from '../src/learn/guides.js'
import { drills } from '../src/learn/drills.js'
import { referenceFor } from '../src/learn/references.js'
import { practiceGuides, traces } from '../src/learn/interviewPaths.mjs'
import { scenarios, scenarioFor } from '../src/launch/scenarios.mjs'
import { profiles } from '../src/launch/tracks.mjs'
import { launchSlugs } from '../src/launch/routes.mjs'

test('every practice pack reaches its own guide and independent timed round', () => {
  const ids = companies.map((c) => c.id).sort()
  assert.deepEqual(Object.keys(companyGuides).sort(), ids)
  assert.deepEqual(
    Object.keys(scenarios)
      .map((name) => name.toLowerCase())
      .sort(),
    ids,
  )
  const unique = new Set()
  for (const { id, name } of companies) {
    const slug = companyGuides[id]
    assert.equal(scenarioFor(id), name)
    assert.equal(referenceFor(slug).next[0], '/company-simulator?company=' + id)
    assert.ok(referenceFor(slug).links.length > 0)
    const [, brief, q1, q2, prompt] = scenarios[name]
    for (const text of [brief, q1[0], q2[0], prompt]) {
      assert.ok(!unique.has(text), text)
      unique.add(text)
    }
    assert.ok(guides[slug][0].includes(name))
  }
  for (const malformed of [null, '', 'unknown', '__proto__', 'constructor'])
    assert.equal(scenarioFor(malformed), 'TCS')
})
test('all four degree checks and new guides are individually reachable', () => {
  for (const degree of ['mba', 'bca', 'btech', 'bcom']) {
    const key = degree + '-placement'
    assert.equal(profiles[key].quiz.length, 2)
    assert.ok(launchSlugs.includes(key))
  }
  for (const [slug, [title, desc, question, sections]] of Object.entries(practiceGuides)) {
    assert.ok(articles.includes(slug))
    assert.deepEqual(guidePages['/' + slug], [title, desc])
    assert.ok(questions.some((q) => q.id === question))
    assert.ok(drills[slug] && sections.length >= 4)
    assert.equal(new Set(traces[slug]).size, 3)
  }
  assert.equal(
    guides['interview-answers-in-hindi'][3].filter(([h]) => /^[\u0900-\u097f]/.test(h)).length,
    3,
  )
})
