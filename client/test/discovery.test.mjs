import test from 'node:test'
import assert from 'node:assert/strict'
import { datesFor, monthCells, placementsICS } from '../src/student/placements.mjs'
import { countsAllowed, sourceEvent } from '../src/prep/privacy.mjs'
import { atsScan } from '../src/prep/ats.mjs'
import { trace } from '../src/roadmaps/queue.mjs'

test('Placement calendar respects job stage and rejects impossible dates', () => {
  const job = {
    id: '123',
    status: 'Saved',
    title: 'Research',
    deadline: '2028-02-29',
    interview: '2028-03-02',
  }
  assert.deepEqual(
    datesFor([job]).map((x) => x.kind),
    ['Apply by', 'Interview'],
  )
  assert.deepEqual(
    datesFor([{ ...job, status: 'Applied' }]).map((x) => x.kind),
    ['Interview'],
  )
  assert.deepEqual(
    datesFor([
      { ...job, status: 'Closed' },
      { ...job, status: 'Offer' },
    ]),
    [],
  )
  assert.equal(datesFor([{ ...job, deadline: '2027-02-29', interview: 'later' }]).length, 0)
  assert.equal(monthCells('2028-02').at(-1), job.deadline)
  assert.equal(monthCells('2026-12')[1], '2026-12-01')
})
test('Calendar exports fold UTF-8 and reject injected calendar properties', () => {
  const e = {
    id: 'a123',
    kind: 'Interview',
    date: '2027-02-08',
    title: 'भारत'.repeat(25) + '\r\nATTENDEE:other',
  }
  const file = placementsICS([e, { ...e, id: '1\nX-HEADER:evil' }])
  assert.equal((file.match(/BEGIN:VEVENT/g) || []).length, 1)
  assert.ok(file.split('\r\n').every((line) => Buffer.byteLength(line) <= 75))
  assert.doesNotMatch(file, /X-HEADER|\nATTENDEE/)
  assert.match(file, /TRIGGER:-P1D/)
  assert.match(file, /DTSTART;VALUE=DATE:20270208/)
})
test('Traffic categories exclude URLs, unsupported tags and query contents', () => {
  assert.equal(sourceEvent('?utm_source=LINKEDIN&name=foo', ''), 'source_linkedin')
  assert.equal(
    sourceEvent('?utm_source=person', 'https://www.google.co.in/search?q=private'),
    'source_search',
  )
  assert.equal(sourceEvent('?utm_source=foo', 'https://unrelatedgithub.com/'), null)
  assert.equal(sourceEvent('?utm_source=<html>', 'bad'), null)
  assert.equal(countsAllowed({ doNotTrack: '1' }, 'on'), false)
  assert.equal(countsAllowed({ globalPrivacyControl: true }, 'on'), false)
  assert.equal(countsAllowed({}, 'off'), false)
  assert.equal(countsAllowed({}, 'on'), true)
})
test('Resume export checks locate headings and flag broken glyphs and columns', () => {
  const result = atsScan(
    'Education\nBCA\nTechnical skills\nJavaScript\nProjects\nBookings       2025\n\uFFFD',
  )
  assert.deepEqual(
    result.headings.map((h) => h[1]),
    [1, 3, 5],
  )
  assert.equal(result.issues.length, 2)
  assert.equal(atsScan('Education\nSkills\nExperience').issues.length, 0)
})
test('React state queue separates pending updates from the captured value', () => {
  assert.deepEqual(
    trace(['add', 'replace', 'double']).map((step) => step.after),
    [4, 10, 20],
  )
  assert.deepEqual(
    trace(['replace', 'snapshot', 'double']).map((step) => step.after),
    [10, 4, 8],
  )
})
