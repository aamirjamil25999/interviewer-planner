import test from 'node:test'
import assert from 'node:assert/strict'
import { searchEnhancements } from '../src/roadmaps/pages.mjs'
import { pages } from '../src/prep/catalog.js'
import { launchSlug } from '../src/launch/routes.mjs'
import { routes } from '../src/student/routes.js'
import { articles } from '../src/learn/paths.js'
import { tools as learning } from '../src/learn/tools.js'
import { matchingSections, tools } from '../src/prep/directory.mjs'
import { supportContext, readablePhone, emailLink } from '../src/contact/topics.mjs'

test('Every shortcut is a distinct registered destination and featured tools are grouped into threes', () => {
  assert.equal(tools.length, 31)
  assert.equal(new Set(tools.map(([href]) => href)).size, tools.length)
  for (const [href, label] of tools) {
    const slug = href.slice(1)
    assert.ok(
      label &&
        (Object.hasOwn(pages, href) ||
          launchSlug(href) ||
          Object.hasOwn(searchEnhancements, href) ||
          Object.hasOwn(routes, slug) ||
          articles.includes(slug) ||
          Object.hasOwn(learning, slug)),
      href,
    )
  }
  assert.deepEqual(
    matchingSections('', false).map((group) => group.links.length),
    [3, 3, 3],
  )
  assert.deepEqual(
    matchingSections(' ', true).flatMap((group) => group.links),
    tools,
  )
})
test('Search includes aliases and collapsed tools without empty sections', () => {
  const match = (query) => matchingSections(query, false).flatMap((s) => s.links.map(([path]) => path))
  assert.deepEqual(match(' CV '), ['/resume-checker'])
  assert.deepEqual(match('SQL coding'), ['/coding-practice'])
  assert.deepEqual(match('calculator'), ['/cgpa-calculator', '/salary-calculator'])
  assert.deepEqual(match('undefined topic XYZ'), [])
})
test('Reports retain only the public post ID and a supported topic', () => {
  const post = 'c3dd3057-50c2-43ad-b414-60375ce56ac0'
  assert.deepEqual(supportContext('?post=' + post + '&topic=campus'), { topic: 'bug', reference: post })
  assert.deepEqual(supportContext('?post=bad&topic=constructor&email=someone'), { topic: '', reference: '' })
  assert.deepEqual(supportContext('?topic=feedback'), { topic: 'feedback', reference: '' })
  assert.equal(readablePhone('+911234567890'), '+91 12345 67890')
  assert.equal(emailLink('team+test@example.com'), 'mailto:team%2Btest@example.com')
})
