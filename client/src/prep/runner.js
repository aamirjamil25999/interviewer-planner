import { grade } from './sandbox.js'
async function interpreter(language) {
  switch (language) {
    case 'py':
      return (
        (await import('skulpt/dist/skulpt.min.js?raw')).default +
        '\n' +
        (await import('skulpt/dist/skulpt-stdlib.js?raw')).default
      )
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
    self.postMessage({ results: await grade(language, code, cases, await interpreter(language)) })
  } catch (e) {
    self.postMessage({ error: String(e?.message || e).slice(0, 250) })
  }
}
