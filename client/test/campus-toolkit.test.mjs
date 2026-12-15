import test from 'node:test'
import assert from 'node:assert/strict'
import { scheduleFor, validDate, agendaFile, tracks } from '../src/growth/campusToolkit.mjs'
import { pages } from '../src/prep/catalog.js'
import { launchSlugs } from '../src/launch/routes.mjs'

test('Campus invite includes exactly seven supported practice tasks for each track', () => {
  const all = Object.keys(tracks).map((track) => scheduleFor('2028-02-27', track))
  for (const week of all) {
    assert.equal(week.rows.length, 7)
    assert.equal(week.rows[2].date, '2028-02-29')
    assert.equal(week.rows[6].date, '2028-03-04')
    assert.equal(new Set(week.rows.map((row) => row.path)).size, 7)
    for (const { path } of week.rows)
      assert.ok(Object.hasOwn(pages, path) || launchSlugs.includes(path.slice(1)), path)
    const url = new URL(week.url)
    assert.equal(url.origin, 'https://interviewplanner.top')
    assert.equal(url.hash, '#agenda')
    assert.deepEqual([...url.searchParams.keys()], ['from', 'week', 'track'])
    assert.deepEqual(scheduleFor(url.searchParams.get('week'), url.searchParams.get('track')).rows, week.rows)
    const share = new URL(week.whatsApp)
    assert.equal(share.origin, 'https://wa.me')
    assert.equal(share.searchParams.get('text'), week.message)
    assert.equal(week.message.split('\n').at(-1), week.url)
  }
  assert.equal(new Set(all.map((week) => week.rows[1].name)).size, all.length)
})
test('Only real dates and predefined tracks are allowed in URLs or ICS content', () => {
  for (const value of [
    null,
    {},
    '2026-02-29',
    '2026-01-00',
    '2027-07-01&code=private',
    '2026-11-31',
    '2026-05-05\nBAD',
  ]) {
    assert.equal(validDate(value), false)
    assert.equal(scheduleFor(value, 'general'), null)
    assert.throws(() => agendaFile(value, 'general'))
  }
  for (const track of ['constructor', '__proto__', 'developer&name=student', {}, null]) {
    assert.equal(scheduleFor('2026-02-28', track), null)
  }
})
test('Every ICS task spans one local calendar day, including across year boundaries', () => {
  const file = agendaFile('2026-12-29', 'developer', new Date('2026-12-10T05:17:00Z'))
  const lines = file.split('\r\n')
  assert.ok(lines.every((line) => Buffer.byteLength(line) <= 75))
  assert.equal(lines.filter((line) => line === 'BEGIN:VEVENT').length, 7)
  assert.equal(lines.filter((line) => line === 'END:VEVENT').length, 7)
  assert.equal(new Set(lines.filter((line) => line.startsWith('UID:'))).size, 7)
  assert.ok(lines.includes('DTSTAMP:20261210T051700Z'))
  assert.ok(lines.includes('DTSTART;VALUE=DATE:20261229'))
  assert.ok(lines.includes('DTEND;VALUE=DATE:20270105'))
  assert.ok(lines.includes('URL:https://interviewplanner.top/git-simulator'))
  assert.ok(file.endsWith('END:VCALENDAR\r\n'))
})
