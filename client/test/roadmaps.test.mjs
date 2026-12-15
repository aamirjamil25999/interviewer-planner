import test from 'node:test'
import assert from 'node:assert/strict'
import { pages } from '../src/prep/catalog.js'
import { guidePages } from '../src/learn/guides.js'
import { launchSlugs } from '../src/launch/routes.mjs'
import { companyPath } from '../src/roadmaps/meta.mjs'
import { buildIntro, sample, sampleMix } from '../src/roadmaps/intro.mjs'
import { drills } from '../src/roadmaps/challenges.mjs'
import { roadmaps, nextOpen, validDays } from '../src/roadmaps/plans.mjs'
import { roadmapHtml, roadmapPages, searchEnhancements } from '../src/roadmaps/pages.mjs'

test('Seven-day tracks use independent exercises and real tools for each employer', () => {
  const tasks = new Set()
  assert.equal(Object.keys(roadmaps).length, 4)
  for (const [slug, { id, days }] of Object.entries(roadmaps)) {
    assert.equal(companyPath(id), '/' + slug)
    assert.ok(launchSlugs.includes(slug))
    assert.ok(pages['/company/' + id])
    assert.ok(roadmapPages[slug].title)
    assert.equal(days.length, 7)
    assert.equal(days.at(-1)[3], '/placement-test?company=' + id)
    for (const [title, task, check, url] of days) {
      assert.ok(title && task && check)
      assert.ok(!tasks.has(task))
      tasks.add(task)
      const [path] = url.split('?')
      assert.ok(Object.hasOwn(pages, path) || launchSlugs.includes(path.slice(1)), path)
      assert.ok(roadmapHtml[slug].includes('href="' + url + '"'))
    }
  }
  assert.equal(tasks.size, 28)
  assert.equal(companyPath('constructor'), null)
})
test('Roadmap progress normalises saved days and resumes gaps after revisiting a task', () => {
  assert.deepEqual(validDays([0, 2, 0, '5', null, 1.3, -1, 10, 6]), [0, 2, 6])
  assert.equal(nextOpen({}), 0)
  assert.equal(nextOpen([0, 2]), 1)
  assert.equal(nextOpen([0, 1, 2, 3, 4, 5, 6]), null)
})
test('Interactive question answers match static examples and link to working labs', () => {
  for (const [topic, { cases, lab }] of Object.entries(drills)) {
    const path = '/interview-questions/' + topic
    const { title, description, staticHtml } = searchEnhancements[path]
    assert.deepEqual([title, description], pages[path])
    assert.ok(launchSlugs.includes(lab[0].slice(1)))
    assert.equal(cases.length, 3)
    for (const { correct, why, mix, prompt, source, choices } of cases) {
      assert.equal(new Set(choices).size, 3)
      assert.ok(choices[correct] && why && mix && prompt)
      assert.ok(staticHtml.includes(source[1]))
      assert.ok(staticHtml.includes(choices[correct].replaceAll('>', '&gt;')))
      assert.ok(staticHtml.includes(mix))
    }
    assert.ok(!staticHtml.includes('<Row '))
  }
})
test('Self-introduction drafts use the supplied evidence and separate English and Hinglish samples', () => {
  const path = '/self-introduction-for-interview'
  const { title, description, staticHtml } = searchEnhancements[path]
  assert.deepEqual([title, description], guidePages[path])
  assert.ok(staticHtml.includes(buildIntro(sample)))
  assert.ok(staticHtml.includes(buildIntro(sampleMix, true)))
  assert.equal(buildIntro(['student', ' ', 'I tested it', 'a role']), '')
  assert.equal(
    buildIntro(['a student', ' I built a game. ', 'I ran tests!', 'a tester']),
    'I’m a student. I built a game. I ran tests. I’m looking for a role as a tester.',
  )
})
