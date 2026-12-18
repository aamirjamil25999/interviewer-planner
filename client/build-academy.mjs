// Freeze the author's traces before Vite minifies function names and operators.
// Only the small navigation index ships with the existing bookshelf.
import { examples, toolExamples } from './src/workshops/catalog.mjs'
import { chapterUrl, paths } from './src/bookshelf/academy/tracks.mjs'
import { mkdir, writeFile } from 'node:fs/promises'
import { chapters, index } from './src/bookshelf/academy/catalog.mjs'
import { questions } from './src/prep/catalog.js'
import { problems } from './src/student/more.js'

// Keep raw answers, question banks and compilers out of the dashboard bundle.
const retry = {
  questions: questions.map(({ id, topic, skill }) => [id, topic, skill]),
  exercises: problems.map(([, name]) => name),
}
await mkdir('node_modules/.practice', { recursive: true })
for (const [name, data] of Object.entries({
  chapters: chapters.map(({ track, slug, title, concept, questions }) => ({
    track, slug, title, concept, kinds: questions.map(q => q.kind),
    cpp: Boolean(questions[9].cppSolution),
  })),
  index, retry, toolExamples,
})) {
  await writeFile('node_modules/.practice/' + name + '.json', JSON.stringify(data))
}

// Generate explicit imports so Vite splits the question bank by track. No
// URL or student input is used as a filename at runtime.
const loaders = []
for (const track of Object.keys(paths)) {
  if (!/^[a-z-]+$/.test(track)) throw new Error('Invalid track ID ' + track)
  const lessons = chapters.filter(c => c.track === track)
    .map(c => [c.slug, { ...c, workshop: examples[chapterUrl(c)] }])
  const name = 'track-' + track + '.json'
  await writeFile('node_modules/.practice/' + name, JSON.stringify(Object.fromEntries(lessons)))
  loaders.push(JSON.stringify(track) + ": () => import('./" + name + "', { with: { type: 'json' } })")
}
await writeFile('node_modules/.practice/track-loaders.mjs', 'export default {' + loaders.join(',') + '}')
