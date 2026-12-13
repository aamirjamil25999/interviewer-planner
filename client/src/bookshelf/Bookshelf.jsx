import { useRef, useLayoutEffect, useState, useEffect } from 'react'
import {
  ArrowUpRight,
  BookOpen,
  Bookmark,
  LibraryBig,
  List,
  Search,
  X,
  ChevronLeft,
  ChevronRight,
  Braces,
  Puzzle,
  Database,
  Tags,
  Text,
  Copy,
  CalendarDays,
  ListChecks,
  ChartNoAxesCombined,
  Sandwich,
  Repeat2,
  Combine,
  Package,
  BookA,
  Layers3,
  SearchCheck,
  ArrowLeftRight,
  Bike,
  Vote,
  ClipboardList,
  Tickets,
  Flame,
  Calculator,
  CircleCheck,
  Play,
  SlidersHorizontal,
  ArrowRight,
  ChartNoAxesColumn,
} from 'lucide-react'
import { books, byId, doneCount, href, total, lessonId, tracks, languageNames } from './books.mjs'
import {read} from './academy/progress.mjs'
import {courseTotal} from './academy/tracks.mjs'
import { Ribbon, matchingLessons, LessonResults } from './academy/Ribbon'

// Binding colour, height, width, ink, and the small stamped mark on the spine.
const binding = [
  ['7142db', 239, 53, 0, Braces],
  ['eb479a', 264, 49, 1, Puzzle],
  ['ffbc42', 273, 53, 1, Database],
  ['275fd3', 238, 52, 0, Tags],
  ['4fdfd1', 223, 49, 1, Text],
  ['f47345', 251, 49, 1, Copy],
  ['b2dd5d', 268, 52, 1, CalendarDays],
  ['c62650', 243, 48, 0, ListChecks],
  ['ac80fc', 272, 52, 1, ChartNoAxesCombined],
  ['ffaa59', 256, 52, 1, Sandwich],
  ['34ca91', 270, 49, 1, Repeat2],
  ['edd659', 229, 50, 1, Combine],
  ['4f4ed7', 264, 52, 0, Package],
  ['43dcca', 247, 52, 1, BookA],
  ['953aba', 275, 48, 0, Layers3],
  ['9dde68', 257, 51, 1, SearchCheck],
  ['ce1b76', 265, 52, 0, ArrowLeftRight],
  ['26c399', 251, 52, 1, Bike],
  ['ea689e', 269, 53, 1, Vote],
  ['725bd6', 245, 51, 0, ClipboardList],
  ['ed8148', 258, 52, 1, Tickets],
  ['f6c650', 271, 52, 1, Flame],
  ['1c69ac', 246, 52, 0, Calculator],
]
const shelves = [
  [
    'core',
    'Programming essentials',
    'Practise JavaScript, Python and SQL with short challenges on strings, loops, arrays and queries.',
  ],
  ['project', 'Mini projects', 'Build a fare meter, a vote counter or a coaching report.'],
  ['bug', 'Debugging', 'Fix broken code, then explain what went wrong.'],
]
const positions = new Map()
const amount = (n, unit = 'book') => n + ' ' + unit + (n === 1 ? '' : 's')
const noMotion = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches

function PathCard({ track }) {
  const chapters = track.books.reduce((n, b) => n + b.lessons.length, 0)
  return (
    <a className={'lib-path ' + track.id} href={'#/path/' + track.id}>
      <span className="lib-stack" aria-hidden="true">
        <i />
        <i />
        <i>
          <b>{track.id === 'software' ? 'Code' : 'Data'}</b>
        </i>
      </span>
      <span>
        <strong>{track.title}</strong>
        <small>
          {amount(track.books.length)} · {amount(chapters, 'chapter')}
        </small>
      </span>
      <ArrowUpRight size={18} />
    </a>
  )
}

