import { getQuickJS } from 'quickjs-emscripten'
import { grade } from './sandbox.js'
async function interpreter(language) {
  switch (language) {
    case 'py':
      return (
        await Promise.all([
          import('skulpt/dist/skulpt.min.js?raw'),
          import('skulpt/dist/skulpt-stdlib.js?raw'),
        ])
      )
        .map((m) => m.default)
        .join('\n')
    case 'ts':
      return (await import('../../node_modules/.practice/Sucrase.txt?raw')).default
    case 'cpp':
      return (await import('../../node_modules/.practice/JSCPP.txt?raw')).default
    case 'coffee':
      return (
        await import('coffeescript/lib/coffeescript-browser-compiler-legacy/coffeescript.js?raw')
      ).default
    case 'lua':
      return (await import('fengari-web/dist/fengari-web.js?raw')).default
    default:
      return ''
  }
}
self.onmessage = async ({ data: { code, cases, language = 'js' } }) => {
  try {
    const [runtime] = await Promise.all([interpreter(language), getQuickJS()])
    self.postMessage({ ready: true })
    self.postMessage({ results: await grade(language, code, cases, runtime) })
  } catch (e) {
    self.postMessage({ error: String(e?.message || e).slice(0, 250) })
  }
}
