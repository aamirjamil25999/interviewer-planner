import test from 'node:test'
import assert from 'node:assert/strict'
import { launchPages } from '../src/launch/content.mjs'
import { launchSlug, launchSlugs, groups } from '../src/launch/routes.mjs'
import { scenarios } from '../src/launch/scenarios.mjs'
import {
  blank,
  key,
  read,
  record,
  coachState,
  match,
  plan,
  result,
  roles,
  topics,
} from '../src/launch/logic.mjs'

test('Studio entries are distinct, reachable and include a lesson and example', () => {
  assert.equal(launchSlugs.length, 40)
  assert.deepEqual([...launchSlugs].sort(), Object.keys(launchPages).sort())
  assert.equal(new Set(Object.values(groups).flat()).size, 38)
  for (const slug of launchSlugs) {
    assert.equal(launchSlug('/' + slug), slug)
    const { title, intro, lesson, example, tip } = launchPages[slug]
    for (const field of [title, intro, lesson, example, tip]) assert.ok(field?.trim(), slug)
  }
  assert.equal(launchSlug('/u/' + 'af'.repeat(12)), 'public-passport')
  for (const path of ['/u/', '/u/' + 'g'.repeat(24), '/u/' + 'a'.repeat(25), '/learn', '/admin', '/'])
    assert.equal(launchSlug(path), '')
})

test('Resume focus only exports predefined topics and distinguishes Java from JavaScript', () => {
  const r = match('Student name, React.js, Java Script and GitHub', 'React, REST APIs, Java and PostgreSQL')
  assert.deepEqual(r.shared, ['react'])
  assert.deepEqual(r.missing, ['sql', 'java', 'api'])
  assert.deepEqual(r.skills, ['javascript', 'react', 'git'])
  assert.equal(new Set(r.drill).size, r.drill.length)
  assert.ok(r.drill.every((k) => Object.hasOwn(topics, k)))
  assert.deepEqual(match('', '').drill, ['communication'])
})

test('Seven-day plan prioritises gaps and preserves completion keys as scores change', () => {
  for (const role of Object.keys(roles)) {
    const s = blank()
    const [first] = plan(role, [], s, 7, 30)
    s.skills[first.topic] = { score: 1, total: 1 }
    const rows = plan(role, [], s, 7, 30)
    assert.equal(rows.length, 7)
    assert.equal(rows.at(-1).id, first.id)
    assert.equal(new Set(rows.map((r) => r.id)).size, 7)
    assert.ok(rows.every((r) => r.learn + r.review === 30 && /^\/[a-z]/.test(r.url)))
  }
  const s = blank()
  s.skills.sql = { score: 0, total: 2 }
  assert.equal(plan('constructor', ['unknown', '__proto__', 'javascript', 'sql'], s, 7, 10)[0].topic, 'sql')
})

test('Browser progress tolerates corrupt storage and uses outstanding bookshelf reviews', (t) => {
  const previous = Object.getOwnPropertyDescriptor(globalThis, 'localStorage')
  const data = new Map([[key, '{']])
  Object.defineProperty(globalThis, 'localStorage', {
    value: { getItem: (k) => data.get(k) ?? null, setItem: (k, v) => data.set(k, v) },
    configurable: true,
  })
  t.after(() => {
    if (previous) Object.defineProperty(globalThis, 'localStorage', previous)
    else delete globalThis.localStorage
  })
  assert.deepEqual(read(), blank())
  data.set(key, JSON.stringify({ completed: true, skills: [], projects: {} }))
  assert.ok(record('practice', { skill: 'sql', score: 2, total: 2, project: 'votes' }))
  assert.ok(read().projects.votes)
  data.set(
    'ip:academy:v1',
    JSON.stringify({
      solved: { 'react/hooks/1': true, 'react/hooks/2': true },
      reviews: { 'react/hooks/1': {} },
    }),
  )
  const state = coachState()
  assert.deepEqual(state.skills.react, { score: 1, total: 2 })
  assert.deepEqual(state.skills.sql, { score: 2, total: 2 })
  assert.equal(read().skills.react, undefined)
})

test('Each company practice report only counts two screening questions', () => {
  assert.equal(Object.keys(scenarios).length, 12)
  for (const [, brief, a, b, exercise, words, solution] of Object.values(scenarios)) {
    assert.ok(brief && exercise && words.length && solution)
    for (const [q, choices, index, why] of [a, b]) {
      assert.ok(q && why && choices[index])
      assert.equal(new Set(choices).size, 3)
    }
    assert.equal(result([a, b], {}), 0)
    assert.equal(result([a, b], { 0: a[2], 1: b[2], 2: 'essay' }), 2)
  }
})
