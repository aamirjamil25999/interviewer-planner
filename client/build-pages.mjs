import { batchSize, questionRanges } from './src/prep/questionRanges.mjs'
import { answerSources } from './src/prep/answerSources.mjs'
import { createElement } from 'react'
import { renderToStaticMarkup } from 'react-dom/server'
import Workshop from './src/workshops/Workshop.mjs'
import { examples as workedCases, toolExamples } from './src/workshops/catalog.mjs'
import { prompts } from './src/learn/prompts.mjs'
import { cases } from './src/learn/cases.mjs'
import { casePage } from './build-cases.mjs'
const caseIndex = new Map(cases.map(item => [item.path,item]))
import { rehearsalExamples } from './src/student/rehearsal.js'
import { excelCases, excelSources, resultLabel } from './src/student/excelCases.js'
import { weeks, phaseFor } from './src/student/course.js'
import { referenceFor } from './src/learn/references.js'
import { exercises, sqlExamples } from './src/learn/dataset.js'
import { workbooks, resumes } from './src/student/downloads.js'
import { examples } from './src/learn/examples.js'
import { handbook } from './src/learn/handbook.js'
import { homeGuide } from './src/learn/homeGuide.js'
import { planOptions, mockLabel, deadlineHint } from './src/prep/planOptions.js'
import { createHash } from 'node:crypto'
import { entryView } from './entry-view.mjs'
import { brand, startingPoints } from './src/search.js'
import { companyGuides, topicGuides, topicResources } from './src/learn/paths.js'
import { drills } from './src/learn/drills.js'
import { readFile, writeFile, mkdir } from 'node:fs/promises'
import { dirname } from 'node:path'
import { pages, questions, topics, companies, findQuestion, practice } from './src/prep/catalog.js'

