// Freeze the author's traces before Vite minifies function names and operators.
// Only the small navigation index ships with the existing bookshelf.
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
for (const [name, data] of Object.entries({ chapters, index, retry })) {
  await writeFile('node_modules/.practice/' + name + '.json', JSON.stringify(data))
}
