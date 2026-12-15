import { execFileSync } from 'node:child_process'
import { mkdir, readFile, writeFile } from 'node:fs/promises'

// Bake only the deployment context into the function, never credentials.
const production = process.env.CONTEXT === 'production'
const env = {
  ...process.env,
  PLANNER_SITE: 'netlify',
  SITE_ENV: production ? 'production' : 'preview',
}
delete env.VERCEL_ENV
execFileSync('npm', ['run', 'build', '--prefix', 'client'], { env, stdio: 'inherit' })
const headers = JSON.parse(await readFile('vercel.json', 'utf8')).headers
const rules = headers.map(({ source, headers }) =>
  [source.replace('(.*)', '*'), ...headers.map((h) => '  ' + h.key + ': ' + h.value)].join('\n'),
)
if (!production) rules.push('/*\n  X-Robots-Tag: noindex')
await writeFile('client/dist/_headers', rules.join('\n') + '\n')
await mkdir('netlify/generated', { recursive: true })
await writeFile(
  'netlify/generated/api.mjs',
  "import { createHandler } from '../adapter.mjs'\nexport const handler = createHandler(" +
    production +
    ')\n',
)

// Register an alert-only form on Netlify. The actual contact form goes to our private API.
if (production) {
  // Public IndexNow verification text, hosted at the root only on the primary site.
  const verification = '2d46d2b916b64826996962cdd0df4a48'
  await writeFile('client/dist/' + verification + '.txt', verification)
  const home = 'client/dist/index.html'
  const html = await readFile(home, 'utf8')
  const alert =
    '<form hidden name="inbox-alert" method="POST" data-netlify="true" netlify-honeypot="website"><input name="website"><input name="notice"><input name="inbox"><input name="time"></form>'
  if (!html.includes('</body>')) throw Error('Missing production document body')
  await writeFile(home, html.replace('</body>', alert + '</body>'))
}