import { publishing, indexable } from './publishing.js'
import { practiceGuides, traces } from './src/learn/interviewPaths.mjs'
import { verifiedSources, placementIntro } from './src/student/placements.mjs'
import { guidePages, guides, information } from './src/learn/guides.js'
import { workshops, starFields, letterFields, tasks } from './src/learn/workshops.js'
import { tools, formulas } from './src/learn/tools.js'
import { books, href, languageNames, sections, total } from './src/bookshelf/books.mjs'
import { questions as interviewDrills } from './src/bookshelf/interview.mjs'
import { chapters, index } from './src/bookshelf/academy/catalog.mjs'
import { chapterUrl, exerciseUrl, keyOf, paths, titleOf } from './src/bookshelf/academy/tracks.mjs'
import { answerKey } from './src/bookshelf/academy/review.mjs'
import { seed } from './src/bookshelf/sql.mjs'
import { roadmapHtml, searchEnhancements } from './src/roadmaps/pages.mjs'
import { launchPages } from './src/launch/content.mjs'
import { launchSlugs } from './src/launch/routes.mjs'
for (const slug of launchSlugs) {
  const entry = launchPages[slug]
  if (!entry?.intro || !entry.title || pages['/'+slug]) throw Error('Invalid studio entry '+slug)
  pages['/'+slug]=[entry.title,entry.intro]
}
const { base, preview, client, adsTxt, google } = publishing(process.env)
Object.assign(pages, guidePages)
for (const [key, entry] of Object.entries(tools)) pages['/' + key] = entry
pages['/learn'] = [
  'Free coding courses and interview practice',
  `Explore ${chapters.length} lessons across ${Object.keys(paths).length} tracks. Study worked examples, try practice questions and explain your approach in English or Hinglish.`,
]
for (const [path, entry] of Object.entries(searchEnhancements)) {
  if(!pages[path]) throw Error('Unknown search page '+path)
  pages[path]=[entry.title,entry.description]
}
for (const item of cases) {
  if (pages[item.path] || !pages[item.tool]) throw Error('Invalid case '+item.path)
  pages[item.path]=[item.title,item.description]
}
const lessons = new Map()
for (const chapter of chapters) {
  const path = chapterUrl(chapter)
  if (!/^\/learn\/[a-z0-9-]+\/[a-z0-9-]+$/.test(path) || Object.hasOwn(pages, path))
    throw new Error('Invalid or duplicate chapter URL ' + path)
  lessons.set(path, chapter)
  pages[path] = [titleOf(chapter.track) + ' · ' + chapter.title, chapter.concept]
}
if (adsTxt) await writeFile('dist/ads.txt', adsTxt)
const template = await readFile('dist/index.html', 'utf8')
const manifest = JSON.parse(await readFile('dist/.vite/manifest.json', 'utf8'))
const esc = (s) =>
  String(s)
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
const link = (path) => '<li><a href="' + path + '">' + esc(pages[path][0]) + '</a></li>'
function workedAnswer(q) {
  return (
    (q.example ? '<p>' + esc(q.example) + '</p>' : '') +
    (q.exampleHi ? '<p><b>Hinglish</b> · ' + esc(q.exampleHi) + '</p>' : '')
  )
}
function answerFootnote(q) {
  const source = answerSources.get(q.id)
  return (q.stretch ? '<p>' + esc(q.stretch) + '</p>' : '') + (source ? sourceLinks([source]) : '')
}
function answerNotes(q, index) {
  return (
    '<li id="question-' + (index + 1) + '"><a href="' +
    practice(q.id) +
    '">' +
    esc(q.topic) +
    '</a><p>' +
    esc(q.prompt) +
    '</p><details><summary>Answer notes for ' +
    esc(q.topic) +
    '</summary>' +
    workedAnswer(q) +
    '<ul>' +
    q.concepts.map((c) => '<li>' + esc(c.fix) + '</li>').join('') +
    '</ul>' +
    answerFootnote(q) +
    '</details></li>'
  )
}
function structuredData(path, title) {
  if (!base || !indexable(path)) return ''
  const home = {
    '@type': 'WebSite',
    name: brand,
    alternateName: 'InterviewPlanner',
    url: base + '/',
  }
  const trail = [['/', brand]]
  if (lessons.has(path)) trail.push(['/learn', 'Coding bookshelf'])
  if (caseIndex.has(path) || guides[path.slice(1)]) trail.push(['/study-guides', 'Study guides'])
  if (path.startsWith('/interview-questions/'))
    trail.push(['/interview-questions', 'Interview questions'])
  trail.push([path, title])
  const crumbs = {
    '@type': 'BreadcrumbList',
    itemListElement: trail.map(([href, name], i) => ({
      '@type': 'ListItem',
      position: i + 1,
      name,
      item: base + href,
    })),
  }
  const guide = practiceGuides[path.slice(1)]
  const article = guide && {
    '@context': 'https://schema.org',
    '@type': 'Article',
    headline: guide[0],
    description: guide[1],
    mainEntityOfPage: base + path,
    author: { '@type': 'Organization', name: brand, url: base + '/about' },
    datePublished: '2026-12-16',
    dateModified: '2026-12-16',
  }
  const data = { '@context': 'https://schema.org', ...(path === '/' ? home : crumbs) }
  return (
    '<script type="application/ld+json">' +
    JSON.stringify(data).replaceAll('<', '\\u003c') +
    '</script>' +
    (article ? '<script type="application/ld+json">' + JSON.stringify(article).replaceAll('<', '\\u003c') + '</script>' : '')
  )
}
function sourceLinks(links) {
  return (
    '<ul>' +
    links
      .map(
        ([text, url]) =>
          '<li><a rel="noreferrer" href="' + esc(url) + '">' + esc(text) + '</a></li>',
      )
      .join('') +
    '</ul>'
  )
}
function toolGuide(path) {
  const slug = path.slice(1)
  const sections = path === '/' ? homeGuide : Object.hasOwn(handbook, slug) ? handbook[slug] : null
  if (!sections) return ''
  return '<section>' + sections.map(([heading, text]) =>
    '<h2>' + esc(heading) + '</h2><p>' + esc(text) + '</p>').join('') + '</section>'
}
function lessonDirectory() {
  return Object.keys(paths).map((track) => {
    const list = index.filter((item) => item.track === track)
    return `<section><h3>${esc(titleOf(track))}</h3><ol>${list.map((item) =>
      `<li><a href="${chapterUrl(item)}">${esc(item.title)}</a></li>`,
    ).join('')}</ol></section>`
  }).join('')
}

