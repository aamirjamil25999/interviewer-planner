import { test } from 'node:test'
import assert from 'node:assert/strict'
import { programs, buildTrace, parseInput } from '../src/bookshelf/academy/trace.mjs'

test('all built-in traces are bounded, preserve inputs and point to executable lines', () => {
  for (const [name, program] of Object.entries(programs)) {
    const before = program.values.slice()
    const frames = buildTrace(name, program.values, program.target)
    assert.deepEqual(before, program.values)
    assert.ok(frames.length > 1 && frames.length < 200)
    for (const frame of frames) {
      assert.ok(program.code[frame.line-1]?.trim() && frame.message)
      assert.ok(frame.active.every(i=>i>=0 && i<before.length))
    }
    assert.notEqual(frames.at(-1).result, undefined)
  }
})

test('search handles boundaries, duplicates, singletons and absent values', () => {
  for (const mode of ['binary-search','linear-search']) {
    const array = [-8,-2,0,1,4]
    for (const x of [-8,-3,-2,0,1,4,7])
      assert.equal(buildTrace(mode,array,x).at(-1).result, array.indexOf(x))
    assert.equal(buildTrace(mode,[5],5).at(-1).result, 0)
  }
  assert.equal(buildTrace('linear-search',[3,1,3],3).at(-1).result, 0)
})

test('trace snapshots show swaps, variables and linked traversal including cycles', () => {
  const frames = buildTrace('bubble-sort',[2,-9,2,0])
  assert.deepEqual(frames[0].values,[2,-9,2,0])
  assert.deepEqual(frames.at(-1).result,[-9,0,2,2])
  assert.deepEqual(buildTrace('running-sum',[9,-3,1]).at(-1).result,[9,6,7])
  assert.deepEqual(buildTrace('linked-list',[2,-1,1]).at(-1).result,[0,2,1])
  assert.equal(buildTrace('linked-list',[1,2,1]).at(-1).result,'cycle')
})

test('custom inputs are numeric and constrained to the selected walkthrough', () => {
  assert.deepEqual(parseInput('binary-search','-2, 1, 1','0'), {values:[-2,1,1],target:0})
  for(const bad of ['', '1,', '1,,2','1.2', '999', '1,2,3,4,5,6,7,8,9', 'alert(1)'])
    assert.throws(()=>parseInput('bubble-sort',bad))
  assert.throws(()=>parseInput('binary-search','2,1','1'))
  assert.throws(()=>parseInput('binary-search','1,2',''))
  assert.throws(()=>parseInput('linked-list','1,2'))
  assert.throws(()=>parseInput('toString','1'))
})
