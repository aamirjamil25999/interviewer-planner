import { test } from 'node:test'
import assert from 'node:assert/strict'
import {
  rehearsalExamples,
  rehearsalCues,
  followUps,
  wordCount,
  compareCues,
  remainingSeconds,
} from '../src/student/rehearsal.js'

test('both rehearsal pages include three distinct backgrounds, short and long samples', () => {
  assert.deepEqual(Object.keys(rehearsalExamples), [
    'self-introduction-practice',
    'project-viva-practice',
  ])
  assert.deepEqual(JSON.parse(JSON.stringify(rehearsalExamples)), rehearsalExamples)
  const texts = new Set()
  for (const [slug, examples] of Object.entries(rehearsalExamples)) {
    assert.equal(examples.length, 3)
    for (const [name, brief, short, long] of examples) {
      assert(name && brief)
      assert(wordCount(short) >= 40 && wordCount(short) <= 65, name)
      assert(wordCount(long) >= 90 && wordCount(long) <= 125, name)
      texts.add(short)
      texts.add(long)
    }
    assert.equal(followUps[slug].length, 3)
    assert(new Set(rehearsalCues[slug].map(([label]) => label)).size === rehearsalCues[slug].length)
  }
  assert.equal(texts.size, 12)
  assert.equal(wordCount(' \n '), 0)
  assert.equal(wordCount('मेरा नाम\nRiya   है'), 4)
})
test('timer counts from the deadline and clamps at zero after a background tab delay', () => {
  assert.equal(remainingSeconds(62000, 2000), 60)
  assert.equal(remainingSeconds(62000, 31099), 31)
  assert.equal(remainingSeconds(62000, 61999), 1)
  assert.equal(remainingSeconds(62000, 62000), 0)
  assert.equal(remainingSeconds(62000, 80000), 0)
})
test('manual review compares gained and missing cues and targets the next retry', () => {
  const cues = rehearsalCues['project-viva-practice']
  const result = compareCues(cues, ['Problem', 'Decision'], ['Problem', 'Evidence'])
  assert.deepEqual(result.added, ['Evidence'])
  assert.deepEqual(result.revisit, ['Decision'])
  assert.equal(result.next, cues[1][2])
  assert(
    compareCues(
      cues,
      [],
      cues.map(([label]) => label),
    ).next,
  )
})
