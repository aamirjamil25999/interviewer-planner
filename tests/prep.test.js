import test from 'node:test'
import assert from 'node:assert/strict'
import {
  hr,
  questions,
  companies,
  findQuestion,
  pages,
  practice,
} from '../client/src/prep/catalog.js'
import {
  check,
  speechStats,
  resumeReview,
  stats,
  dayKey,
  schedule,
  tracks,
} from '../client/src/prep/logic.js'
import { aiEnabled } from '../server/ai.js'

test('all catalog links and company packs resolve', () => {
  assert.equal(new Set(questions.map((q) => q.id)).size, questions.length)
  for (const q of questions) {
    assert(pages[practice(q.id)])
    assert(pages['/interview-questions/' + q.skill])
    assert(check(q, '').every((i) => !i.quote))
  }
  for (const c of companies) assert(c.ids.every(findQuestion))
})
test('checklist separates team statements from personal evidence', () => {
  assert.equal(check(hr[0], 'We built a library app').filter((i) => i.quote).length, 0)
  assert.equal(check(hr[0], hr[0].example).filter((i) => i.quote).length, 3)
  assert.equal(
    check(hr[0], 'समस्या के लिए मैंने एक ऐप बनाया और टेस्ट किया').filter((i) => i.quote).length,
    3,
  )
  assert.equal(
    check(hr[0], 'Maine problem ko fix kiya aur result check kiya').filter((i) => i.quote).length,
    3,
  )
})
test('coach avoids pace estimates based on very short samples', () => {
  assert.equal(speechStats('Actually um', 3).wpm, null)
  assert.equal(speechStats('Actually um', 12).fillers.length, 2)
  assert.equal(speechStats('I am agree', 15).suggestions.length, 1)
})
test('JD match handles aliases and language names without false substring matches', () => {
  const report = resumeReview(
    'Built a Node.js backend with JavaScript, React and C++',
    'NodeJS Java C++ Docker',
  )
  assert.deepEqual(report.missing, ['Java', 'Docker'])
  assert.equal(report.match, 50)
  assert.equal(resumeReview('SQL', '').match, null)
})
test('plans cover all roles, leap days and 7/15/30/90 day variants', () => {
  for (const role of Object.keys(tracks))
    for (const days of [7, 15, 30, 90]) {
      const plan = schedule({ role, start: '2024-02-28', days }, [])
      assert.equal(plan.length, days)
      assert(plan.at(-1).mock)
      assert.equal(plan[1].date, '2024-02-29')
      assert(plan.every((r) => r.question))
    }
})
test('a weak skill changes the next drill, completed days stay locked', () => {
  const plan = { role: 'Frontend', start: dayKey(), days: 7, done: { 1: 'js-closure' } }
  const days = schedule(plan, [{ id: 'react-keys', skill: 'react', score: 20 }])
  assert.equal(days[1].question.id, 'js-closure')
  assert.equal(days[2].question.skill, 'react')
})
test('streak counts distinct calendar days with a one day grace period', () => {
  const entries = ['2026-02-28', '2026-03-01', '2026-03-01'].map((day) => ({ day, score: 70 }))
  assert.deepEqual(stats(entries, '2026-03-02'), { streak: 2, xp: 30, readiness: 70 })
  assert.equal(stats(entries, '2026-03-03').streak, 0)
})
test('existing keys alone cannot trigger an external AI call', () => {
  delete process.env.LOCAL_MODEL
  process.env.GROQ_API_KEY = 'fake-local-test-value'
  delete process.env.ENABLE_EXTERNAL_AI
  assert.equal(aiEnabled(), false)
})
