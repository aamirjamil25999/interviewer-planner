export function sessions(items) {
  if (!Array.isArray(items)) return []
  return items
    .filter(
      (r) =>
        typeof r?.id === 'string' &&
        Number.isFinite(Date.parse(r.at)) &&
        Number.isFinite(r.score) &&
        r.score >= 0 &&
        r.score <= 100 &&
        r.skills &&
        typeof r.skills === 'object',
    )
    .sort((a, b) => Date.parse(b.at) - Date.parse(a.at))
}
const average = (arr) => {
  if (!Array.isArray(arr)) return null
  const valid = arr.filter((n) => Number.isFinite(n) && n >= 0 && n <= 10)
  return valid.length ? Math.round((10 * valid.reduce((a, b) => a + b, 0)) / valid.length) / 10 : null
}
export function comparison(a, b) {
  if (!a || !b || a.id === b.id) return null
  if (Date.parse(a.at) > Date.parse(b.at)) return comparison(b, a)
  const rows = Array.from(new Set([...Object.keys(a.skills), ...Object.keys(b.skills)]))
    .map((skill) => {
      const from = average(a.skills[skill]),
        to = average(b.skills[skill])
      return { skill, from, to, delta: from == null || to == null ? null : Math.round(10 * (to - from)) / 10 }
    })
    .sort((x, y) => (x.to ?? 11) - (y.to ?? 11))
  return {
    older: a,
    newer: b,
    change: Math.round(b.score) - Math.round(a.score),
    rows,
    retry: rows.find((r) => r.to != null)?.skill,
    same: ['role', 'level', 'round'].every((k) => a[k] && a[k] === b[k]),
  }
}
