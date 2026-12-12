// Produce static files at build time so no PDF engine ships in student browsers.
import { PDFDocument, StandardFonts, rgb } from 'pdf-lib'
import { mkdir, writeFile } from 'node:fs/promises'
import { exercises } from './src/learn/dataset.js'
import { tables } from './src/learn/sqlData.js'
import { workbooks, resumes } from './src/student/downloads.js'
import { questions } from './src/prep/catalog.js'

const ink = rgb(0.1, 0.17, 0.16),
  green = rgb(0.04, 0.34, 0.26),
  muted = rgb(0.26, 0.33, 0.32),
  accent = rgb(0.61, 0.26, 0.1),
  line = rgb(0.8, 0.85, 0.82)
const clean = (text) =>
  String(text)
    .replaceAll('😀', '\\u{1F600}')
    .replaceAll('→', '->')
    .replaceAll('≥', '>=')
    .replaceAll('≤', '<=')
    .replaceAll('−', '-')
    .replaceAll('’', "'")
    .replace(/[“”]/g, '"')
const dir = 'dist/resources'
await mkdir(dir, { recursive: true })
async function book(id, title, entries, resume = false) {
  const doc = await PDFDocument.create()
  doc.setTitle(title)
  doc.setAuthor('InterviewPlanner.top')
  const [sans, bold, serif, mono] = await Promise.all(
    [
      StandardFonts.Helvetica,
      StandardFonts.HelveticaBold,
      StandardFonts.TimesRomanBold,
      StandardFonts.Courier,
    ].map((f) => doc.embedFont(f)),
  )
  let page, y
  const draw = (txt, x, y, font, size, color) =>
    page.drawText(clean(txt), { x, y, font, size, color })
  function newPage() {
    page = doc.addPage([595, 842])
    y = 790
    if (resume) return
    page.drawRectangle({ x: 0, y: 754, width: 595, height: 88, color: green })
    draw(
      'INTERVIEWPLANNER.TOP     /     REVISION SERIES',
      40,
      812,
      bold,
      9.5,
      rgb(0.97, 0.84, 0.61),
    )
    draw(title, 40, 775, serif, 25, rgb(1, 1, 1))
    y = 729
  }
  function wrap(text, font, size) {
    const lines = []
    for (const para of clean(text).split('\n')) {
      let current = ''
      for (let word of para.split(' ')) {
        if (font.widthOfTextAtSize((current ? current + ' ' : '') + word, size) > 510 && current) {
          lines.push(current)
          current = ''
        }
        while (font.widthOfTextAtSize(word, size) > 510) {
          let n = 1
          while (font.widthOfTextAtSize(word.slice(0, n + 1), size) <= 510) n++
          lines.push(word.slice(0, n))
          word = word.slice(n)
        }
        current += (current ? ' ' : '') + word
      }
      lines.push(current)
    }
    return lines
  }
  newPage()
  for (const sections of entries) {
    const rows = sections
      .filter((x) => x[0])
      .map(([text, type, size, color]) => {
        const f = { sans, bold, serif, mono }[type]
        return { lines: wrap(text, f, size), font: f, size, color }
      })
    const height = rows.reduce((n, r) => n + r.lines.length * r.size * 1.32 + 5, 0) + 15
    if (height > 670) throw Error('Exercise too large for workbook ' + title)
    if (y - height < 44) newPage()
    for (const { lines, font, size, color } of rows) {
      for (const part of lines) {
        draw(part, 40, y, font, size, color)
        y -= size * 1.32
      }
      y -= 5
    }
    if (!resume)
      page.drawLine({
        start: { x: 40, y: y + 3 },
        end: { x: 555, y: y + 3 },
        color: line,
        thickness: 0.65,
      })
    y -= 15
  }
  if (resume && doc.getPageCount() !== 1) throw Error('Sample resume should fit one page')
  if (!resume)
    doc.getPages().forEach((p, i) => {
      page = p
      draw(
        'InterviewPlanner.top   /   Try the prompt before reading the answer.',
        40,
        26,
        sans,
        9,
        muted,
      )
      draw(i + 1 + ' / ' + doc.getPageCount(), 508, 26, bold, 9, green)
    })
  await writeFile(dir + '/' + id + '.pdf', await doc.save())
}
for (const [id, title] of workbooks) {
  const sql = id === 'sql'
  const entries = sql
    ? Object.entries(tables).map(([name, { columns, rows }]) => [
        ['DATASET    /    ' + name, 'bold', 11, green],
        [columns.join(' | '), 'bold', 10, ink],
        [rows.map((r) => r.map((v) => v ?? 'NULL').join(' | ')).join('\n'), 'mono', 9, muted],
      ])
    : []
  const items = sql
    ? exercises.map(([prompt, example, stretch, topic]) => ({ prompt, example, stretch, topic }))
    : questions.filter((q) => q.skill === id)
  items.forEach((q, i) =>
    entries.push([
      [String(i + 1).padStart(2, '0') + '    /    ' + q.topic, 'bold', 10, green],
      [q.prompt, 'bold', 11.5, ink],
      [q.example, sql ? 'mono' : 'sans', sql ? 10 : 11, muted],
      [q.exampleHi && 'Hinglish · ' + q.exampleHi, 'sans', 10.5, green],
      [q.stretch && (sql ? 'Reasoning · ' : 'Follow-up · ') + q.stretch, 'sans', 10.5, accent],
    ]),
  )
  await book(id, title, entries)
}
for (const [id, title, data] of resumes) {
  const entries = Object.entries(data).map(([field, text], i) =>
    i === 0
      ? [[text, 'serif', 27, green]]
      : i === 1
        ? [[text, 'sans', 11, ink]]
        : [
            [field.toUpperCase(), 'bold', 10, green],
            [text, 'sans', 11, ink],
          ],
  )
  await book(id + '-resume', title + ' sample resume', entries, true)
}
