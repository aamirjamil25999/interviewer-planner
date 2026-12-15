import test from 'node:test'
import assert from 'node:assert/strict'
import { comparison, sessions } from '../src/growth/compare.mjs'
import { dailySeries, visitEvents } from '../src/growth/metrics.mjs'
import { packs, month, mark } from '../src/growth/pack.mjs'
import { referralURL } from '../src/growth/referral.js'
import { launchSlug } from '../src/launch/routes.mjs'

test('Mock history compares chronological rounds and omits unmeasured skills', () => {
  const a = { id: 'old', score: 61, skills: { sql: [5, 6], git: [5] }, at: '2026-12-01' }
  const b = { id: 'new', score: 68, skills: { sql: [6, 7], js: [3] }, at: '2026-12-03' }
  assert.equal(comparison(a, a), null)
  const data = comparison(b, a)
  assert.equal(data.change, 7)
  assert.equal(data.same, false)
  const context = { role: 'Frontend', level: 'Junior', round: 'technical' }
  assert.equal(comparison({ ...a, ...context }, { ...b, ...context }).same, true)
  assert.equal(comparison({ ...a, ...context }, { ...b, ...context, level: 'Senior' }).same, false)
  assert.equal(data.retry, 'js')
  assert.deepEqual(
    data.rows.map((r) => [r.skill, r.delta]),
    [
      ['js', null],
      ['sql', 1],
      ['git', null],
    ],
  )
  assert.deepEqual(sessions([a, null, b, { ...a, score: 'wrong' }]), [b, a])
})
test('Daily return counters count completed starts once and measure exactly day seven', () => {
  const storage = {
    getItem() {
      return this.value
    },
    setItem(k, v) {
      this.value = v
    },
  }
  const start = Date.UTC(2026, 0, 1)
  const day = 86400000
  assert.deepEqual(visitEvents(storage, start), ['first_visit', 'active_browser'])
  assert.deepEqual(visitEvents(storage, start + day, true), ['active_browser', 'study_start'])
  assert.deepEqual(visitEvents(storage, start + day, true), [])
  assert.deepEqual(visitEvents(storage, start + 7 * day), ['active_browser'])
  assert.deepEqual(visitEvents(storage, start + 8 * day), ['study_return7', 'active_browser'])
  assert.deepEqual(visitEvents(storage, start + 8 * day, true), [])
  assert.deepEqual(visitEvents(storage, start + 9 * day), ['active_browser'])
  assert.deepEqual(Object.keys(JSON.parse(storage.value)).sort(), ['last', 'start'])
})
test('The seven-day denominator is offset by one week and excludes partial today', () => {
  const series = dailySeries({
    accounts: { today: '2026-01-15' },
    period: 7,
    daily: [
      { day: '2026-01-01', event: 'study_start', n: 13 },
      { day: '2026-01-08', event: 'study_return7', n: 2 },
      { day: '2026-01-15', event: 'study_start', n: 12 },
    ],
  })
  assert.equal(series.length, 7)
  assert.equal(series[0].eligible, 13)
  assert.equal(series[0].study_return7, 2)
  assert.equal(series.at(-1).day, '2026-01-14')
})
test('Referral URLs are explicit, same-origin and omit invalid codes', () => {
  const url = (invite) => referralURL('/daily-interview', invite, 'https://interviewplanner.top')
  assert.equal(url('student@example.test'), 'https://interviewplanner.top/daily-interview?from=friend')
  assert.match(url('a'.repeat(24)), /invite=a{24}/)
  assert.throws(() => referralURL('//example.net', '', 'https://interviewplanner.top'))
  assert.throws(() => referralURL('/admin', '', 'https://interviewplanner.top'))
})
test('Practice packs support a marked case and four full weeks per role', () => {
  for (const role of Object.keys(packs)) {
    const weeks = month(role)
    assert.equal(weeks.length, 4)
    for (const week of weeks) {
      assert.equal(week.days.length, 7)
      assert.ok(week.days.includes(packs[role][6]), role + ' lesson missing from ' + week.name)
      for (const url of week.days) assert.ok(url === '/#practice' || launchSlug(url), url)
    }
    const questions = packs[role][3]
    assert.equal(questions.length, 3)
    assert.ok(mark(questions, {}).every((r) => !r.right && r.selected === 'Skipped'))
    assert.ok(
      mark(
        questions,
        questions.map((x) => x[2]),
      ).every((r) => r.right && r.reason && r.expected),
    )
  }
})
