import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { test } from 'node:test'
import { runInNewContext } from 'node:vm'

const html = readFileSync(new URL('../client/index.html', import.meta.url), 'utf8')
const init = html.match(/<script>([^]*?)<\/script>/)[1]

function firstPaint(saved, dark, entryFailed = false) {
  const dataset = {}
  runInNewContext(init, {
    document: {
      documentElement: { dataset },
      addEventListener(type, callback, capture) {
        assert.equal(type, 'error')
        assert.equal(capture, true)
        if (entryFailed) callback({ target: { matches: (selector) => selector === 'script[type="module"]' } })
      },
    },
    localStorage: {
      getItem(key) {
        assert.equal(key, 'ip:theme')
        if (saved instanceof Error) throw saved
        return saved
      },
    },
    matchMedia(query) {
      assert.equal(query, '(prefers-color-scheme: dark)')
      return { matches: dark }
    },
  })
  return dataset
}

test('an explicit theme overrides device appearance before React loads', () => {
  assert.equal(firstPaint('light', true).theme, 'light')
  assert.equal(firstPaint('dark', false).theme, 'dark')
})

test('a missing entry module releases the reading view without resetting the theme', () => {
  assert.deepEqual(firstPaint('light', true, true), { preference: 'light', theme: 'light', entryFailed: '' })
})

test('explicit system, unavailable or invalid settings follow the device', () => {
  for (const saved of ['system', 'invalid', new Error('storage blocked')]) {
    assert.deepEqual(firstPaint(saved, false), { preference: 'system', theme: 'light' })
    assert.deepEqual(firstPaint(saved, true), { preference: 'system', theme: 'dark' })
  }
})

test('the first visit uses the dark harbour palette before paint', () => {
  for (const device of [true, false])
    assert.deepEqual(firstPaint(null, device), { preference: 'dark', theme: 'dark' })
})
