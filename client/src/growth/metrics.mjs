const DAY = 86400000
// Only the event name goes to the server. No device or account identifier.
export function visitEvents(storage, now, firstSession = false) {
  const day = Math.floor(now / DAY)
  const events = []
  const key = 'ip:practice-days:1'
  let history
  try {
    history = JSON.parse(storage.getItem(key))
  } catch {}
  if (!Number.isInteger(history?.last) || history.last > day) history = {}
  if (history.last == null) events.push('first_visit')
  if (history.last !== day) {
    if (day - history.start === 7) events.push('study_return7')
    events.push('active_browser')
  }
  history.last = day
  if (firstSession && !Number.isInteger(history.start)) {
    history.start = day
    events.push('study_start')
  }
  storage.setItem(key, JSON.stringify(history))
  return events
}
export function dailySeries({ daily, accounts, period }) {
  const last = Date.parse(accounts.today + 'T00:00:00Z')
  const date = (i) => new Date(last - i * DAY).toISOString().slice(0, 10)
  const byDay = new Map()
  for (const row of daily) {
    if (!byDay.has(row.day)) byDay.set(row.day, {})
    byDay.get(row.day)[row.event] = row.n
  }
  return Array.from({ length: period }, (_, idx) => {
    const i = period - idx
    return { day: date(i), eligible: byDay.get(date(i + 7))?.study_start || 0, ...byDay.get(date(i)) }
  })
}
