import test from 'node:test'
import assert from 'node:assert/strict'
import { average, rotation, solvedStreak } from '../src/student/challenges.js'
import { calendar } from '../src/student/calendar.js'
import { schedule } from '../src/prep/logic.js'
import { questions } from '../src/prep/catalog.js'

test('daily questions and weekly sets roll over at midnight in India', () => {
  const sunday = Date.parse('2026-12-13T18:29:59.999Z')
  const before = rotation(sunday),
    after = rotation(sunday + 1)
  assert.equal(before.date, '2026-12-13')
  assert.equal(after.date, '2026-12-14')
  assert.equal(before.week, '2026-12-07')
  assert.equal(before.next, after.week)
  assert.notDeepEqual(before.tasks, after.tasks)
  const days = Array.from({ length: 30 }, (_, i) => rotation(sunday + i * 86400000))
  assert.equal(new Set(days.map((d) => d.daily[1])).size, 30)
  for (const d of days) assert.equal(new Set(d.tasks.map((t) => t[1])).size, 3)
  assert.deepEqual(days[1].tasks, days[7].tasks)
})
test('streak counts unique consecutive dates and partial submissions score zero for missing tasks', () => {
  const dates = ['2026-11-29', '2026-11-30', '2026-11-30', '2026-12-01']
  assert.equal(solvedStreak(dates, '2026-12-01'), 3)
  assert.equal(solvedStreak(dates, '2026-12-02'), 3)
  assert.equal(solvedStreak(dates, '2026-12-03'), 0)
  assert.equal(average([100, 75, null]), 58)
  assert.equal(average([null, null, null]), 0)
})
test('reminders start at the next local time and preserve the correct site', () => {
  const now = new Date(2026, 11, 31, 18, 0, 0)
  const origin = 'https://sample-long-preview-name--interviewplanner-top.netlify.app'
  const file = calendar('18:00', 90, false, now, origin)
  assert(file.split('\r\n').every((line) => line.length <= 75))
  assert.match(file, /DTSTART:20270101T180000\r\n/)
  assert(file.replaceAll('\r\n ', '').includes('URL:' + origin + '/daily-coding-challenge'))
  assert(file.includes('RRULE:FREQ=DAILY;COUNT=90'))
  const earlier = calendar('18:01', 7, true, now)
  assert(earlier.includes('DTSTART:20261231T180100'))
  assert(earlier.includes('URL:https://interviewplanner.top/interview-planner'))
  for (const time of ['24:00', '18:60', '15:20\nTRIGGER:PT1S'])
    assert.throws(() => calendar(time, 7))
  assert.throws(() => calendar('12:00', 10000))
})
test('semester plans mix skills, mark revisits and reserve 13 mock days', () => {
  for (const role of ['Java', 'Python', 'Cloud']) {
    const rows = schedule({ role, days: 90, start: '2026-09-01' }, [])
    assert.equal(rows.filter((row) => row.mock).length, 13)
    assert(
      new Set(
        rows
          .slice(0, 12)
          .filter((row) => !row.mock)
          .map((row) => row.question.skill),
      ).size >= 3,
    )
    if (role === 'Cloud') assert(rows.some((row) => row.revisit))
  }
  assert.equal(new Set(questions.map((q) => q.id)).size, questions.length)
})
