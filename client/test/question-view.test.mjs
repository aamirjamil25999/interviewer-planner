import test from 'node:test'
import assert from 'node:assert/strict'
import { createRequire } from 'node:module'
import { runInNewContext } from 'node:vm'
import { fileURLToPath } from 'node:url'
import { build } from 'esbuild'
import { createElement } from 'react'
import { renderToStaticMarkup } from 'react-dom/server'
import { drills } from '../src/roadmaps/challenges.mjs'

// Exercise the first synchronous React render. A nested lazy scenario would
// render only its Suspense placeholder here, moving the question list later.
const { outputFiles } = await build({
  entryPoints: [fileURLToPath(new URL('../src/prep/Hub.jsx', import.meta.url))],
  bundle: true,
  write: false,
  jsx: 'automatic',
  platform: 'node',
  format: 'cjs',
  packages: 'external',
  loader: { '.css': 'empty' },
  define: { 'import.meta.url': '"file:///"' },
})

function firstRender(topic) {
  const module = { exports: {} }
  runInNewContext(outputFiles[0].text, {
    module,
    require: createRequire(import.meta.url),
    location: { pathname: '/interview-questions/' + topic },
  })
  return renderToStaticMarkup(createElement(module.exports.Hub))
}

test('practice cases and question controls appear together on first render', () => {
  for (const topic of Object.keys(drills)) {
    const html = firstRender(topic)
    const scenario = html.indexOf(drills[topic].title)
    assert.ok(scenario >= 0 && scenario < html.indexOf('aria-label="Search questions"'), topic)
    assert.match(html, /aria-label="Choose your prediction"/)
    assert.match(html, /aria-current="page"/)
    assert.match(html, /id="question-1"/)
  }
})

test('other topics still have a searchable list without a case or reserved space', () => {
  // A custom page title does not imply that a scenario exists.
  const express = firstRender('express')
  assert.match(express, /aria-label="Search questions"/)
  assert.doesNotMatch(express, /rapid-case|Opening the practice cases/)
  const html = firstRender('java')
  assert.doesNotMatch(html, /rapid-case|Opening the practice cases/)
  assert.match(html, /aria-label="Search questions"/)
  assert.match(html, /id="question-100"/)
  const descriptions = [...html.matchAll(/aria-describedby="(topic-[^"]+)"/g)]
  assert.equal(descriptions.length, 100)
  for (const [, id] of descriptions) assert.ok(html.includes('id="' + id + '"'))
})
