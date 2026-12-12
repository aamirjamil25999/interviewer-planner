import { problems } from './more.js'

const dayMs = 86400000
// A shared India calendar keeps classmates on the same questions near midnight.
export function rotation(now = Date.now()) {
  const day = Math.floor((now + 330 * 60000) / dayMs)
  const monday = day - ((day + 3) % 7)
  const week = Math.floor((monday + 3) / 7)
  const date = (d) => new Date(d * dayMs).toISOString().slice(0, 10)
  return {
    date: date(day),
    week: date(monday),
    next: date(monday + 7),
    daily: problems[day % problems.length],
    tasks: [0, 1, 2].map((i) => problems[(week * 7 + i * 11) % problems.length]),
  }
}
export function solvedStreak(dates, day) {
  const solved = new Set(dates)
  let t = Date.parse(day),
    days = 0
  const key = () => new Date(t).toISOString().slice(0, 10)
  if (!solved.has(key())) t -= dayMs
  while (solved.has(key())) {
    days++
    t -= dayMs
  }
  return days
}
export function average(scores) {
  return Math.round(scores.reduce((a, b) => a + (b || 0), 0) / scores.length)
}
