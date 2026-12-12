// Only ship source text for the isolated QuickJS guest. No Node streams or host bindings.
import { build } from 'esbuild'
import { writeFile, mkdir } from 'node:fs/promises'
const dir = 'node_modules/.practice'
await mkdir(dir, { recursive: true })
for (const [globalName, entry] of [
  ['JSCPP', 'JSCPP'],
  ['Sucrase', 'sucrase'],
]) {
  const { outputFiles } = await build({
    entryPoints: [entry],
    bundle: true,
    platform: 'browser',
    globalName,
    minify: true,
    write: false,
    plugins: [
      {
        name: 'virtual-stdio',
        setup(b) {
          b.onResolve({ filter: /^(util|stream)$/ }, ({ path }) => ({ path, namespace: 'guest' }))
          b.onLoad({ filter: /.*/, namespace: 'guest' }, () => ({
            contents: 'exports.Stream=class {};exports.inspect=String',
          }))
        },
      },
    ],
  })
  await writeFile(dir + '/' + globalName + '.txt', outputFiles[0].contents)
}
