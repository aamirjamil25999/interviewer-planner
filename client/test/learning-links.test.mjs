import { test } from 'node:test'
import assert from 'node:assert/strict'
import { createElement } from 'react'
import { renderToStaticMarkup } from 'react-dom/server'
import { topics } from '../src/prep/catalog.js'
import { index } from '../src/bookshelf/academy/catalog.mjs'
import { chapterUrl } from '../src/bookshelf/academy/tracks.mjs'
import { topicGuides, topicResources } from '../src/learn/paths.js'
import { prompts } from '../src/learn/prompts.mjs'
import { cases } from '../src/learn/cases.mjs'
import { toolExamples } from '../src/workshops/catalog.mjs'
import Workshop from '../src/workshops/Workshop.mjs'
import { indexable } from '../publishing.js'

const lessons = new Map(index.map((chapter) => [chapterUrl(chapter), chapter.title]))

test('topic banks keep existing guides and link directly to the named lessons', () => {
  assert.deepEqual(topicResources(undefined), [])
  assert(topicResources('javascript').some(([url]) => url === '/learn/javascript/closures'))
  for (const { id } of topics) {
    const links = topicResources(id)
    const urls = new Set(links.map(([url]) => url))
    assert.equal(links.length, urls.size, id)
    for (const guide of topicGuides[id] || []) assert(urls.has('/' + guide), guide)
    for (const [url, label] of links) {
      assert(label && indexable(url), url)
      if (url.startsWith('/learn/')) {
        assert(lessons.has(url), url)
        assert(label.includes(lessons.get(url)), label)
      }
    }
  }
})

test('visualizers and coding workshops point to published lessons without needing scripts', () => {
  for (const route of ['/python-visualizer', '/sql-visualizer', '/git-simulator', '/dsa-sheet', '/weekly-coding-contest']) {
    const html = renderToStaticMarkup(createElement(Workshop, { route, example: toolExamples[route] }))
    const href = html.match(/href="(\/learn\/[^"]+)"/)?.[1]
    assert(lessons.has(href) && indexable(href), route)
  }
})

test('the application letter exercise links back to the job description case', () => {
  const [path, exercise] = prompts['cover-letter-generator']
  assert(exercise.trim())
  assert(cases.some((item) => item.path === path && item.tool === '/cover-letter-generator'))
  assert(indexable(path))
})