function lessonPage(chapter) {
  const { track, hi, example, output, pitfall, interview, model } = chapter
  const siblings = index.filter((item) => item.track === track)
  const n = siblings.findIndex((item) => item.slug === chapter.slug)
  const adjacent = [siblings[n - 1], siblings[n + 1]].filter(Boolean)
  const study = exerciseUrl(keyOf(chapter))
  const snippet = (text) => `<pre style="white-space:pre-wrap"><code>${esc(text)}</code></pre>`
  return `<article>
    <h2>Hinglish</h2><p lang="hi-Latn">${esc(hi)}</p>
    <h2>Worked example</h2>
    ${track === 'sql' ? '<details><summary>Sample tables and data</summary>' + snippet(seed.trim()) + '</details>' : ''}
    ${snippet(example)}<h3>Expected result</h3>${snippet(output)}
    <h2>Common mistake</h2><p>${esc(pitfall)}</p>
    <h2>Interview practice</h2><p>${esc(interview)}</p>
    <details><summary>Compare your answer</summary><p>${esc(model)}</p></details>
    <p><a href="${study}/1">Start ${chapter.questions.length} practice questions</a> · <a href="${study}/talk">Mini interview</a></p>
    <h2>Practice questions and answers</h2>
    <p>Try each question before reading its answer. The interactive version checks your response and records your progress.</p>
    <ol>${answerKey(chapter).map((q) => `<li><p>${esc(q.prompt)}</p>${q.snippet ? snippet(q.snippet) : ''}
      ${q.block ? '<p><b>Answer</b></p>' + snippet(q.answer) : `<p><b>Answer</b> ${esc(q.answer)}</p>`}${q.reason ? `<p>${esc(q.reason)}</p>` : ''}</li>`).join('')}</ol>
    <noscript>Enable JavaScript for interactive exercises and progress tracking.</noscript>
    <h2>More in ${esc(titleOf(track))}</h2><ul>${adjacent.map((item) => link(chapterUrl(item))).join('')}</ul>
  </article>`
}

