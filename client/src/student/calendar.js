export function calendar(
  time,
  days,
  plan = false,
  now = new Date(),
  origin = 'https://interviewplanner.top',
) {
  if (!/^([01]\d|2[0-3]):[0-5]\d$/.test(time) || ![7, 15, 30, 90].includes(days))
    throw Error('Invalid schedule')
  const start = new Date(now)
  const [h, m] = time.split(':').map(Number)
  start.setHours(h, m, 0, 0)
  if (start <= now) start.setDate(start.getDate() + 1)
  const date = [start.getFullYear(), start.getMonth() + 1, start.getDate()]
    .map((n) => String(n).padStart(2, '0'))
    .join('')
  const local = date + 'T' + time.replace(':', '') + '00'
  const name = plan ? 'Interview practice' : 'Daily coding challenge'
  const route = plan ? 'interview-planner' : 'daily-coding-challenge'
  const url = new URL('/' + route, origin)
  if (!['http:', 'https:'].includes(url.protocol)) throw Error('Invalid calendar link')
  return [
    'BEGIN:VCALENDAR',
    'VERSION:2.0',
    'PRODID:-//InterviewPlanner.top//Practice//EN',
    'BEGIN:VEVENT',
    'UID:' + route + '-' + local + '@interviewplanner.top',
    'DTSTAMP:' + now.toISOString().replace(/[-:]/g, '').split('.')[0] + 'Z',
    'DTSTART:' + local,
    'DURATION:PT15M',
    'RRULE:FREQ=DAILY;COUNT=' + days,
    'SUMMARY:' + name,
    'URL:' + url.href,
    'DESCRIPTION:' + url.href,
    'BEGIN:VALARM',
    'TRIGGER:PT0M',
    'ACTION:DISPLAY',
    'DESCRIPTION:' + name,
    'END:VALARM',
    'END:VEVENT',
    'END:VCALENDAR',
    '',
  ]
    .map((line) => line.replace(/(.{72})(?=.)/g, '$1\r\n '))
    .join('\r\n')
}
