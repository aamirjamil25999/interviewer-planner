import { execFileSync } from 'node:child_process'
import { mkdir, readFile, writeFile } from 'node:fs/promises'

// Bake only the deployment context into the function, never credentials.
const production = process.env.CONTEXT === 'production'
const env = { ...process.env, PLANNER_SITE: "netlify", SITE_ENV: production ? 'production' : 'preview' }
delete env.VERCEL_ENV
execFileSync('npm', ['run', 'build', '--prefix', 'client'], { env, stdio: 'inherit' })
const headers = JSON.parse(await readFile('vercel.json', 'utf8')).headers
const rules = headers.map(({source, headers}) =>
  [source.replace('(.*)', '*'), ...headers.map(h => '  ' + h.key + ': ' + h.value)].join('\n'))
if (!production) rules.push('/*\n  X-Robots-Tag: noindex')
await writeFile('client/dist/_headers', rules.join('\n') + '\n')
await mkdir('netlify/generated', { recursive: true })
await writeFile('netlify/generated/api.mjs',
  "import { createHandler } from '../adapter.mjs'\nexport const handler = createHandler(" + production + ")\n")
