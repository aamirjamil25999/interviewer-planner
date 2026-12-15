import assert from 'node:assert/strict'
import test from 'node:test'
import { dayInIndia, localRound, localGrade } from '../src/growth/contestData.mjs'
import {
  journalKey,
  loadRounds,
  matchFromLink,
  nextDrill,
  strands,
  updateJournal,
  weekSummary,
} from '../src/growth/dailyProgress.mjs'
import { publicResult } from '../src/growth/practiceShare.mjs'
import { checkedLabels, checklistPlan } from '../src/learn/readinessPlan.js'
import { tasks } from '../src/learn/workshops.js'

const now = dayInIndia(Date.parse('2026-12-16T00:00:00+05:30'))
const { questions } = localRound(now)
const result = localGrade(
  questions,
  questions.map((q, i) => (i % 2 ? q.key : -1)),
)
const origin = 'https://example.org'
test('A friend gets the matching round without user text, answers, query parameters or private scores in requests', () => {
  const share = publicResult('daily', result.score, now, origin + '/?session=SECRET#notes')
  const url = new URL(share.url)
  assert.equal(url.origin + url.pathname + url.search, origin + '/daily-interview?from=friend')
  assert.equal(share.caption.includes('SECRET'), false)
  assert.equal(share.caption.includes(questions[0].prompt), false)
  const match = matchFromLink(url.hash, now + 29)
  assert.deepEqual(match, { day: now, score: result.score })
  assert.deepEqual(localRound(match.day).questions, questions)
  assert.equal(matchFromLink(url.hash, now + 30), null)
  assert.equal(matchFromLink(url.hash, now - 1), null)
  for (const hash of [
    '#round=' + now + '&score=6',
    '#round=' + now + '&score=0&secret=X',
    '#round=-1&score=1',
  ])
    assert.equal(matchFromLink(hash, now), null)
  for (const value of [-1, NaN, 6, '5']) assert.throws(() => publicResult('daily', value, now, origin))
  assert.throws(() => publicResult('other', 1, now, origin))
  const readiness = publicResult('readiness', 8, null, origin)
  assert.equal(readiness.url, origin + '/interview-readiness?from=friend')
  assert.match(readiness.caption, /8\/8/)
})
test('Daily streak counts first attempts only, tolerates no play yet today and resets after a missed day', (t) => {
  let raw
  const before = Object.getOwnPropertyDescriptor(globalThis, 'localStorage')
  t.after(() =>
    before ? Object.defineProperty(globalThis, 'localStorage', before) : delete globalThis.localStorage,
  )
  Object.defineProperty(globalThis, 'localStorage', {
    configurable: true,
    value: {
      getItem: () => raw,
      setItem(k, v) {
        assert.equal(k, journalKey)
        raw = v
      },
    },
  })
  assert.equal(loadRounds(now), null)
  raw = '{}'
  assert.equal(loadRounds(now), null)
  raw = JSON.stringify([
    { day: now - 365, misses: [] },
    { day: now - 1, misses: [6] },
    { day: now + 1, misses: [] },
    null,
  ])
  assert.deepEqual(loadRounds(now), [])
  updateJournal(now - 1, result)
  const rows = updateJournal(now, result)
  const repeat = updateJournal(
    now,
    localGrade(
      questions,
      questions.map((q) => q.key),
    ),
  )
  assert.deepEqual(repeat, rows)
  assert.deepEqual(rows[1], { day: now, misses: [0, 2, 4] })
  assert.equal(weekSummary(rows, now).todayScore, 2)
  assert.equal(weekSummary(rows, now).week.length, 7)
  assert.equal(weekSummary(rows, now).streak, 2)
  assert.equal(weekSummary(rows, now + 1).streak, 2)
  assert.equal(weekSummary(rows, now + 2).streak, 0)
})
test('A repeated weak area takes priority over a new miss, while scores outside this week do not matter', () => {
  assert.equal(strands.length, questions.length)
  const old = Array.from({ length: 10 }, (_, i) => ({ day: now - 7 - i, misses: [0] }))
  const recent = [
    { day: now - 1, misses: [2] },
    { day: now, misses: [0] },
  ]
  assert.deepEqual(nextDrill(result, [...old, ...recent], now), { index: 2, count: 2 })
  assert.equal(
    nextDrill(
      localGrade(
        questions,
        questions.map((q) => q.key),
      ),
      recent,
      now,
    ),
    null,
  )
})
test('Readiness maps every checklist item to a single focus area and ignores unknown stored answers', () => {
  const { groups } = checklistPlan([])
  assert.equal(new Set(groups.flatMap((g) => g.open)).size, tasks.length)
  assert.equal(groups.flatMap((g) => g.open).length, tasks.length)
  const all = tasks.map(([label]) => label)
  assert.deepEqual(checkedLabels(['secret', all[0], all[0]]), [all[0]])
  assert.deepEqual(checkedLabels(null), [])
  assert.equal(checklistPlan(all).priority, null)
  assert.equal(checklistPlan(all.slice(1)).priority.title, 'Speaking clearly')
  assert.equal(checklistPlan(all.filter((_, i) => ![2, 4].includes(i))).priority.title, 'Role fit')
})