function ReadingNow({ info, nextChapter }) {
  const [solved] = useState(() => Object.keys(read().solved).length)
  const count = books.reduce((n, b) => n + doneCount(b, info), 0)
  const current = byId[info.last?.split(':')[0]]
  const next = current ? nextChapter(current, info) : -1
  return (
    <aside className="lib-current">
      <a
        href="#/progress"
        className="lib-total"
        aria-label={'My progress, ' + solved + ' questions solved and ' + count + ' of ' + total + ' labs completed'}
      >
        <span className="dial" style={{ '--done': ((count+solved) / (total+courseTotal)) * 100 + '%' }}>
          <ChartNoAxesColumn size={19} />
        </span>
        <span>
          <strong>
            {solved} solved · {amount(count, 'lab')}
          </strong>
          <small>
            My progress <ArrowUpRight size={14} />
          </small>
        </span>
      </a>
      {next >= 0 && (
        <a className="lib-go" href={href(current, next, true)} title={'Continue ' + current.title}>
          <Play size={12} fill="currentColor" />
          <span>Continue {current.title}</span>
        </a>
      )}
    </aside>
  )
}

export function Jacket({ b, Cover }) {
  const ink = binding[b.art][0]
  return (
    <span className="lib-jacket" aria-hidden="true" style={{ '--fabric': '#' + ink, '--paper': b.tint }}>
      <span className="lib-jacket-top">
        {languageNames[b.language]} <i>№ {String(b.art + 1).padStart(2, '0')}</i>
      </span>
      <strong>{b.title}</strong>
      <Cover b={b} />
      <span className="lib-brand">InterviewPlanner</span>
    </span>
  )
}

function Volume({ b, info, front, tilt, Cover }) {
  const [colour, height, width, dark, Mark] = binding[b.art]
  const done = doneCount(b, info)
  const saved = info.pins?.[b.id]
  function fit(e) {
    if (front) return
    const node = e.currentTarget
    const box = node.getBoundingClientRect(),
      frame = node.parentElement.parentElement.getBoundingClientRect()
    const center = box.left + box.width / 2
    const offset = Math.max(frame.left + 99 - center, Math.min(0, frame.right - 99 - center))
    node.style.setProperty('--shift', offset + 'px')
  }
  return (
    <a
      className={'lib-volume' + (tilt ? ' lib-lean' : '') + (front ? ' lib-front' : '')}
      href={href(b)}
      aria-label={b.title}
      aria-description={
        languageNames[b.language] +
        ', ' +
        done +
        ' of ' +
        b.lessons.length +
        ' chapters complete' +
        (saved ? ', saved' : '')
      }
      style={{
        '--h': height + 'px',
        '--w': width + 'px',
        '--ink-on-book': dark ? '#111221' : '#fff',
        '--cloth': '#' + colour,
      }}
      onMouseEnter={fit}
      onFocus={fit}
    >
      {!front && (
        <span className="lib-spine" aria-hidden="true">
          <span className="lib-mark">
            {done === b.lessons.length ? (
              <CircleCheck size={16} />
            ) : saved ? (
              <Bookmark fill="currentColor" size={15} />
            ) : (
              <Mark size={16} />
            )}
          </span>
          <span className="lib-vertical">{b.title}</span>
          <span className="lib-meta">
            {b.language.toUpperCase()}
            <span>
              {b.lessons.map((l, i) => (
                <i key={i} className={info.won[lessonId(b, i)] ? 'finished' : ''} />
              ))}
            </span>
          </span>
        </span>
      )}
      <span className="lib-peek">
        <Jacket b={b} Cover={Cover} />
      </span>
    </a>
  )
}

