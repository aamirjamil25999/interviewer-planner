const origin = 'https://interviewplanner.top'
export const tracks = {
  general: 'Campus essentials',
  developer: 'Developer interviews',
  analyst: 'Data interviews',
}
const focus = {
  general: [
    ['Find the pattern', 'Compare two ways to find a missing number.', '/dsa-patterns'],
    ['Explain data', 'Predict which customers have no orders and run a left join.', '/sql-visualizer'],
    ['Practise in pairs', 'Compare a practice answer with a partner and suggest one change.', '/peer-review'],
    ['Beat the clock', 'Pair up for a short coding round and discuss edge cases.', '/code-battle'],
  ],
  developer: [
    [
      'Trace the event loop',
      'Predict the order of a promise and a timer, then trace the queue.',
      '/javascript-event-loop',
    ],
    ['Resolve a Git conflict', 'Try two branches and explain how their changes combine.', '/git-simulator'],
    ['Review a change', 'Spot the bug and compare your fix with another student.', '/review-code'],
    ['Build a filter', 'Test a course picker with mixed case and blank queries.', '/machine-coding'],
  ],
  analyst: [
    [
      'Check a spreadsheet',
      'Calculate a result and verify one boundary case by hand.',
      '/excel-interview-practice',
    ],
    ['Join tables', 'Compare an inner join and a left join on missing records.', '/sql-visualizer'],
    ['Explain a loop', 'Trace an accumulator through a small list of values.', '/python-visualizer'],
    [
      'Explain an insight',
      'Choose a number from your work and explain it without jargon.',
      '/english-interview-practice',
    ],
  ],
}

export function validDate(value) {
  if (typeof value !== 'string' || !/^20\d\d-\d\d-\d\d$/.test(value)) return false
  const d = new Date(value + 'T00:00:00Z')
  return Number.isFinite(d.getTime()) && d.toISOString().slice(0, 10) === value
}
function after(start, n) {
  return new Date(Date.parse(start + 'T00:00:00Z') + n * 86400000).toISOString().slice(0, 10)
}
const fmt = new Intl.DateTimeFormat('en-IN', {
  timeZone: 'UTC',
  weekday: 'short',
  month: 'short',
  day: 'numeric',
})
export function scheduleFor(start, track) {
  if (!validDate(start) || typeof track !== 'string' || !Object.hasOwn(tracks, track)) return null
  const url = origin + '/ambassadors?from=campus&week=' + start + '&track=' + track + '#agenda'
  const rows = [
    ['Set a baseline', 'Take the private assessment and note a topic to revisit.', '/skill-assessment'],
    ...focus[track],
    ['Rehearse an interview', 'Try a timed scenario and a behavioural follow-up.', '/company-simulator'],
    ['Review the week', 'Compare the two assignments with your college group.', '/college-league'],
  ].map(([name, task, path], i) => {
    const date = after(start, i)
    return { name, task, path, date, short: fmt.format(new Date(date + 'T00:00:00Z')) }
  })
  const title = tracks[track]
  const message = [
    'Join our free seven-day placement practice week.',
    title + ' · Starts ' + start,
    'Independent student practice. No recruitment or job offer.',
    url,
  ].join('\n')
  return { title, track, url, rows, message, whatsApp: 'https://wa.me/?text=' + encodeURIComponent(message) }
}

// Use all-day events to keep local dates stable on phones in different time zones.
// Build from known tasks only so no free-form title or group detail enters the file.
export function agendaFile(start, track, now = new Date()) {
  const schedule = scheduleFor(start, track)
  if (!schedule) throw Error('Choose a valid start date and track.')
  const stamp = now.toISOString().replace(/[-:]/g, '').split('.')[0] + 'Z'
  const lines = ['BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//InterviewPlanner.top//Campus practice//EN']
  schedule.rows.forEach(({ date, name, task, path }, i) => {
    lines.push(
      'BEGIN:VEVENT',
      'UID:practice-' + track + '-' + start + '-' + (i + 1) + '@interviewplanner.top',
      'DTSTAMP:' + stamp,
      'DTSTART;VALUE=DATE:' + date.replaceAll('-', ''),
      'DTEND;VALUE=DATE:' + after(start, i + 1).replaceAll('-', ''),
      'TRANSP:TRANSPARENT',
      'SUMMARY:Day ' + (i + 1) + ' - ' + name,
      'DESCRIPTION:' + task.replaceAll(',', '\\,') + '\\n' + origin + path,
      'URL:' + origin + path,
      'END:VEVENT',
    )
  })
  lines.push('END:VCALENDAR', '')
  return lines.map((line) => line.replace(/(.{72})(?=.)/g, '$1\r\n ')).join('\r\n')
}

export async function posterFor(week) {
  const { default: qr } = await import('qrcode')
  const canvas = document.createElement('canvas')
  canvas.width = 1080
  canvas.height = 1350
  const ctx = canvas.getContext('2d')
  const ink = '#fffaf4',
    gold = '#ffd397',
    fog = '#c1c6d6',
    mint = '#93e3c4'
  const text = (s, x, y, size, color = ink, weight = 700, max = 940) => {
    ctx.fillStyle = color
    ctx.font = weight + ' ' + size + 'px sans-serif'
    ctx.fillText(s, x, y, max)
  }
  const fill = (x, y, w, h, c) => {
    ctx.fillStyle = c
    ctx.fillRect(x, y, w, h)
  }
  fill(0, 0, 1080, 1350, '#10121c')
  fill(0, 0, 1080, 12, gold)
  text('InterviewPlanner.top', 62, 92, 38, gold)
  text('7 days of practice', 62, 207, 88)
  text(week.title + '  /  Starts ' + week.rows[0].date, 64, 276, 40, mint)
  week.rows.forEach(({ short, name }, i) => {
    const y = 378 + i * 78
    fill(64, y - 50, 948, 2, '#303545')
    text(short, 64, y, 30, fog, 500, 230)
    text(name, 327, y, 36, ink, 650, 660)
  })
  fill(0, 906, 1080, 444, '#191e2e')
  text('Join the challenge', 64, 1040, 50, gold, 700, 540)
  text('Scan for the free schedule', 64, 1115, 33, ink, 550, 550)
  text('and all seven exercises.', 64, 1161, 33, ink, 550, 550)
  text('Independent practice, no job offer.', 64, 1268, 26, fog, 500, 550)
  const code = await qr.toCanvas(week.url, { width: 350, margin: 4, errorCorrectionLevel: 'M' })
  ctx.drawImage(code, 665, 952)
  return canvas.toDataURL('image/png')
}
