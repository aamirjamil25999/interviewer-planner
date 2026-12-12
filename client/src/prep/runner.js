import { getQuickJS } from 'quickjs-emscripten'
self.onmessage = async ({ data: { code, cases } }) => {
  try {
    const vm = await getQuickJS()
    const results = cases.map(([input, expected]) => {
      const until = Date.now() + 250
      const source = code + '\n; JSON.stringify(solve(' + JSON.stringify(input) + '))'
      const actual = vm.evalCode(source, {
        memoryLimitBytes: 8 * 1024 * 1024,
        maxStackSizeBytes: 256 * 1024,
        shouldInterrupt: () => Date.now() > until,
      })
      return { ok: actual === JSON.stringify(expected), actual: String(actual).slice(0, 150) }
    })
    self.postMessage({ results })
  } catch (e) {
    self.postMessage({ error: String(e?.message || e).slice(0, 250) })
  }
}
