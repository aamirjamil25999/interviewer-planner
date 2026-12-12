import { dayKey, dayNumber, read, schedule } from '../prep/logic.js'
import { questions, findQuestion } from '../prep/catalog.js'
export function recover(plan, entries, today = dayKey()) {
  const rows = schedule(plan, entries)
  const pending = rows.filter((r) => !r.done)
  const start = dayNumber(today)
  const available = plan.date ? dayNumber(plan.date) - start : pending.length
  if (available <= 0 || !pending.length) return null
  let i = 0
  const dates = rows.map((r) =>
    r.done
      ? r.date
      : new Date((start + Math.floor(i++ * Math.min(1, available / pending.length))) * 86400000)
          .toISOString()
          .slice(0, 10),
  )
  return { ...plan, dates }
}
export function misses(entries = read('activity')) {
  const latest = new Map(entries.map((e) => [e.id, e]))
  return [...latest.values()].reverse().filter((e) => e.score < 100)
}
export function deck(mode, entries = read('activity')) {
  const saved = read('saved').map(findQuestion).filter(Boolean)
  const missed = misses(entries)
    .map((e) => findQuestion(e.id))
    .filter(Boolean)
  const due = read('reviews', {})
  const all = [...new Set([...missed, ...saved, ...questions])]
  if (mode === 'Saved') return saved
  if (mode === 'Mistakes') return missed
  if (mode === 'All') return questions
  return all.filter((q) => (due[q.id] || 0) <= dayNumber(dayKey()))
}
export function safeLink(value) {
  try {
    const url = new URL(value)
    if (url.protocol === 'https:' && !url.username && !url.password) return url.href
  } catch {}
  return ''
}
export function matchRules(values) {
  const valid = values.map(
    (v, i) =>
      v !== '' &&
      Number.isFinite(+v) &&
      (i < 2
        ? +v >= 0 && +v <= 10
        : Number.isInteger(+v) && (i < 4 ? +v >= 1900 && +v <= 2200 : +v >= 0 && +v <= 999)),
  )
  return [
    ['CGPA', 0, 1],
    ['Passing year', 2, 3],
    ['Backlogs', 4, 5],
  ].map(([label, i, j]) => [
    label,
    !valid[i] || !valid[j]
      ? null
      : i === 0
        ? +values[i] >= +values[j]
        : i === 2
          ? +values[i] === +values[j]
          : +values[i] <= +values[j],
  ])
}
export function download(filename, text, type) {
  const url = URL.createObjectURL(new Blob([text], { type }))
  const a = document.createElement('a')
  a.download = filename
  a.href = url
  a.click()
  setTimeout(() => URL.revokeObjectURL(url), 30000)
}