function bookshelf() {
  const shelves = sections.map(([id, heading, description]) => {
    const items = books
      .filter((book) => book.section === id)
      .map((book) => {
        const chapters = book.lessons.map(
          (lesson, index) =>
            `<li><a href="${esc(href(book, index))}">${esc(lesson.title)}</a> · ${lesson.minutes} min</li>`,
        )
        return `<article><h3><a href="${esc(href(book))}">${esc(book.title)}</a></h3>
        <p>${esc(languageNames[book.language])} · ${esc(book.level)}</p>
        <p>${esc(book.description)}</p><ol>${chapters.join('')}</ol>
        <details><summary>Interview question</summary><p>${esc(interviewDrills[book.id].en)}</p></details>
        </article>`
      })
    return `<section><h2>${esc(heading)}</h2><p>${esc(description)}</p>${items.join('')}</section>`
  })
  return `<p>Choose a book or follow a <a href="#/paths">learning path</a>. Run the examples, check your solution and try one of the <a href="#/drills">${Object.keys(interviewDrills).length} interview drills</a>. This browser saves your progress on this device.</p>
    <noscript>Enable JavaScript to run code and save progress. You can still read the course outlines and interview questions here.</noscript>
    <h2>Lessons by subject</h2>${lessonDirectory()}
    <h2>Bookshelf</h2><p>${books.length} free coding courses · ${total} exercises in JavaScript, Python and SQL</p>
    ${shelves.join('')}`
}
function content(path) {
  if (Object.hasOwn(roadmapHtml,path.slice(1))) return roadmapHtml[path.slice(1)]
  if (Object.hasOwn(launchPages,path.slice(1))) {
    const item=launchPages[path.slice(1)]
    return '<h2>How to practise</h2><p>'+esc(item.lesson)+'</p><h2>Example</h2><pre>'+esc(item.example)+'</pre><p>'+esc(item.tip)+'</p>'+
      (path==='/placement-studio'?'<ul>'+launchSlugs.filter(s=>s!=='placement-studio'&&s!=='public-passport').map(s=>link('/'+s)).join('')+'</ul>':'<a href="/placement-studio">Explore placement tools</a>')
  }
  const [, type, id] = path.split('/')
  if (path === '/learn') return bookshelf()
  if (lessons.has(path)) return lessonPage(lessons.get(path))
  if (path === '/six-month-placement-plan')
    return (
      '<h2>Full placement syllabus</h2>' +
      weeks
        .map(
          ([title, url, task, proof, check], i) =>
            '<section><h3>Week ' +
            (i + 1) +
            ' · ' +
            esc(phaseFor(i)) +
            '</h3><a href="' +
            esc(url) +
            '">' +
            esc(title) +
            '</a><p>' +
            esc(task) +
            '</p><p>Deliverable · ' +
            esc(proof) +
            '</p><p>Retest · ' +
            esc(check) +
            '</p></section>',
        )
        .join('')
    )
  if (Object.hasOwn(rehearsalExamples, type)) {
    return (
      '<h2>Fictional practice examples</h2><p>Use your own experience and evidence. Try a short answer, then add a decision and a checkable result.</p>' +
      rehearsalExamples[type]
        .map(
          ([title, brief, short, long]) =>
            '<section><h3>' +
            esc(title) +
            '</h3><p>' +
            esc(brief) +
            '</p><details><summary>30-second example</summary><p>' +
            esc(short) +
            '</p></details><details><summary>60-second example</summary><p>' +
            esc(long) +
            '</p></details></section>',
        )
        .join('') +
      '<ul>' +
      link(
        type === 'self-introduction-practice'
          ? '/self-introduction-for-interview'
          : '/how-to-explain-a-project-in-interview',
      ) +
      link('/six-month-placement-plan') +
      '</ul>'
    )
  }
  if (path === '/excel-interview-practice') {
    const sheets = [...new Set(excelCases.map((item) => item.sheet))]
    return (
      '<h2>Practice worksheets</h2>' +
      sheets
        .map(
          (sheet) =>
            '<section><h3>' +
            esc(sheet.title) +
            '</h3><p>' +
            esc(sheet.note) +
            '</p><div style="overflow:auto"><table><thead><tr>' +
            sheet.columns.map((col) => '<th>' + esc(col) + '</th>').join('') +
            '</tr></thead><tbody>' +
            sheet.rows
              .map(
                (row) =>
                  '<tr>' + row.map((cell) => '<td>' + esc(cell) + '</td>').join('') + '</tr>',
              )
              .join('') +
            '</tbody></table></div></section>',
        )
        .join('') +
      excelCases
        .map(
          (item, i) =>
            '<details><summary>' +
            esc(item.title) +
            '</summary><p>' +
            esc(item.prompt) +
            '</p><code>' +
            esc(item.formula) +
            '</code><p>' +
            esc(resultLabel(item)) +
            ' · ' +
            esc(item.explanation) +
            '</p><p>' +
            esc(item.followUp) +
            '</p><a href="/excel-interview-practice?case=' +
            (i + 1) +
            '">Open case ' +
            (i + 1) +
            '</a></details>',
        )
        .join('') +
      '<h2>Formula references</h2>' +
      sourceLinks(excelSources) +
      '<a href="/bcom-excel-interview-questions">Read the Excel interview case</a>'
    )
  }
  if (path === '/interview-preparation-pdf')
    return (
      workbooks
        .map(
          ([key, name, info, url]) =>
            '<section><h2>' +
            esc(name) +
            '</h2><p>' +
            esc(info) +
            '</p><a download href="/resources/' +
            key +
            '.pdf">Download PDF</a> · <a href="' +
            url +
            '">Practise online</a></section>',
        )
        .join('') +
      '<h2>Resume templates for freshers</h2><p>Replace the fictional details with your own projects and contact information.</p>' +
      resumes
        .map(
          ([key, name]) =>
            '<h3>' +
            esc(name) +
            '</h3><a href="/resources/' +
            key +
            '-resume.pdf">Download sample resume (PDF)</a> · <a href="/resume-builder?template=' +
            key +
            '">Edit sample resume</a>',
        )
        .join('') +
      '<p><a href="/interview-planner">Plan your revision</a></p>'
    )
  if (!id && Object.hasOwn(examples, type)) {
    const [heading, body, ...related] = examples[type]
    return (
      (type === 'sql-lab'
        ? '<h2>Worked SQL examples</h2>' +
          sqlExamples
            .map((i) => {
              const [task, answer, note, group] = exercises[i]
              return (
                '<details><summary>#' +
                (i + 1) +
                ' · ' +
                esc(group) +
                '</summary><p>' +
                esc(task) +
                '</p><pre>' +
                esc(answer) +
                '</pre><p>' +
                esc(note) +
                '</p><a href="/sql-lab?exercise=' +
                (i + 1) +
                '">Practise this query</a></details>'
              )
            })
            .join('')
        : '') +
      (type === 'interview-planner'
        ? '<section><h2>Plan length</h2><ul>' +
          planOptions
            .map(
              ({ days, mocks, tip }) =>
                '<li><strong>' +
                days +
                ' days · ' +
                esc(mockLabel(mocks)) +
                '</strong><p>' +
                esc(tip) +
                '</p></li>',
            )
            .join('') +
          '</ul><p>' +
          esc(deadlineHint) +
          '</p></section>'
        : '') +
      '<aside class="sheet"><h2>' +
      esc(heading) +
      '</h2><p>' +
      esc(body) +
      '</p><ul>' +
      related.map((key) => link('/' + key)).join('') +
      '</ul></aside>'
    )
  }
  if (guidePages[path]) {
    const topic = Object.keys(topicGuides).find((key) => topicGuides[key].includes(type))
    const info = referenceFor(type)
    const drill = drills[type]
    const exercise = drill
      ? '<section><h2>' +
        esc(drill[0]) +
        '</h2><p>' +
        esc(drill[1]) +
        '</p><p>' +
        esc(drill[2]) +
        '</p><ul>' +
        drill[3].map((option) => '<li>' + esc(option) + '</li>').join('') +
        '</ul><details><summary>Show reasoning</summary>' +
        esc(drill[5]) +
        '</details></section>'
      : ''
    const sections = guides[type]?.[3] || information[type][2]
    return (
      (practiceGuides[type] ? '<p>By <a href="/about">Aamir Jamil</a>, InterviewPlanner.top · AI-assisted example · Published and updated <time datetime="2026-12-16">16 Dec 2026</time></p>' : '') +
      (traces[type] ? '<ol>' + traces[type].map(label => '<li>' + esc(label) + '</li>').join('') + '</ol>' : '') +
      (guides[type] ? '<p>' + esc(info.note) + '</p>' : '') +
      (type === 'tcs-interview-questions'
        ? '<a href="/tcs-nqt-mock-test">Try the timed TCS NQT mini-mock</a>'
        : '') +
      sections.map(([h, p, links]) => {
        const lang = /^[\u0900-\u097f]/.test(h) ? ' lang="hi"' : ''
        return '<h2' + lang + '>' + esc(h) + '</h2><p' + lang + '>' + esc(p) + '</p>' +
          (links ? sourceLinks(links) : '')
      }).join('') +
      (type === 'terms' ? '<p><a href="/contact?topic=feedback">Report a concern</a> · <a href="/privacy">Privacy and cookies</a></p>' : '') +
      (info.links.length
        ? '<section><h2>Check the sources</h2><p>' +
          esc(info.date) +
          '</p>' +
          sourceLinks(info.links) +
          '<a href="/contact">Report a correction</a></section>'
        : '') +
      (info.next ? '<a href="' + esc(info.next[0]) + '">' + esc(info.next[1]) + '</a> ' : '') +
      exercise +
      (guides[type] ? '<a href="' + practice(guides[type][2]) + '">Practise an answer</a> ' : '') +
      (topic
        ? '<a href="/interview-questions/' + topic + '">More questions on this topic</a> '
        : '') +
      (guides[type] ? '<a href="/interview-planner">Open the interview planner</a> ' : '') +
      '<a href="/study-guides">Study guides</a>'
    )
  }
  if (Object.hasOwn(workshops, type)) {
    if (type === 'interview-readiness')
      return (
        '<h2>Eight practice steps</h2><ol>' +
        tasks
          .map(
            ([step, label, url]) =>
              '<li>' + esc(step) + ' <a href="' + url + '">' + esc(label) + '</a></li>',
          )
          .join('') +
        '</ol><p>Each step counts equally. This self-assessment cannot predict selection.</p>'
      )
    const fields = type === 'star-answer-builder' ? starFields : letterFields
    return (
      '<h2>Worked example</h2>' +
      fields
        .map(([title, example]) => '<h3>' + esc(title) + '</h3><p>' + esc(example) + '</p>')
        .join('')
    )
  }
  if (Object.hasOwn(formulas, type))
    return formulas[type].map((x) => '<p>' + esc(x) + '</p>').join('')
  if (path === '/')
    return (
      '<h2>What would you like to practise?</h2><ul>' +
      startingPoints
        .map(
          ([url, label, desc]) =>
            '<li><a href="' + url + '">' + esc(label) + '</a><p>' + esc(desc) + '</p></li>',
        )
        .join('') +
      '</ul><h2>Study resources</h2><ul>' +
      [
        '/interview-readiness',
        '/star-answer-builder',
        '/cover-letter-generator',
        '/student-hub',
        '/six-month-placement-plan',
        '/self-introduction-practice',
        '/project-viva-practice',
        '/excel-interview-practice',
        '/daily-coding-challenge',
        '/weekly-coding-contest',
        '/interview-preparation-pdf',
        '/sql-lab',
        '/study-guides',
        '/interview-questions',
        '/resume-builder',
        '/cgpa-calculator',
        '/salary-calculator',
        '/about',
        '/privacy',
        '/terms',
        '/contact',
      ]
        .map(link)
        .join('') +
      '</ul>'
    )
  if (path === '/study-guides')
    return (
      '<ul>' +
      cases.map(item => link(item.path)).join('') +
      Object.keys(guides)
        .map((id) => link('/' + id))
        .join('') +
      '</ul>'
    )
  if (path === '/hindi-mock-interview') {
    return (
      '<h2>HR questions in Hindi and Hinglish</h2><ol>' +
      questions
        .filter((q) => q.skill === 'hr')
        .map(
          (q) =>
            '<li><p lang="hi">' +
            esc(q.hi) +
            '</p><p>' +
            esc(q.mix) +
            '</p><a href="' +
            practice(q.id) +
            '">Practise this answer</a></li>',
        )
        .join('') +
      '</ol><a href="/interview-questions/hr">HR interview questions and answers</a>'
    )
  }
  if (type === 'practice') {
    const q = findQuestion(id)
    return (
      workedAnswer(q) +
      '<ul>' +
      q.concepts.map((c) => '<li>' + esc(c.fix) + '</li>').join('') +
      '</ul>' +
      answerFootnote(q) +
      '<a href="/interview-questions/' +
      q.skill +
      '">Related questions</a>'
    )
  }
  let links = Object.keys(pages).filter((p) => p !== '/' && !p.slice(1).includes('/'))
  if (type === 'company')
    links = id
      ? companies.find((c) => c.id === id).ids.map(practice)
      : companies.map((c) => '/company/' + c.id)
  if (type === 'company') {
    const reading = id ? [companyGuides[id]].filter(Boolean) : Object.values(companyGuides)
    links.push(...reading.map((key) => '/' + key))
  }
  if (type === 'interview-questions') {
    const related = id ? '<a href="/interview-questions">All topics</a>' : ''
    const reading = topicResources(id)
      .map(([href, label]) => '<li><a href="' + esc(href) + '">' + esc(label) + '</a></li>')
      .join('')
    const nav = topics.map((t) => link('/interview-questions/' + t.id)).join('')
    const items = id ? questions.filter((q) => q.skill === id) : questions.slice(0, batchSize)
    const ranges = questionRanges(items.length)
    const jump = ranges.length
      ? '<nav class="question-ranges" aria-label="Jump to questions"><strong>Questions</strong>' +
        ranges.map(({ href, label }) => '<a href="' + href + '">' + label + '</a>').join('') + '</nav>'
      : ''
    return (
      related + ' ' +
      '<a href="/interview-preparation-pdf">Download revision PDFs</a> ' +
      ' <a href="/interview-planner">Interview planner</a> ' +
      (id === 'sql'
        ? '<a href="/sql-lab">Run SQL challenges</a>'
        : id === 'python'
          ? '<a href="/coding-practice">Try Python</a>'
          : '') +
      '<ul>' +
      nav +
      '</ul>' +
      (reading ? '<nav aria-label="Related guides and lessons"><ul>' + reading + '</ul></nav>' : '') +
      jump + '<ol>' +
      items.map(answerNotes).join('') +
      '</ol>'
    )
  }
  return '<ul>' + links.map(link).join('') + '</ul>'
}
// Keep support and privacy links available before hydration or with scripts disabled.
const readingFooter = '<footer class="reading-footer" aria-label="Student resources">' +
  '<a href="/study-guides">Study guides</a>' +
  (process.env.PLANNER_SITE === 'netlify' ? '<a href="/library">Interview library</a>' : '') +
  '<a href="/about">About</a><a href="/contact">Contact</a>' +
  '<a href="/privacy">Privacy and cookies</a><a href="/terms">Terms</a></footer>'
