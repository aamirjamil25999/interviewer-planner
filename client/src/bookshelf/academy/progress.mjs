export const storage = 'ip:academy:v1'
export const blank = () => ({ solved: {}, activity: {}, interviews: {}, reviews: {}, notes: {}, drafts: {} })
export function read() {
  const data = blank()
  try {
    const saved = JSON.parse(localStorage.getItem(storage))
    for (const key of Object.keys(data))
      if (saved?.[key] && typeof saved[key] === 'object' && !Array.isArray(saved[key])) data[key] = saved[key]
    if (typeof saved?.last === 'string') data.last = saved.last
    if (Array.isArray(saved?.daily?.items) && Array.isArray(saved.daily.checked)) data.daily = saved.daily
  } catch {}
  return data
}
export function dateKey(now = Date.now(), offset = 0) {
  const date = new Date(now)
  date.setDate(date.getDate() + offset)
  return [
    date.getFullYear(),
    String(date.getMonth() + 1).padStart(2, '0'),
    String(date.getDate()).padStart(2, '0'),
  ].join('-')
}
export function streak(activity, now = Date.now()) {
  let count = 0,
    offset = activity[dateKey(now)] ? 0 : -1
  while (activity[dateKey(now, offset - count)]) count++
  return count
}
export const intervals = [1, 3, 7]
export function attempt(p, id, ok, now = Date.now()) {
  const reviews = { ...p.reviews },
    prev = reviews[id],
    day = dateKey(now)
  const change = { reviews, last: id }
  if (!ok) {
    reviews[id] = { due: now + 86400000, stage: 0 }
    return { ...p, ...change }
  }
  if (!p.solved[id]) change.solved = { ...p.solved, [id]: now }
  if (p.daily?.day === day && p.daily.items.includes(id) && !p.daily.checked.includes(id)) {
    change.daily = { ...p.daily, checked: [...p.daily.checked, id] }
  }
  if (!p.solved[id] || prev?.due <= now)
    change.activity = { ...p.activity, [day]: (p.activity[day] || 0) + 1 }
  if (prev?.due <= now) {
    const stage = prev.stage + 1
    if (stage === intervals.length) delete reviews[id]
    else reviews[id] = { stage, due: now + intervals[stage] * 86400000 }
  }
  return { ...p, ...change }
}
export function interviewDone(p, key, now = Date.now()) {
  const day = dateKey(now)
  if (p.interviews[key]) return p
  return {
    ...p,
    interviews: { ...p.interviews, [key]: now },
    activity: { ...p.activity, [day]: (p.activity[day] || 0) + 1 },
  }
}
export const ids = (key) => Array.from({ length: 10 }, (_, i) => key + '/' + (i + 1))
export const passed = (p, key) => ids(key).filter((id) => p.solved[id]).length
export const complete = (p, key) => passed(p, key) === 10 && !!p.interviews[key]
export function mission(p, keys, now = Date.now()) {
  const due = Object.keys(p.reviews)
    .filter((id) => p.reviews[id].due <= now)
    .sort((a, b) => p.reviews[a].due - p.reviews[b].due)
  const recent = p.last?.split('/').slice(0, 2).join('/')
  const backlog = keys.filter((key) => key !== recent)
  const pool = [...(keys.includes(recent) ? [recent] : []), ...backlog]
  const next = pool.flatMap(ids).filter((id) => !p.solved[id])
  const repeat = pool.flatMap(ids).sort((a, b) => p.solved[a] - p.solved[b])
  return [...new Set([...due, ...next, ...repeat])].slice(0, 3)
}
export function feedback(answer, keywords) {
  const body = answer.toLowerCase().trim()
  const hits = keywords.filter((k) => body.includes(k.toLowerCase()))
  return [
    [hits.length > 0, 'Name a key idea', hits.join(', ') || keywords.join(' / ')],
    [
      /\b(example|for instance|suppose|e\.g|input|output|jaise|maan lo)\b|\d/i.test(body),
      'Walk through an example',
      'Give a specific input and its result.',
    ],
    [
      /\b(because|since|so that|kyunki|isliye|reason|therefore|taaki|kyo|ise liye)\b/i.test(body),
      'Explain why',
      'Connect a choice to its result.',
    ],
    [
      /\b(if|unless|edge|risk|empty|error|fail|however|but|agar|lekin|galat|khaali)\b/i.test(body),
      'Mention a trade-off',
      'Consider an edge case or limitation.',
    ],
  ]
}
