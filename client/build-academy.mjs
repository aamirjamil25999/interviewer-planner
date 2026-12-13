// Freeze the author's traces before Vite minifies function names and operators.
// Only the small navigation index ships with the existing bookshelf.
import { mkdir, writeFile } from 'node:fs/promises'
import { chapters, index } from './src/bookshelf/academy/catalog.mjs'
await mkdir('node_modules/.practice', { recursive: true })
for (const [name, data] of Object.entries({ chapters, index })) {
  await writeFile('node_modules/.practice/' + name + '.json', JSON.stringify(data))
}