function Shelf({ block, group, info, Cover }) {
  const [id, title, desc] = block
  const [edges, set] = useState([false, false])
  const pane = useRef(null)
  const key = group.map((b) => b.id).join('|')
  function sync() {
    const node = pane.current
    if (!node) return
    const start = node.scrollLeft > 2
    const end = node.scrollWidth - node.clientWidth - node.scrollLeft > 2
    set((old) => (old[0] === start && old[1] === end ? old : [start, end]))
    if (start) positions.set(key, node.scrollLeft)
    else positions.delete(key)
  }
  useLayoutEffect(() => {
    const node = pane.current
    node.scrollLeft = positions.get(key) || 0
    sync()
    const observer = new ResizeObserver(sync)
    observer.observe(node)
    return () => observer.disconnect()
  }, [key])
  function step(delta) {
    pane.current.scrollBy({
      left: delta * Math.max(168, pane.current.clientWidth - 83),
      behavior: noMotion() ? 'instant' : 'smooth',
    })
  }
  function arrows(e) {
    const links = [...pane.current.querySelectorAll('a')]
    const i = links.indexOf(e.target)
    if (i === -1 || e.altKey || e.ctrlKey || e.metaKey) return
    const index = { Home: 0, End: links.length - 1, ArrowLeft: i - 1, ArrowRight: i + 1 }[e.key]
    if (index == null) return
    e.preventDefault()
    const item = links[index]
    if (!item) return
    item.scrollIntoView({ block: 'nearest', inline: 'center' })
    item.focus({ preventScroll: true })
  }
  return (
    <section className={'lib-block lib-' + id} aria-label={title}>
      <div className="lib-heading">
        <h2>{title}</h2>
        <small>{amount(group.length)}</small>
        {(edges[0] || edges[1]) && (
          <div className="lib-arrows">
            <button
              aria-label={'Previous books in ' + title}
              disabled={!edges[0]}
              onClick={() => step(-1)}
            >
              <ChevronLeft size={17} />
            </button>
            <button aria-label={'Next books in ' + title} disabled={!edges[1]} onClick={() => step(1)}>
              <ChevronRight size={17} />
            </button>
          </div>
        )}
      </div>
      <p>{desc}</p>
      <div className="lib-plank">
        <div className="lib-window" ref={pane} onScroll={sync} onKeyDown={arrows}>
          <div className="lib-row">
            {group.map((b, i) => (
              <Volume
                key={b.id}
                b={b}
                info={info}
                Cover={Cover}
                front={group.length <= 4 && i === 0}
                tilt={group.length > 1 && i === group.length - 1}
              />
            ))}
          </div>
        </div>
      </div>
    </section>
  )
}

function Options({ filters, edit }) {
  const { section, lang } = filters
  const [active, set] = useState(false)
  const trigger = useRef(),
    menu = useRef()
  const num = Number(section !== 'all') + Number(lang !== 'all')
  useEffect(() => {
    if (!active) return
    const close = (e) => {
      if (!menu.current?.contains(e.target)) set(false)
    }
    const esc = (e) => {
      if (e.key === 'Escape') {
        set(false)
        trigger.current.focus()
      }
    }
    document.addEventListener('pointerdown', close)
    document.addEventListener('focusin', close)
    document.addEventListener('keydown', esc)
    return () => {
      document.removeEventListener('pointerdown', close)
      document.removeEventListener('focusin', close)
      document.removeEventListener('keydown', esc)
    }
  }, [active])
  return (
    <div className="lib-filters" ref={menu}>
      <button
        ref={trigger}
        className="lib-mode"
        aria-expanded={active}
        onClick={() => set(!active)}
        aria-label="Filters"
      >
        <SlidersHorizontal size={16} />
        <span>Filters</span>
        {num > 0 && <b>{num}</b>}
      </button>
      {active && (
        <div className="lib-panel" role="group" aria-label="Filter books">
          <label>
            Language
            <select value={lang} onChange={(e) => edit({ lang: e.target.value })}>
              <option value="all">All languages</option>
              {Object.entries(languageNames).map(([key, name]) => (
                <option key={key} value={key}>
                  {name}
                </option>
              ))}
            </select>
          </label>
          <label>
            Topic
            <select value={section} onChange={(e) => edit({ section: e.target.value })}>
              <option value="all">All topics</option>
              {shelves.map(([key, title]) => (
                <option key={key} value={key}>
                  {title}
                </option>
              ))}
            </select>
          </label>
          <div>
            <button onClick={() => edit({ lang: 'all', section: 'all' })}>Reset</button>
            <button
              onClick={() => {
                set(false)
                trigger.current.focus()
              }}
            >
              Done
            </button>
          </div>
        </div>
      )}
    </div>
  )
}

