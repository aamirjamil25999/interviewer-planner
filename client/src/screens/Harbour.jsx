import { paths, courseTotal } from '../bookshelf/academy/tracks.mjs'
import { currentDay } from '../growth/shortcut.mjs'
import { useEffect, useRef, useState } from 'react'
import {
  ArrowRight,
  ArrowUpRight,
  Maximize2,
  X,
  ArrowLeft,
  BookOpen,
  Database,
  Braces,
  MessagesSquare,
  Bug,
  Boxes,
  ChevronDown,
  Check,
  CircleAlert,
  CodeXml,
  Compass,
} from 'lucide-react'
import '../appearance/harbour.css'
const languageNames = { js: 'JavaScript', py: 'Python', sql: 'SQL' }

const places = [
  ['JavaScript', 'learn?lang=js', 19.6, Braces, '#ffda78'],
  ['Python', 'learn?lang=py', 52.3, CodeXml, '#b9a5ff'],
  ['SQL', 'learn?lang=sql', 82.4, Database, '#95ceff'],
  ['Projects', 'learn?section=project', 16.8, Boxes, '#84eecc'],
  ['Interview drills', 'drills', 49, MessagesSquare, '#ffb076'],
  ['Debugging', 'learn?section=bug', 81.6, Bug, '#ffaccc'],
]
function Scene({ large = false }) {
  const links = useRef([])
  const [active, hover] = useState(-1)
  function move(e, i) {
    const offset = { ArrowLeft: -1, ArrowRight: 1, ArrowDown: 3, ArrowUp: -3 }[e.key]
    if (!offset) return
    e.preventDefault()
    links.current[(i + offset + 6) % 6].focus()
  }
  return (
    <nav className="hp-scene" aria-label={large ? 'Expanded harbour destinations' : 'Harbour destinations'}>
      <div className="hp-beacon" aria-hidden="true" />
      {places.map(([name, url, x, Icon, color], i) => (
        <a
          key={name}
          href={'/learn#/' + url}
          className="hp-place"
          aria-label={name}
          ref={(el) => {
            links.current[i] = el
          }}
          style={{ '--x': x + '%', '--hue': color, '--y': i < 3 ? '38%' : '79%' }}
          onKeyDown={(e) => move(e, i)}
          onPointerEnter={() => hover(i)}
          onFocus={() => hover(i)}
          onBlur={() => hover(-1)}
          onPointerLeave={() => hover(-1)}
        >
          <span>
            <Icon size={16} />
            <b>
              {name === 'Interview drills' ? (
                <>
                  <em>Interview </em>drills
                </>
              ) : (
                name
              )}
            </b>
          </span>
        </a>
      ))}
      <div className="hp-hint" aria-hidden="true">
        <Compass size={15} />
        {active < 0
          ? 'Choose a building to start'
          : (active === 4 ? 'Open ' : 'Explore ') + places[active][0] + (active < 3 ? ' courses' : '')}
      </div>
    </nav>
  )
}
function Harbour() {
  const modal = useRef(null)
  const frame = useRef(null)
  const close = useRef(null)
  const [zone, setZone] = useState(0)
  function jump(by) {
    const pane = frame.current
    const pos = (zone + by + 3) % 3
    pane.scrollTo({
      left: ((pane.scrollWidth - pane.clientWidth) * pos) / 2,
      behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'instant' : 'smooth',
    })
  }
  return (
    <section className="hp-harbour" aria-label="Practice harbour">
      <Scene />
      <button
        className="hp-zoom"
        aria-label="Enlarge practice map"
        title="Enlarge practice map"
        onClick={() => {
          modal.current.showModal()
          close.current.focus({ preventScroll: true })
          frame.current.scrollLeft = 0
          setZone(0)
        }}
      >
        <Maximize2 size={18} />
      </button>
      <dialog
        className="hp-modal"
        aria-label="Practice harbour"
        ref={modal}
        onClick={(e) => {
          if (e.target === modal.current) modal.current.close()
        }}
      >
        <div className="hp-mapwrap">
          <button
            className="hp-zoom"
            aria-label="Close map"
            ref={close}
            onClick={() => modal.current.close()}
          >
            <X size={22} />
          </button>
          <div
            className="hp-scroll"
            ref={frame}
            onScroll={(e) => {
              const pane = e.currentTarget
              const length = pane.scrollWidth - pane.clientWidth
              if (length > 0) setZone(Math.max(0, Math.min(2, Math.round((2 * pane.scrollLeft) / length))))
            }}
          >
            <Scene large />
          </div>
          <div className="hp-pan">
            <button aria-label="Previous part of map" onClick={() => jump(-1)}>
              <ArrowLeft size={18} />
            </button>
            <span aria-live="polite">
              {['Clock tower', 'Observatory', 'Lighthouse'][zone]} · {zone + 1} / 3
            </span>
            <button aria-label="Next part of map" onClick={() => jump(1)}>
              <ArrowRight size={18} />
            </button>
          </div>
        </div>
      </dialog>
    </section>
  )
}
function Language() {
  const [i, choose] = useState(0)
  const variants = Object.values(languageNames)
  useEffect(() => {
    const media = window.matchMedia('(prefers-reduced-motion: reduce)')
    let id
    function start() {
      clearInterval(id)
      if (!media.matches) id = setInterval(() => choose((prev) => (prev + 1) % variants.length), 3300)
    }
    start()
    media.addEventListener('change', start)
    return () => {
      clearInterval(id)
      media.removeEventListener('change', start)
    }
  }, [])
  return (
    <div className="hp-language">
      <span className="hp-a11y">Coding interview practice in JavaScript, Python and SQL</span>
      <span aria-hidden="true">
        Interview practice in{' '}
        <strong key={i} style={{ '--letters': variants[i].length }}>
          {variants[i]}
        </strong>
      </span>
    </div>
  )
}
const warmups = {
  js: {
    code: 'const seats = [8, 12, 3]\nseats.sort()\nconsole.log(seats[0])',
    answers: ['3', '8', '12'],
    correct: 2,
    why: 'By default, sort() compares strings. “12” comes before “3” and “8”. For numbers, try sort((a, b) => a - b).',
    to: 'js-ticket-bugs',
    index: 1,
  },
  py: {
    code: 'targets = [3, 5, 7, 9]\nprint(targets[1:3])',
    answers: ['[3, 5, 7]', '[5, 7]', '[5, 7, 9]'],
    correct: 1,
    why: 'The slice starts at index 1 and stops just before index 3. Only the items at indices 1 and 2 are included.',
    to: 'py-lists',
    index: 0,
  },
  sql: {
    code: 'WITH scores(n) AS (\n  VALUES (8), (NULL), (8)\n)\nSELECT COUNT(n) FROM scores;',
    answers: ['2', '1', '3'],
    correct: 0,
    why: 'COUNT(n) skips NULL and counts both occurrences of 8. COUNT(*) would count all three rows.',
    to: 'sql-counting-bugs',
    index: 0,
  },
}
function Warmup() {
  const [lang, go] = useState('js'),
    [pick, select] = useState(null)
  const { code, answers, correct, why, to, index } = warmups[lang]
  return (
    <section className="hp-warm" aria-labelledby="warm-title">
      <div className="hp-warm-top">
        <h2 id="warm-title">Predict the output</h2>
        <div className="hp-switch" role="group" aria-label="Warm-up language">
          {Object.entries(languageNames).map(([key, name]) => (
            <button
              key={key}
              aria-pressed={lang === key}
              onClick={() => {
                if (lang !== key) {
                  go(key)
                  select(null)
                }
              }}
            >
              {name}
            </button>
          ))}
        </div>
      </div>
      <div className="hp-question">
        <pre aria-label={languageNames[lang] + ' snippet'}>
          <code>
            {code.split('\n').map((line, i) => (
              <span key={i}>
                <i aria-hidden="true">{i + 1}</i>
                {line}
                {'\n'}
              </span>
            ))}
          </code>
        </pre>
        <div className="hp-options">
          <span>What will this {lang === 'sql' ? 'query return' : 'print'}?</span>
          <div className="hp-choices">
            {answers.map((item, i) => (
              <button key={i} aria-pressed={i === pick} onClick={() => select(i)}>
                {item}
              </button>
            ))}
          </div>
          <div role="status">
            {pick !== null && (
              <p>
                {pick === correct ? <Check size={17} /> : <CircleAlert size={17} />}
                <span>
                  <strong>
                    {pick === correct ? 'Correct. ' : 'The answer is ' + answers[correct] + '. '}
                  </strong>
                  {why}
                </span>
              </p>
            )}
          </div>
          <a href={'/learn#/learn/' + to + '/' + (index + 1) + '/practice'}>
            Try the coding exercise <ArrowUpRight size={16} />
          </a>
        </div>
      </div>
    </section>
  )
}
const faq = [
  [
    'How do I practise for a coding interview?',
    'Pick a course, solve one problem and run its tests. Then open Interview drills, give yourself a minute to explain the approach and compare your answer with the example.',
  ],
  [
    'Can I study in Hinglish?',
    'Yes. Switch between English and Hinglish in the editor or interview drills. Code and SQL stay in their usual syntax.',
  ],
  [
    'Do I need an account or any software?',
    'The bookshelf runs JavaScript, basic Python and SQLite in your browser. No signup or installation is needed. Some Python packages and newer Python features are unavailable.',
  ],
  [
    'Where is my progress saved?',
    'Your notes and code drafts stay in this browser. Sign in and choose Sync in My progress to save completions across devices. Clearing site data removes local work.',
  ],
]
export function HarbourIntro() {
  const [day,setDay] = useState(currentDay)
  const [resume, setResume] = useState(() => readResume())
  function readResume() {
    try {
      const id = localStorage.getItem('ip:resume')
      if (/^[a-z0-9-]+\/[a-z0-9-]+\/(?:[1-9]|10)$/.test(id)) return '/learn#/study/' + id
    } catch {}
    return ''
  }
  useEffect(() => {
    const refresh = () => { setResume(readResume()); setDay(currentDay()) }
    window.addEventListener('pageshow', refresh)
    window.addEventListener('storage', refresh)
    return () => {
      window.removeEventListener('pageshow', refresh)
      window.removeEventListener('storage', refresh)
    }
  }, [])
  const [started] = useState(() => {
    try {
      return Boolean(JSON.parse(localStorage.getItem('interviewplanner.library.v2'))?.last)
    } catch {
      return false
    }
  })
  return (
    <div className="hp">
      <div className="hp-intro">
        <div className="hp-headline">
          Code it. <span>Explain it.</span>
        </div>
        <Language />
        <p>Run your code, check the results and practise answering in English or Hinglish.</p>
        <div className="hp-actions">
          <a className="hp-start" href={day ? '/prep-coach#day-'+day : resume || '/learn#/continue'}>
            {day ? 'Continue day '+day : resume || started ? 'Continue practice' : 'Start practising'}
            <ArrowRight size={18} />
          </a>
          <a href="/learn">
            <BookOpen size={17} />
            Open bookshelf
          </a>
          <a href="/placement-studio" className="hp-studio">
            <Compass size={17} />
            Placement studio
          </a>
        </div>
      </div>
      <Harbour />
      <nav className="prep-jumps" aria-label="Daily practice">
        <a href="/my-prep">My preparation</a>
        <a href="/daily-interview">Daily interview</a>
        <a href="/live-contest">Saturday contest</a>
      </nav>
      <div className="hp-metrics">
        {[
          [Object.keys(paths).length, 'Learning tracks', '/learn#/courses'],
          [courseTotal.toLocaleString('en'), 'Practice questions', '/learn#/courses'],
          [55, 'Coding labs', '/learn#/paths'],
          [23, 'Interview drills', '/learn#/drills'],
        ].map(([count, label, url]) => (
          <a key={label} href={url}>
            <b>{count}</b>
            {label}
          </a>
        ))}
      </div>
    </div>
  )
}
export function HarbourExercises() {
  return (
    <div className="hp">
      <Warmup />
      <section className="hp-faq">
        <h2>Before you start</h2>
        {faq.map(([q, a]) => (
          <details key={q}>
            <summary>
              {q}
              <ChevronDown size={18} />
            </summary>
            <p>{a}</p>
          </details>
        ))}
      </section>
    </div>
  )
}