for (const [path, [title, description]] of Object.entries(pages)) {
  const name = esc(title + ' | ' + brand)
  const nav =
    '<nav aria-label="Main"><a href="/">InterviewPlanner.top</a> · <a href="/placement-studio">Placement studio</a>' +
    (path === '/learn' ? '' : ' · <a href="/learn">Coding bookshelf</a>') +
    '</nav>'
  const meta =
    (preview || !indexable(path) ? '<meta name="robots" content="noindex">' : '') +
    (path === '/' && google
      ? '<meta name="google-site-verification" content="' + google + '">'
      : '') +
    (!preview && indexable(path) && client
      ? '<meta name="google-adsense-account" content="' + client + '"><script async src="https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=' + client + '" crossorigin="anonymous"></script>'
      : '') +
    structuredData(path, title) +
    '<meta property="og:site_name" content="' +
    brand +
    '">' +
    '<title>' +
    name +
    '</title><meta name="description" content="' +
    esc(description) +
    '"><meta property="og:title" content="' +
    name +
    '"><meta property="og:description" content="' +
    esc(description) +
    '">' +
    (base
      ? '<link rel="canonical" href="' +
        base +
        path +
        '"><meta property="og:url" content="' +
        base +
        path +
        '">'
      : '')
  const workshop = workedCases[path]
    ? renderToStaticMarkup(createElement(Workshop, { example: workedCases[path], route: path }))
    : ''
  const extra = Object.hasOwn(prompts, path.slice(1)) && prompts[path.slice(1)]
  const readingChunks = path === '/study-guides' ? ['Learn','Reader'] : extra ? ['MorePractice'] : []
  const preload = readingChunks.map(name => 'src/learn/' + name + '.jsx')
  const lesson = lessons.get(path)
  if (lesson) {
    preload.push('src/bookshelf/academy/Academy.jsx', 'node_modules/.practice/track-' + lesson.track + '.json')
  }
  const earlyLinks = preload.map(key =>
    '<link rel="modulepreload" href="/' + manifest[key].file + '" crossorigin>'
  ).join('')
  const practiceNote = extra
    ? '<aside><h2>Try this example</h2><p>'+esc(extra[1])+'</p><a href="'+extra[0]+'">'+esc(pages[extra[0]][0])+'</a></aside>'
    : ''
  const { links, opening } = entryView(manifest, path)
  const html = caseIndex.has(path) ? casePage(caseIndex.get(path),template,meta,base,esc,pages) : template
    .replace('</head>', () => links + earlyLinks + '</head>')
    .replace('<title>InterviewPlanner.top</title>', () => meta)
    .replace(
      '<div id="root"></div>',
      () =>
        `<div id="root"${extra ? ' data-practice-note' : ''}${toolExamples[path] ? ' data-workshop' : ''}>` + opening + '<main class="wrap">' +
        nav +
        '<h1>' +
        esc(title) +
        '</h1><p>' +
        esc(description) +
        '</p>' +
        (searchEnhancements[path]?.staticHtml || '') + content(path) + toolGuide(path) + workshop + practiceNote +
        (path === '/opportunities' ? '<h2>Explore employer programmes</h2><p>' + esc(placementIntro) +
          '</p>' + sourceLinks(verifiedSources.map(([company, title, url]) => [company + ' ' + title, url])) : '') +
        (indexable(path) ? readingFooter : '') + '</main></div>',
    )
  const file = path === '/' ? 'dist/index.html' : 'dist' + path + '.html'
  await mkdir(dirname(file), { recursive: true })
  await writeFile(file, html)
}
if (base && !preview)
  await writeFile(
    'dist/sitemap.xml',
    '<?xml version="1.0" encoding="UTF-8"?><urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">' +
      Object.keys(pages)
        .filter(indexable)
        .map((p) => '<url><loc>' + base + p + '</loc>' + (caseIndex.has(p) ? '<lastmod>'+caseIndex.get(p).updated+'</lastmod>' : practiceGuides[p.slice(1)] ? '<lastmod>2026-12-16</lastmod>' : '') + '</url>')
        .join('') +
      '</urlset>',
  )
