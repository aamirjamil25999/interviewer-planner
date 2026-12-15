import assert from 'node:assert/strict'
import test from 'node:test'
import {
  dashboardData,
  revisionQueue,
  savePlan,
  clearPlan,
  completeDay,
  settings,
  topicIds,
} from '../src/growth/coach.mjs'
import { currentDay, planKey } from '../src/growth/shortcut.mjs'
import { match, record, topics } from '../src/launch/logic.mjs'
import { attempt, blank, storage, dateKey } from '../src/bookshelf/academy/progress.mjs'

function mock(t, blocked = false) {
  const old = Object.getOwnPropertyDescriptor(globalThis, 'localStorage')
  const data = new Map()
  const guard = () => {
    if (blocked) throw Error('Blocked')
  }
  Object.defineProperty(globalThis, 'localStorage', {
    configurable: true,
    value: {
      getItem: (k) => {
        guard()
        return data.get(k) ?? null
      },
      setItem: (k, v) => {
        guard()
        data.set(k, v)
      },
      removeItem: (k) => {
        guard()
        data.delete(k)
      },
    },
  })
  t.after(() => {
    if (old) Object.defineProperty(globalThis, 'localStorage', old)
    else delete globalThis.localStorage
  })
  return data
}
const role = 'Frontend developer'
const config = {
  role,
  minutes: 45,
  priorities: ['sql', 'react', 'sql', '__proto__', 'private text'],
  draft: 'personal data',
}

test('Only explicitly saved topic IDs and time survive a return visit', (t) => {
  const local = mock(t)
  assert.equal(dashboardData().hasPlan, false)
  assert.equal(currentDay(), null)
  assert.equal(local.size, 0)
  assert.equal(savePlan(config), true)
  const saved = settings()
  assert.deepEqual(saved.priorities, ['sql', 'react'])
  assert.equal(saved.minutes, 45)
  assert.doesNotMatch(local.get(planKey), /private|personal|__proto__/)
  const data = dashboardData()
  assert.equal(data.next.topic, 'sql')
  assert.equal(data.next.learn + data.next.review, 45)
  assert.equal(completeDay(data.next.id, true), true)
  assert.equal(dashboardData().next.href, '/prep-coach#day-2')
  assert.equal(currentDay(), 2)
  record('mock', { skill: 'react', score: 0, total: 2 })
  assert.equal(dashboardData().rows[0].topic, 'sql')
  assert.equal(dashboardData().completed, 1)
  assert.ok(savePlan(config))
  assert.equal(dashboardData().rows[0].topic, 'react')
  assert.equal(dashboardData().completed, 1)
  for (const row of data.rows) completeDay(row.id, true)
  assert.equal(currentDay(), null)
  assert.equal(dashboardData().next, null)
  completeDay(data.rows[4].id, false)
  assert.equal(dashboardData().completed, 6)
  assert.equal(clearPlan(), true)
  assert.equal(currentDay(), null)
  assert.equal(settings().hasPlan, false)
  assert.equal(settings().minutes, 20)
})

test('Readiness is empty until measured, weights groups equally and honours review spacing', (t) => {
  const local = mock(t)
  const now = Date.parse('2026-12-16T03:30:00Z')
  assert.equal(dashboardData(now).readiness, null)
  const id = 'react/hooks/2'
  const p = attempt(attempt(blank(), 'react/hooks/1', true, now), id, false, now)
  local.set(storage, JSON.stringify(p))
  assert.equal(dashboardData(now).readiness, 50)
  assert.equal(dashboardData(now).solved, 1)
  assert.equal(dashboardData(now).due, 0)
  assert.equal(dashboardData(now + 86400000).due, 1)
  assert.equal(revisionQueue(now)[0].url, '/learn#/study/react/hooks/2')
  record('mock', { skill: 'react', score: 2, total: 2 })
  local.set('ip:activity', JSON.stringify([{ id: 'self-introduction', day: dateKey(now, -1), score: 0 }]))
  const view = dashboardData(now)
  assert.equal(view.streak, 2)
  assert.equal(view.readiness, 50)
  assert.deepEqual(
    view.breakdown.map((k) => k.score / k.total),
    [1, 0.5, 0],
  )
  const pass = attempt(p, id, true, now + 86400000)
  local.set(storage, JSON.stringify(pass))
  assert.equal(revisionQueue(now + 86400000).find((row) => row.id === id).stage, 2)
  assert.equal(revisionQueue(now + 86400000).find((row) => row.id === id).ready, false)
})

test('Revision uses last answer, reads existing dates and only offers trusted destinations', (t) => {
  const data = mock(t)
  const now = Date.parse('2026-12-16T03:30:00Z'),
    day = dateKey(now)
  const row = (id, score) => ({ id, score, day })
  data.set(
    'ip:activity',
    JSON.stringify([
      row('self-introduction', 0),
      row('git-conflict', 30),
      row('code-Remove duplicates', 70),
      row('self-introduction', 100),
      row('http://example.test/', 0),
      null,
    ]),
  )
  data.set('ip:reviews', JSON.stringify({ 'git-conflict': Date.parse(day + 'T00:00:00Z') / 86400000 + 3 }))
  const queue = revisionQueue(now)
  assert.deepEqual(
    queue.map((k) => k.url),
    ['/dsa-sheet?task=Remove%20duplicates', '/practice/git-conflict'],
  )
  assert.equal(dashboardData(now).streak, 1)
  assert.equal(dashboardData(now).solved, 0)
  assert.equal(dashboardData(now).due, 1)
  assert.equal(dashboardData(now + 3 * 86400000).due, 2)
})

test('Malformed or unavailable browser storage cannot invent a score or a plan', (t) => {
  const local = mock(t)
  local.set(planKey, JSON.stringify({ role: { toString: 5 }, order: Object.keys(topics).slice(0, 7) }))
  local.set('ip:activity', '{')
  local.set(
    storage,
    JSON.stringify({
      solved: { 'bad/path/3': 1 },
      reviews: { 'react/hooks/11': { stage: 0, due: 3 }, 'react/hooks/1': null },
    }),
  )
  assert.equal(dashboardData().readiness, null)
  assert.equal(settings().hasPlan, false)
  assert.deepEqual(topicIds([...Object.keys(topics)]), Object.keys(topics).slice(0, 7))
  assert.equal(savePlan({ role: 'constructor', minutes: 30 }), false)
})
test('No accidental persistence on storage denial', (t) => {
  mock(t, true)
  assert.equal(savePlan(config), false)
  assert.equal(clearPlan(), false)
  assert.equal(completeDay('session', true), false)
  assert.equal(currentDay(), null)
  assert.equal(dashboardData().hasPlan, false)
})

test('Job and resume parser keeps actions distinct from bare keywords and prioritises explicit gaps', () => {
  const report = match(
    'JavaScript. Built a React dashboard. Git.',
    'Mandatory skills:\nReact\nTypeScript\nCSS\nOptional:\nGit, C++ and Node.js.',
  )
  assert.deepEqual(report.evidence, ['react'])
  assert.deepEqual(report.required, ['react', 'typescript', 'html-css'])
  assert.deepEqual(report.optional, ['git', 'cpp', 'nodejs'])
  assert.deepEqual(report.focus.slice(0, 2), ['typescript', 'html-css'])
  assert.ok(report.drill.every((k) => Object.hasOwn(topics, k)))
  assert.deepEqual(match('', '').focus, [])
})
