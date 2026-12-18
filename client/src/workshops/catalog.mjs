// Read at build time only. Keep unrelated workshop text out of homepage JavaScript.
import { workshops as languages } from './js-python.mjs'
import { workshops as technical } from './technical.mjs'
import { workshops as interviews } from './interviews.mjs'
import { workshops as practice } from './practice.mjs'

export const examples = Object.create(null)
for (const group of [languages, technical, interviews, practice]) {
  for (const [route, example] of Object.entries(group)) {
    if (Object.hasOwn(examples, route)) throw new Error('Duplicate workshop ' + route)
    examples[route] = example
  }
}
export const toolExamples = Object.fromEntries(
  Object.entries(examples).filter(([route]) => !route.startsWith('/learn/')),
)
