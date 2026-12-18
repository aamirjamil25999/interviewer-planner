// The chapter index and the live question list share the same fragment URLs.
export const batchSize = 15
export function questionRanges(count) {
  if (count <= batchSize) return []
  return Array.from({ length: Math.ceil(count / batchSize) }, (_, i) => {
    const start = i * batchSize + 1
    return { href: '#question-' + start, label: start + '–' + Math.min(start + batchSize - 1, count) }
  })
}
