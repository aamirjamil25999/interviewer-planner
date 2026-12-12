import { test } from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { grade } from '../src/prep/sandbox.js'
import { problems } from '../src/student/more.js'
import { starter, languages, firstExample as answers } from '../src/prep/languages.js'
const load = (f) => readFileSync('node_modules/' + f, 'utf8')
const runtime = {
  py: load('skulpt/dist/skulpt.min.js') + '\n' + load('skulpt/dist/skulpt-stdlib.js'),
  lua: load('fengari-web/dist/fengari-web.js'),
  coffee: load('coffeescript/lib/coffeescript-browser-compiler-legacy/coffeescript.js'),
  ts: load('.practice/Sucrase.txt'),
  cpp: load('.practice/JSCPP.txt'),
}
for (const lang of Object.keys(languages))
  test('all duplicate cases in ' + lang, async () => {
    const r = await grade(lang, answers[lang], problems[0][3], runtime[lang])
    assert(
      r.every((x) => x.ok),
      JSON.stringify(r),
    )
  })
test('all reference solutions', async () => {
  for (const [, , prompt, cases, , body] of problems)
    assert(
      (await grade('js', 'function solve(input){' + body + '}', cases)).every((x) => x.ok),
      prompt,
    )
})
test('C++ signature and output adapters', async () => {
  for (const [, , prompt, cases] of problems) {
    await grade('cpp', starter('cpp', cases[0]), [cases[0], cases[2]], runtime.cpp)
  }
  assert(
    (
      await grade(
        'cpp',
        'int solve(char a[],int n,char output[]){output[0]=a[0];return 1;}',
        [['hello', 'h']],
        runtime.cpp,
      )
    )[0].ok,
  )
})
test('no host APIs, no globals retained, bounded loops', async () => {
  assert(
    (
      await grade(
        'js',
        'function solve(){return [typeof fetch,typeof document,typeof postMessage,typeof WebAssembly]}',
        [[0, Array(4).fill('undefined')]],
      )
    )[0].ok,
  )
  assert(
    (
      await grade('js', 'let n=0;function solve(){return ++n}', [
        [0, 1],
        [0, 1],
      ])
    ).every((x) => x.ok),
  )
  await assert.rejects(grade('js', 'function solve(){while(true){}}', [[0, 0]]))
})
