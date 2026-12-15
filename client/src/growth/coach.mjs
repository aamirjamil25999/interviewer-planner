import { coachState, key, plan, read, roles, topics } from '../launch/logic.mjs'
import { read as books, dateKey, streak } from '../bookshelf/academy/progress.mjs'
import { exerciseUrl, keyOf, titleOf } from '../bookshelf/academy/tracks.mjs'
import index from '../../node_modules/.practice/index.json' with { type: 'json' }
import retry from '../../node_modules/.practice/retry.json' with { type: 'json' }
import { planKey } from './shortcut.mjs'

export const minuteOptions = [10, 20, 30, 45, 60]
const chapters = new Map(index.map((ch) => [keyOf(ch), ch]))
const checks = new Map(
  retry.questions.map(([id, title, skill]) => [
    id,
    { title, skill, url: '/practice/' + id, source: 'Interview' },
  ]),
)
for (const name of retry.exercises)
  checks.set('code-' + name, {
    title: name,
    skill: 'dsa',
    url: '/dsa-sheet?task=' + encodeURIComponent(name),
    source: 'Coding',
  })
checks.set('aptitude', {
  title: 'Placement aptitude',
  skill: 'aptitude',
  url: '/aptitude',
  source: 'Interview',
})

function local(key) {
  try {
    return JSON.parse(localStorage.getItem(key))
  } catch {
    return null
  }
}
export function topicIds(ids) {
  return Array.isArray(ids)
    ? [...new Set(ids.filter((id) => typeof id === 'string' && Object.hasOwn(topics, id)))].slice(0, 7)
    : []
}
export function settings() {
  const saved = local(planKey)
  const order = topicIds(saved?.order)
  if (
    order.length === 7 &&
    typeof saved?.role === 'string' &&
    Object.hasOwn(roles, saved.role) &&
    minuteOptions.includes(saved.minutes)
  ) {
    return {
      role: saved.role,
      minutes: saved.minutes,
      priorities: topicIds(saved.priorities),
      order,
      hasPlan: true,
    }
  }
  let oldRole
  try {
    oldRole = localStorage.getItem('ip:coach:role')
  } catch {}
  return {
    role: Object.hasOwn(roles, oldRole) ? oldRole : Object.keys(roles)[0],
    minutes: 20,
    priorities: [],
    order: [],
    hasPlan: false,
  }
}
export function schedule(config, state = coachState()) {
  // Keep a saved day stable across score changes. Rebuilding explicitly re-ranks weak topics.
  const stable = config.order?.length === 7
  return plan(
    config.role,
    stable ? config.order : config.priorities,
    stable ? { skills: {} } : state,
    7,
    config.minutes,
  ).map((r, i) => ({ ...r, day: i + 1, href: '/prep-coach#day-' + (i + 1), done: !!state.completed[r.id] }))
}
export function savePlan(config) {
  if (
    typeof config.role !== 'string' ||
    !Object.hasOwn(roles, config.role) ||
    !minuteOptions.includes(config.minutes)
  )
    return false
  const value = { role: config.role, minutes: config.minutes, priorities: topicIds(config.priorities) }
  value.order = schedule({ ...value, order: topicIds(config.order) }).map((row) => row.topic)
  try {
    localStorage.setItem(planKey, JSON.stringify(value))
    return true
  } catch {
    return false
  }
}
export function clearPlan() {
  try {
    localStorage.removeItem('ip:coach:role')
    localStorage.removeItem(planKey)
    return true
  } catch {
    return false
  }
}
export function completeDay(id, done) {
  const base = read()
  if (done) base.completed[id] = Date.now()
  else delete base.completed[id]
  try {
    localStorage.setItem(key, JSON.stringify(base))
    return true
  } catch {
    return false
  }
}

const dayMs = 86400000
function bookInfo(id) {
  const [track, chapter, n, extra] = id.split('/')
  if (extra !== undefined || !/^(?:[1-9]|10)$/.test(n)) return
  const data = chapters.get(track + '/' + chapter)
  if (data)
    return {
      skill: track,
      source: 'Bookshelf',
      title: titleOf(track) + ' · ' + data.title + ' · Q' + n,
      url: '/learn' + exerciseUrl(id),
    }
}
function validReview(r) {
  return Number.isSafeInteger(r?.due) && r.due > 0 && r.due < 8640000000000000 && [0, 1, 2].includes(r.stage)
}
function history(now) {
  const progress = books()
  const queue = []
  const activity = { ...progress.activity }
  const solved = Object.keys(progress.solved).filter((id) => progress.solved[id] && bookInfo(id))
  const pending = []
  for (const [id, r] of Object.entries(progress.reviews)) {
    const info = bookInfo(id)
    if (!info || !validReview(r)) continue
    pending.push(id)
    queue.push({ ...info, id, due: r.due, stage: r.stage + 1, ready: r.due <= now })
  }
  const latest = new Map()
  const history = local('ip:activity')
  const dates = local('ip:reviews')
  const today = Date.parse(dateKey(now) + 'T00:00:00Z') / dayMs
  if (Array.isArray(history))
    for (const row of history.slice(-400)) {
      if (!checks.has(row?.id) || !Number.isInteger(row.score) || row.score < 0 || row.score > 100) continue
      if (typeof row.day !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(row.day)) continue
      const date = Date.parse(row.day + 'T00:00:00Z') / dayMs
      if (!Number.isFinite(date) || date > today) continue
      activity[row.day] = true
      latest.delete(row.id)
      latest.set(row.id, { score: row.score, date })
    }
  for (const [id, { score, date }] of latest) {
    if (score === 100) continue
    const planned = dates?.[id]
    const day = Number.isInteger(planned) && planned >= date && planned <= today + 7 ? planned : date
    const due = new Date(new Date(day * dayMs).toISOString().slice(0, 10) + 'T00:00:00').getTime()
    queue.push({ ...checks.get(id), id, score, due, ready: day <= today })
  }
  queue.sort((a, b) => a.due - b.due || (a.score ?? 0) - (b.score ?? 0))
  const count = new Set([...solved, ...pending]).size
  const recent = [...latest.values()].sort((a, b) => a.date - b.date).slice(-10)
  const breakdown = []
  const skills = Object.entries(read().skills)
    .filter(([k]) => Object.hasOwn(topics, k))
    .map(([, v]) => v)
  if (skills.length)
    breakdown.push({
      name: 'Saved skill checks',
      score: skills.reduce((n, v) => n + v.score, 0),
      total: skills.reduce((n, v) => n + v.total, 0),
    })
  if (count)
    breakdown.push({ name: 'Bookshelf clear of review', score: count - pending.length, total: count })
  if (recent.length)
    breakdown.push({
      name: 'Interview + coding checks',
      score: recent.reduce((n, v) => n + v.score, 0),
      total: recent.length * 100,
    })
  const readiness = breakdown.length
    ? Math.round((100 * breakdown.reduce((n, k) => n + k.score / k.total, 0)) / breakdown.length)
    : null
  return { queue, readiness, breakdown, solved: solved.length, streak: streak(activity, now) }
}
export function revisionQueue(now = Date.now()) {
  return history(now).queue
}
export function dashboardData(now = Date.now()) {
  const saved = settings()
  const rows = schedule(saved)
  const { queue, ...progress } = history(now)
  return {
    ...saved,
    rows,
    completed: rows.filter((r) => r.done).length,
    next: rows.find((r) => !r.done) ?? null,
    ...progress,
    due: queue.filter((r) => r.ready).length,
  }
}
