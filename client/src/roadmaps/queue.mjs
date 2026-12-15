export const queuePrompt = 'What if you replace a queued state update?'
export const queueExplanation =
  'Start at 3. Adding one with an updater gives 4. Replacing the value with 10 discards that intermediate result. Doubling the pending value gives 20. Move the replacement to the end and the result becomes 10. The count captured by the click handler stays 3 until a new render supplies a fresh value.'
export const operations = {
  add: ['n => n + 1', (n) => n + 1],
  double: ['n => n * 2', (n) => n * 2],
  replace: ['10', () => 10],
  snapshot: ['count + 1', (_, original) => original + 1],
}
export function trace(steps, start = 3) {
  let n = start
  return steps.map((step) => {
    const before = n
    n = operations[step][1](n, start)
    return { before, after: n }
  })
}
