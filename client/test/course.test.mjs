import test from 'node:test'
import assert from 'node:assert/strict'
import { phases, weeks, weekIndex, phaseFor, completedWeeks } from '../src/student/course.js'
import { pages } from '../src/prep/catalog.js'
import { tools } from '../src/learn/tools.js'
import { guidePages, guides } from '../src/learn/guides.js'
import { referenceFor } from '../src/learn/references.js'
import { fieldGuides } from '../src/learn/fieldGuides.js'

import { launchSlug } from '../src/launch/routes.mjs'
const valid = (path) =>
  !!launchSlug(path.split('?')[0]) ||
  Object.hasOwn(pages, path.split('?')[0]) ||
  Object.hasOwn(guidePages, path.split('?')[0]) ||
  Object.hasOwn(tools, path.slice(1).split('?')[0])
test('the semester has six phases and 26 distinct practical assignments', () => {
  assert.equal(weeks.length, 26)
  assert.equal(new Set(weeks.map(([title]) => title)).size, 26)
  assert.deepEqual(
    [...new Set(weeks.map((_, i) => phaseFor(i)))],
    phases.map(([name]) => name),
  )
  for (const [title, href, ...tasks] of weeks) {
    assert(valid(href), href)
    assert.equal(tasks.length, 3)
    assert(
      tasks.every((t) => t.length > 30),
      title,
    )
  }
})
test('bookmarked weeks override saved progress and a corrupt local checklist cannot hide a week', () => {
  assert.deepEqual(completedWeeks([0, 2, 0, null, 70, '2', 1.4, -2]), [0, 2])
  assert.deepEqual(completedWeeks({}), [])
  assert.equal(weekIndex('26', []), 25)
  for (const invalid of [null, 'abc', -1, 27, 2.6, '']) assert.equal(weekIndex(invalid, [0, 2]), 1)
  assert.equal(
    weekIndex(
      null,
      weeks.map((_, i) => i),
    ),
    25,
  )
})
test('verified guide links lead to a related tool and HTTPS references', () => {
  for (const slug of Object.keys(guides)) {
    const info = referenceFor(slug)
    assert(info.note)
    if (info.next) assert(valid(info.next[0]), info.next[0])
    if (fieldGuides[slug]) assert(info.next && info.date && info.links.length > 0)
    for (const [title, path] of info.links) assert(title && new URL(path).protocol === 'https:')
  }
})