await writeFile(
  'dist/robots.txt',
  'User-agent: *\nDisallow: /admin\nDisallow: /api/\n' +
    (base && !preview ? 'Sitemap: ' + base + '/sitemap.xml\n' : '') +
    (base && !preview && process.env.PLANNER_SITE === 'netlify'
      ? 'Sitemap: ' + base + '/library/sitemap.xml\n'
      : ''),
)
console.log(
  Object.keys(pages).length +
    ' public pages generated.' +
    (base ? '' : ' Set SITE_URL to enable canonical URLs and sitemap.'),
)

await writeFile(
  'dist/admin.html',
  template.replace(
    '<title>InterviewPlanner.top</title>',
    '<meta name="robots" content="noindex"><title>Admin | InterviewPlanner.top</title>',
  ),
)

const offlineGuides = Object.entries(guides)
  .map(
    ([key, [title, desc]]) =>
      '<details><summary>' +
      esc(title) +
      '</summary><p>' +
      esc(desc) +
      '</p>' +
      content('/' + key) +
      '</details>',
  )
  .join('')
const { revisionDocument } = await import('./src/growth/offline.mjs')
const pack = revisionDocument({ chapters, paths, esc, guides: offlineGuides })
await writeFile('dist/offline.html', pack)

const packId = createHash('sha256').update(pack).digest('hex').slice(0, 12)
await writeFile(
  'dist/sw.js',
  (await readFile('dist/sw.js', 'utf8'))
    .replace('interviewer-offline-dev', 'interviewer-offline-' + packId)
    .replace('/* public-lessons */ []', JSON.stringify(chapters.map(chapterUrl))),
)

const interpreters = [
  'JSCPP',
  'fengari-web',
  'fengari',
  'skulpt',
  'coffeescript',
  'sucrase',
  'lodash',
  'printf',
  'ts-interface-checker',
  'lines-and-columns',
  '@jridgewell/gen-mapping',
  '@jridgewell/trace-mapping',
  '@jridgewell/sourcemap-codec',
  '@jridgewell/resolve-uri',
]
const notices = await Promise.all(
  interpreters.map(
    async (id) => id + '\n' + (await readFile('node_modules/' + id + '/LICENSE', 'utf8')),
  ),
)
await writeFile('dist/runner-licenses.txt', notices.join('\n\n'))
