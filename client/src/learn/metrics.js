import { dayKey, dayNumber } from '../prep/logic.js'
export function cgpa(rows) {
  if (
    !rows.length ||
    rows.some(
      ([g, c]) =>
        g === '' ||
        !Number.isFinite(+g) ||
        +g < 0 ||
        +g > 10 ||
        !Number.isFinite(+c) ||
        +c <= 0 ||
        +c > 500,
    )
  )
    return null
  const credits = rows.reduce((sum, r) => sum + Number(r[1]), 0)
  return { credits, average: rows.reduce((sum, [g, c]) => sum + g * c, 0) / credits }
}
export function salary(values) {
  if (values[0] === '' || values.some((n) => !Number.isFinite(+n) || +n < 0 || +n > 1e10)) return null
  const [ctc, bonus, cost, deduction] = values.map(Number)
  const fixed = ctc - bonus - cost
  return fixed < deduction * 12 || ctc === 0 ? null : { fixed, monthly: fixed / 12 - deduction }
}
export function weekly(entries, today = dayKey()) {
  const now = dayNumber(today)
  return Array.from({ length: 7 }, (_, i) => {
    const date = new Date((now + i - 6) * 86400000).toISOString().slice(0, 10)
    const list = entries.filter((e) => e.day === date)
    return {
      date,
      count: list.length,
      mean: list.length ? Math.round(list.reduce((s, e) => s + e.score, 0) / list.length) : null,
    }
  })
}
export function portfolio(data) {
  const escape = (x) => x.replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('>', '&gt;')
  const name = escape(data['Full name'].trim())
  return (
    '<!doctype html><html lang="en"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>' +
    name +
    '</title><style>body{margin:6vh auto;max-width:760px;padding:0 6%;font:18px/1.6 system-ui;color:#163a32;background:#faf7ed}header{font:bold clamp(36px,8vw,66px)/1.1 Georgia;padding-bottom:1em}section{border-top:1px solid #acc2b8}p{white-space:pre-wrap;overflow-wrap:anywhere}h2{font-size:18px;color:#00654a}</style><header>' +
    name +
    '</header>' +
    Object.entries(data)
      .filter(([k, v]) => k !== 'Full name' && v.trim())
      .map(([k, v]) => '<section><h2>' + escape(k) + '</h2><p>' + escape(v) + '</p></section>')
      .join('') +
    '</html>'
  )
}