function ChapterMatches({ group, term }) {
  if (term.length < 2) return null
  const matches = group
    .flatMap((b) => b.lessons.map((l, i) => ({ title: l.title, book: b, url: href(b, i) })))
    .filter((m) => m.title.toLowerCase().includes(term))
  if (!matches.length) return null
  return (
    <nav aria-label="Matching chapters" className="lib-hits">
      {matches.map((m) => (
        <a key={m.url} href={m.url}>
          <BookOpen size={15} />
          <span>{m.title}</span>
          <small>{languageNames[m.book.language]}</small>
          <ArrowUpRight size={14} />
        </a>
      ))}
    </nav>
  )
}
export function Library({ info, patch, edit, filters, group, reset, Grid, Cover, nextChapter }) {
  const { q, section, lang, pinned } = filters
  const view = info.shelfView === 'list' ? 'list' : 'shelves'
  const active = q.trim() || lang !== 'all' || section !== 'all' || pinned
  const matches = matchingLessons(filters)
  const visible = shelves
    .map((block) => ({ block, items: group.filter((b) => b.section === block[0]) }))
    .filter((s) => s.items.length > 0)
  return (
    <div className="wrap lib">
      <h1 className="hp-a11y">Course library</h1>
      <div className="lib-paths">
        {tracks.map((track) => (
          <PathCard track={track} key={track.id} />
        ))}
        <ReadingNow info={info} nextChapter={nextChapter} />
      </div>
      <Ribbon />
      <div className="lib-tools">
        <label className="search">
          <Search size={18} />
          <input
            value={q}
            aria-label="Search books and chapters"
            placeholder="Search books and chapters"
            onChange={(e) => edit({ q: e.target.value })}
          />
          {q && (
            <button aria-label="Clear search" onClick={() => edit({ q: '' })}>
              <X size={17} />
            </button>
          )}
        </label>
        <Options {...{ filters, edit }} />
        <button
          className="lib-mode"
          aria-label="Saved books"
          aria-pressed={pinned}
          onClick={() => edit({ pinned: !pinned })}
        >
          <Bookmark size={17} fill={pinned ? 'currentColor' : 'none'} />
          <span>Saved</span>
        </button>
        <div className="lib-layout" role="group" aria-label="Book display">
          {['shelves', 'list'].map((v, i) => (
            <button key={v} aria-pressed={view === v} onClick={() => patch({ shelfView: v })}>
              {i === 0 ? <LibraryBig size={17} /> : <List size={18} />}
              {i === 0 ? 'Shelves' : 'List'}
            </button>
          ))}
        </div>
      </div>
      <div className={active ? 'lib-applied' : 'hp-a11y'}>
        <span role="status">{amount(group.length)}</span>
        {lang !== 'all' && (
          <button onClick={() => edit({ lang: 'all' })}>
            {languageNames[lang]}
            <X size={13} />
          </button>
        )}
        {section !== 'all' && (
          <button onClick={() => edit({ section: 'all' })}>
            {shelves.find((x) => x[0] === section)?.[1]}
            <X size={13} />
          </button>
        )}
        {pinned && (
          <button onClick={() => edit({ pinned: false })}>
            Saved
            <X size={13} />
          </button>
        )}
        {active && (
          <button className="lib-clear" onClick={reset}>
            Clear all
          </button>
        )}
      </div>
      <LessonResults items={matches} />
      <ChapterMatches group={group} term={q.trim().toLowerCase()} />
      {!group.length && matches.length ? null : !group.length ? (
        <div className="empty">
          {pinned ? <Bookmark size={26} /> : <Search size={26} />}
          <h2>
            {pinned && !books.some((b) => info.pins?.[b.id])
              ? 'No saved books yet'
              : 'No matching books'}
          </h2>
          <p>
            {pinned
              ? 'Open a book and choose the bookmark to save it here.'
              : 'Try a chapter title, a language or a topic.'}
          </p>
          <button className="cta" onClick={reset}>
            Show all books
          </button>
        </div>
      ) : view === 'list' ? (
        <Grid {...{ group, info, patch }} view="list" />
      ) : (
        <div className="lib-shelves">
          {visible.map(({ block, items }) => (
            <Shelf key={block[0]} group={items} block={block} info={info} Cover={Cover} />
          ))}
        </div>
      )}
    </div>
  )
}
