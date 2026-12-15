export const verifiedSources = [
  [
    'TCS',
    'Entry level',
    'https://www.tcs.com/careers/india/entry-level',
    'Compare the BPS, MBA and science graduate notices. Check your graduating batch and whether registration is open.',
  ],
  [
    'Infosys',
    'Graduates',
    'https://www.infosys.com/careers/graduates.html',
    'Select a country and confirm the role and location in the listing before tailoring your resume.',
  ],
  [
    'Microsoft',
    'Internships',
    'https://careers.microsoft.com/v2/global/en/universityinternship',
    'Check the programme and country requirements, including the semesters you must have left after an internship.',
  ],
]
export const placementIntro =
  'Select a programme below, confirm the deadline with the employer and save it in your calendar. These are official sources checked on 16 December 2026. An entry here does not mean applications are currently open.'
const validDate = (s) =>
  typeof s === 'string' &&
  /^\d{4}-\d\d-\d\d$/.test(s) &&
  Number.isFinite(Date.parse(s)) &&
  new Date(s).toISOString().startsWith(s)
export function datesFor(jobs) {
  return jobs
    .flatMap((j) => {
      if (!j || ['Offer', 'Closed'].includes(j.status)) return []
      const list = []
      if (j.status === 'Saved' && validDate(j.deadline))
        list.push({ id: j.id, kind: 'Apply by', title: j.title, date: j.deadline })
      if (validDate(j.interview))
        list.push({ id: j.id, kind: 'Interview', title: j.title, date: j.interview })
      return list
    })
    .sort((a, b) => a.date.localeCompare(b.date))
}
export function monthCells(month) {
  if (!validDate(month + '-01')) throw Error('Invalid month')
  const first = new Date(month + '-01T00:00Z')
  const days = new Date(Date.UTC(first.getUTCFullYear(), first.getUTCMonth() + 1, 0)).getUTCDate()
  return [
    ...Array((first.getUTCDay() + 6) % 7).fill(null),
    ...Array.from({ length: days }, (_, i) => month + '-' + String(i + 1).padStart(2, '0')),
  ]
}
export function placementsICS(events, now = new Date()) {
  const dt = now.toISOString().replace(/[-:]/g, '').slice(0, 15) + 'Z'
  const lines = [
    'BEGIN:VCALENDAR',
    'VERSION:2.0',
    'PRODID:-//InterviewPlanner.top//Placement diary//EN',
  ]
  for (const e of events) {
    if (!validDate(e.date) || !/^[\w-]+$/.test(e.id) || !['Apply by', 'Interview'].includes(e.kind))
      continue
    const text = String(e.title)
      .replace(/[\r\n\\;,]/g, ' ')
      .trim()
    lines.push(
      'BEGIN:VEVENT',
      'UID:' + e.kind.replace(' ', '-') + '-' + e.id + '@interviewplanner.top',
      'DTSTAMP:' + dt,
      'DTSTART;VALUE=DATE:' + e.date.replaceAll('-', ''),
      'SUMMARY:' + e.kind + ' - ' + text,
      'BEGIN:VALARM',
      'TRIGGER:-P1D',
      'ACTION:DISPLAY',
      'DESCRIPTION:Placement reminder',
      'END:VALARM',
      'END:VEVENT',
    )
  }
  lines.push('END:VCALENDAR', '')
  return lines
    .map((line) => {
      let piece = '',
        size = 0
      const encoder = new TextEncoder()
      for (const c of line) {
        const n = encoder.encode(c).length
        if (size + n > 75) {
          piece += '\r\n '
          size = 1
        }
        piece += c
        size += n
      }
      return piece
    })
    .join('\r\n')
}
