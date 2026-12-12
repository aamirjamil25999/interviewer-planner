import { test } from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { createHash } from 'node:crypto'
import { runInNewContext } from 'node:vm'
import { problems, rounds } from '../client/src/student/more.js'
import { deck, matchRules, misses, recover, safeLink } from '../client/src/student/student.js'
import { schedule } from '../client/src/prep/logic.js'
import { questions, companies, findQuestion, pages } from '../client/src/prep/catalog.js'
import { routes } from '../client/src/student/routes.js'

test('student routes have static pages and every employer has a technical question', () => {
  for (const name of Object.keys(routes)) assert.ok(pages['/' + name])
  for (const c of companies) assert.ok(c.ids.map(findQuestion).some((q) => q.skill !== 'hr'))
  assert.equal(
    rounds.reduce((sum, item) => sum + item[1], 0),
    130,
  )
})
test('all reference solutions pass published and extra cases', () => {
  assert.equal(new Set(problems.map((p) => p[1])).size, 30)
  for (const [, name, , cases, , answer] of problems) {
    for (const [input, expected] of cases) {
      const actual = runInNewContext(
        '(function(input){' + answer + '})(input)',
        { input },
        { timeout: 200 },
      )
      assert.equal(JSON.stringify(actual), JSON.stringify(expected), name)
    }
  }
})
test('review prioritises misses and clears successful retries', () => {
  const entries = [{ id: questions[3].id, score: 50 }]
  assert.equal(deck('Due', entries)[0].id, entries[0].id)
  assert.equal(misses([...entries, { id: entries[0].id, score: 100 }]).length, 0)
})
test('recovery preserves completed days and assigns remaining tasks before the interview', () => {
  const plan = {
    days: 7,
    role: 'Frontend',
    done: { 1: 'react-keys' },
    start: '2026-01-01',
    date: '2026-01-07',
  }
  const result = schedule(recover(plan, [], '2026-01-05'), [])
  assert.equal(result[1].question.id, 'react-keys')
  assert.equal(result[1].date, '2026-01-02')
  assert(
    result.filter((r) => !r.done).every((r) => r.date >= '2026-01-05' && r.date < '2026-01-07'),
  )
  assert.equal(recover(plan, [], '2026-01-07'), null)
})
test('job links and incomplete eligibility criteria', () => {
  assert.equal(safeLink('https://example.test/job'), 'https://example.test/job')
  assert.equal(safeLink('data:text/plain,test'), '')
  assert.equal(safeLink('https://user@example.test/'), '')
  assert.equal(matchRules(['', '', '20', '2026', '', ''])[1][1], null)
  assert.deepEqual(
    matchRules(['7.5', '7', '2025', '2026', '', '0']).map((r) => r[1]),
    [true, false, null],
  )
})
test('theme bootstrap is pinned to content security policy', () => {
  const config = JSON.parse(readFileSync(new URL('../vercel.json', import.meta.url)))
  const script = readFileSync(new URL('../client/index.html', import.meta.url), 'utf8').match(
    /<script>([^]*?)<\/script>/,
  )[1]
  const policy = config.headers[0].headers.find((h) => h.key === 'Content-Security-Policy').value
  assert(policy.includes('sha256-' + createHash('sha256').update(script).digest('base64')))
})

test('temporary guest mocks resume in the same tab and complete without a server session', async () => {
  const cache = new Map()
  globalThis.sessionStorage = { setItem: (k, v) => cache.set(k, v), getItem: (k) => cache.get(k) }
  try {
    const { start, submit, readMock } = await import('../client/src/previewMock.js')
    for (const round of ['technical', 'coding', 'screen', 'behavioral']) {
      const mock = start({
        candidateName: 'Demo',
        role: 'Developer',
        level: 'beginner',
        goal: 'job',
        experienceId: '1',
        skills: ['javascript'],
        round,
      })
      assert.equal(readMock(mock.id).questions.length, mock.questions.length)
      let data = submit(
        mock.id,
        mock.questions[0].id,
        'I built a counter using a function and let the user change its value.',
        false,
      )
      assert.equal(data.questions[1].isFollowUp, true)
      for (const q of data.questions.slice(1)) data = submit(mock.id, q.id, '', true)
      assert.equal(readMock(mock.id).status, 'completed')
      assert(Number.isFinite(data.overallScore))
      assert(data.questions.every((q) => Array.isArray(q.refs)))
    }
  } finally {
    delete globalThis.sessionStorage
  }
})
