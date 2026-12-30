import { test } from 'node:test'
import assert from 'node:assert/strict'
import { loadOpenInterview, loadSetup, loadProgress, saveSetup, rememberOpenInterview, rememberProgress } from '../src/setupStore.js'

test('unavailable storage does not interrupt starting or completing a guest mock', (t) => {
  const block = () => { throw new DOMException('Unavailable', 'SecurityError') }
  for (const key of ['localStorage', 'sessionStorage']) {
    const old = Object.getOwnPropertyDescriptor(globalThis, key)
    Object.defineProperty(globalThis, key, { configurable: true, get: block })
    t.after(() => {
      if (old) Object.defineProperty(globalThis, key, old)
      else delete globalThis[key]
    })
  }
  assert.equal(loadOpenInterview(), '')
  assert.equal(loadSetup(), null)
  assert.deepEqual(loadProgress(), [])
  saveSetup({ candidateName: 'Guest' })
  rememberOpenInterview('example')
  rememberProgress({ id: 'example', status: 'completed', questions: [] })
  rememberOpenInterview('')
})
