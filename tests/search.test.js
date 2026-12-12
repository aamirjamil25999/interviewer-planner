import test from 'node:test'
import assert from 'node:assert/strict'
import { pages, topics, questions } from '../client/src/prep/catalog.js'
import { brand, startingPoints } from '../client/src/search.js'
import { topicGuides, readingLabels } from '../client/src/learn/paths.js'
import { guides, guidePages } from '../client/src/learn/guides.js'
import { indexable } from '../client/publishing.js'

test('homepage points to distinct, public learning resources', () => {
  assert.equal(brand.toLowerCase(), 'interviewplanner.top')
  assert.equal(new Set(startingPoints.map(([url]) => url)).size, startingPoints.length)
  for (const [url, label] of startingPoints) {
    assert((pages[url] || guidePages[url]) && label && indexable(url), url)
  }
})

test('topic guides link back to the relevant question library', () => {
  for (const [id, slugs] of Object.entries(topicGuides)) {
    assert(topics.some((t) => t.id === id))
    for (const slug of slugs) {
      assert(guides[slug] && readingLabels[slug] && indexable('/' + slug), slug)
      assert(questions.some((q) => q.id === guides[slug][2]))
    }
  }
  for (const q of questions) assert(q.concepts.length && q.concepts.every((c) => c.fix), q.id)
})
