import { createRoot } from 'react-dom/client'
import { useState, useRef, useLayoutEffect, useEffect, lazy, Suspense } from 'react'
import { courseSearch, RelatedLessons } from './academy/Ribbon'
import {
  BookOpen,
  ChevronRight,
  ArrowLeft,
  ArrowUpRight,
  ArrowRight,
  Check,
  CircleCheck,
  Search,
  X,
  Menu,
  Command,
  CornerDownLeft,
  Languages,
  CodeXml,
  Bookmark,
  Clock3,
  CircleHelp,
  MessagesSquare,
} from 'lucide-react'
import { questions } from './interview.mjs'
import {
  books,
  byId,
  sections,
  tracks,
  doneCount,
  href,
  resume,
  lessonId,
  total,
  languageNames,
} from './books.mjs'
import { Library, Jacket } from './Bookshelf.jsx'
import ThemePicker from '../ThemePicker'
import './style.css'
import './editor.css'
import './interview-deck.css'
import './library-theme.css'
import './bookshelf.css'
import { InterviewDeck } from './InterviewDeck.jsx'
import { Editor } from './Editor.jsx'
function nextChapter(b, info) {
  const n = info.visited?.[b.id]
  if (Number.isInteger(n) && b.lessons[n] && !info.won[lessonId(b, n)]) return n
  return resume(b, info)
}
const home = '/'
const root = '#/learn'
const firstPage = location.pathname.replace(/\/+$/, '').startsWith('/learn/')
  ? '#/study/' + location.pathname.slice(7).replace(/\/+$/, '') : root
const Academy = lazy(() => import('./academy/Academy'))
const pageIsStudy = (path) => /^#\/(courses|study|studio|mission|playground|certificate|challenge|review)(?:\/|$)/.test(path)
const storageKey = 'interviewplanner.library.v2'
const label = (b) => languageNames[b.language]
const category = (b) => sections.find((x) => x[0] === b.section)[1]
function rich(text) {
  return text
    .split(String.fromCharCode(96))
    .map((part, i) => (i % 2 ? <code key={i}>{part}</code> : part))
}
function init() {
  const base = {
    locale: 'hi',
    draft: {},
    won: {},
    shelfView: 'shelves',
    last: '',
    pins: {},
    answers: {},
  }
  try {
    const data = JSON.parse(localStorage.getItem(storageKey))
    if (data && data.draft && data.won && ['en', 'hi'].includes(data.locale)) return { ...base, ...data }
  } catch {}
  return base
}
function usePath() {
  const [path, setPath] = useState(location.hash || firstPage)
  useEffect(() => {
    const update = () => setPath(location.hash || firstPage)
    addEventListener('hashchange', update)
    return () => removeEventListener('hashchange', update)
  }, [])
  function replacePath(next) {
    // Keep the URL and React in sync before the initial hash event listener is mounted.
    history.replaceState(history.state, '', next)
    setPath(next)
  }
  return [path, replacePath]
}
function Progress({ info }) {
  const entries = books.filter(
    (b) =>
      doneCount(b, info) > 0 ||
      b.lessons.some((l, i) => info.draft[lessonId(b, i)] != null) ||
      b.id === info.last?.split(':')[0] ||
      Number.isInteger(info.visited?.[b.id]),
  )
  const lastId = info.last?.split(':')[0]
  entries.sort((a, b) => Number(b.id === lastId) - Number(a.id === lastId))
  const finished = books.reduce((n, b) => n + doneCount(b, info), 0)
  return (
    <div className="wrap sub">
      <Back />
      <h2>Original bookshelf</h2>
      <p className="desc">
        {finished} of {total} chapters complete on this device.
      </p>
      <progress value={finished} max={total} />
      {entries.length ? (
        <div className="resumeList">
          {entries.map((b) => (
            <a className="resumeItem" key={b.id} href={href(b, Math.max(0, nextChapter(b, info)), true)}>
              <Cover b={b} />
              <span>
                <strong>{b.title}</strong>
                <small>
                  {doneCount(b, info)} / {b.lessons.length} complete
                </small>
              </span>
              {resume(b, info) === -1 ? 'Review' : 'Continue'}
              <ArrowUpRight size={16} />
            </a>
          ))}
        </div>
      ) : (
        <div className="empty">
          <BookOpen size={24} />
          <h2>Start your first bookshelf lab</h2>
          <p>Your drafts and checked answers will appear here.</p>
          <a href={root} className="cta">
            Browse courses <ArrowRight size={16} />
          </a>
        </div>
      )}
    </div>
  )
}
function match(b, q) {
  return [
    b.title,
    b.company,
    b.language,
    label(b),
    b.description,
    b.level,
    category(b),
    ...b.lessons.map((l) => l.title),
  ].some((s) => s.toLowerCase().includes(q))
}
function Finder({ dismiss }) {
  const [q, query] = useState(''),
    [selected, select] = useState(0)
  const popup = useRef()
  const term = q.trim().toLowerCase()
  const results = [
    ['Home', 'Page', home],
    ['Full mock interview', 'Page', '/#practice'],
    ['Student hub', 'Page', '/student-hub'],
    ['Bookshelf · Courses', 'Page', root],
    ['All courses', 'Page', '#/courses'],
    ['Placement studio', 'Page', '/placement-studio'],
    ['Placement passport', 'Page', '/placement-passport'],
    ['Code battle', 'Page', '/code-battle'],
    ['Daily mission', 'Page', '#/mission'],
    ['Code visualizer', 'Page', '#/studio'],
    ['SQL playground', 'Page', '#/playground'],
    ['Interview drills', 'Page', '#/drills'],
    ['Learning paths', 'Page', '#/paths'],
    ['My progress', 'Page', '#/progress'],
    ['How it works', 'Page', '#/guide'],
    ...tracks.map((t) => [t.title, 'Path', '#/path/' + t.id]),
    ...courseSearch,
    ...books.flatMap((b) => [
      [b.title, label(b), href(b)],
      ...b.lessons.map((l, i) => [l.title, b.title, href(b, i)]),
    ]),
  ]
    .filter(([s, t, , extra='']) => (t+' '+s+' '+extra).toLowerCase().includes(term) || (t+' '+extra).toLowerCase().includes(term))
    .slice(0, 40)
  useEffect(() => {
    const el = popup.current
    el.showModal()
    return () => el.close()
  }, [])
  function keys(e) {
    if (!results.length) return
    if (e.key === 'Enter') {
      location.assign(results[selected][2])
      dismiss()
    }
    if (['ArrowUp', 'ArrowDown'].includes(e.key)) {
      e.preventDefault()
      const n = (selected + (e.key === 'ArrowDown' ? 1 : -1) + results.length) % results.length
      select(n)
      popup.current.querySelectorAll('a')[n]?.scrollIntoView({ block: 'nearest' })
    }
  }
  return (
    <dialog
      ref={popup}
      className="finder"
      aria-label="Search courses"
      onCancel={dismiss}
      onClick={(e) => {
        if (e.target === popup.current) dismiss()
      }}
    >
      <div>
        <label>
          <Search size={19} />
          <input
            autoFocus
            aria-label="Find a course or chapter"
            placeholder="Search courses, chapters and pages"
            value={q}
            onKeyDown={keys}
            onChange={(e) => {
              select(0)
              query(e.target.value)
            }}
          />
          <button aria-label="Close search" onClick={dismiss}>
            <X size={19} />
          </button>
        </label>
        <div className="findItems">
          {results.length ? (
            results.map(([title, sub, link], i) => (
              <a key={link} className={selected === i ? 'selected' : ''} href={link} onClick={dismiss}>
                <BookOpen size={16} />
                <span>
                  {title}
                  <small>{sub}</small>
                </span>
                <CornerDownLeft size={14} />
              </a>
            ))
          ) : (
            <p>No matches. Try a language or a chapter title.</p>
          )}
        </div>
      </div>
    </dialog>
  )
}
function Brand() {
  return (
    <a
      className="brand"
      href={home}

      aria-label="InterviewPlanner home"
    >
      <span>
        <CodeXml size={24} />
      </span>
      InterviewPlanner
    </a>
  )
}
function Cover({ b }) {
  const p = b.art % 12
  return (
    <span
      className="cover"
      aria-hidden="true"
      style={{
        '--art': b.art > 11 ? 'var(--sheet2)' : 'var(--sheet1)',
        '--column': p % 4,
        '--row': Math.floor(p / 4),
      }}
    />
  )
}
function Back({ to = root, children = 'Bookshelf' }) {
  return (
    <a href={to} className="back">
      <ArrowLeft size={16} />
      {children}
    </a>
  )
}
function Header({ path, openSearch, openShelf }) {
  const [mobile, toggle] = useState(false)
  const close = () => toggle(false)
  const routes = [
    [root, 'Bookshelf'],
    ['#/courses', 'Courses'],
    ['#/paths', 'Learning paths'],
    ['#/drills', 'Interview drills'],
    ['#/progress', 'My progress'],
  ]
  useEffect(() => {
    close()
  }, [path])
  useEffect(() => {
    const click = (e) => {
      if (e.key === 'Escape' || !e.target.closest?.('.topbar')) close()
    }
    addEventListener('keydown', click)
    addEventListener('pointerdown', click)
    return () => {
      removeEventListener('keydown', click)
      removeEventListener('pointerdown', click)
    }
  }, [])
  return (
    <header className="siteHeader">
      <div className="topbar wrap">
        <Brand />
        <nav aria-label="Main" className={mobile ? 'isOpen' : ''}>
          {routes.map(([url, title]) => (
            <a
              key={url}
              onClick={(event) => {
                close()
                if (url !== root || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return
                if (path === root) {
                  event.preventDefault()
                  window.scrollTo(0, 0)
                } else openShelf()
              }}
              href={url}
              aria-current={
                path.startsWith(url) || (url === '#/paths' && path.startsWith('#/path/')) || (url === '#/courses' && pageIsStudy(path))
                  ? 'page'
                  : undefined
              }
            >
              {title}
            </a>
          ))}
          <a href="/#practice" className="mobileGuide" onClick={close}>
            Full mock interview
          </a>
          <a href="#/guide" className="mobileGuide" onClick={close}>
            How it works
          </a>
        </nav>
        <div className="utilities">
          <button
            aria-label="Quick search"
            title="Quick search"
            onClick={() => {
              close()
              openSearch()
            }}
          >
            <Search size={18} />
            <kbd>
              <Command size={11} />K
            </kbd>
          </button>
          <a className="help" href="#/guide" aria-label="How it works" title="How it works">
            <CircleHelp size={20} />
          </a>
          <ThemePicker />
          <button
            className="burger"
            aria-label="Menu"
            aria-expanded={mobile}
            onClick={() => toggle(!mobile)}
          >
            {mobile ? <X size={23} /> : <Menu size={23} />}
          </button>
        </div>
      </div>
    </header>
  )
}
const minutes = (b) => b.lessons.reduce((n, l) => n + l.minutes, 0)
function Pin({ b, info, patch }) {
  const isPinned = !!info.pins?.[b.id]
  return (
    <button
      className="pin"
      title={isPinned ? 'Remove from saved' : 'Save for later'}
      aria-label={(isPinned ? 'Unsave ' : 'Save ') + b.title}
      aria-pressed={isPinned}
      onClick={() => patch({ pins: { ...info.pins, [b.id]: !isPinned } })}
    >
      <Bookmark size={18} fill={isPinned ? 'currentColor' : 'none'} />
    </button>
  )
}
function Grid({ group, info, patch, view = 'cards' }) {
  return (
    <div className={'deck ' + view}>
      {group.map((b) => {
        const completed = doneCount(b, info)
        return (
          <article key={b.id} className="tile" style={{ '--tint': b.tint }}>
            <a href={href(b)} aria-label={b.title}>
              <div className="poster">
                <div className="art">
                  <Cover b={b} />
                </div>
                <div className="caption">
                  <span>{label(b)}</span>
                  <h2>{b.title}</h2>
                </div>
              </div>
              <div className="tileInfo">
                <p>{b.description}</p>
                <div className="metrics">
                  <span>
                    <BookOpen size={15} />
                    {b.lessons.length} chapters
                  </span>
                  <span>
                    <Clock3 size={15} />
                    {minutes(b)} min
                  </span>
                  {completed > 0 ? (
                    <span className="count">
                      {completed === b.lessons.length ? (
                        <CircleCheck size={17} />
                      ) : (
                        completed + '/' + b.lessons.length + ' done'
                      )}
                    </span>
                  ) : (
                    <span className="level">{b.level}</span>
                  )}
                  <ArrowRight className="go" size={18} />
                </div>
              </div>
            </a>
            {patch && <Pin {...{ b, info, patch }} />}
          </article>
        )
      })}
    </div>
  )
}
function Catalog({ info, patch, filters, edit }) {
  const { q, section, lang, pinned } = filters
  const term = q.trim().toLowerCase()
  const group = books.filter(
    (b) =>
      match(b, term) &&
      (section === 'all' || b.section === section) &&
      (lang === 'all' || lang === b.language) &&
      (!pinned || info.pins?.[b.id]),
  )
  return (
    <Library
      {...{ info, patch, filters, edit, group, Grid, Cover, nextChapter }}
      reset={() => edit(defaultFilters)}
    />
  )
}
function Course({ b, info, patch }) {
  const next = nextChapter(b, info)
  const done = doneCount(b, info)
  const started = Number.isInteger(info.visited?.[b.id]) || done > 0
  const question = questions[b.id][info.locale]
  return (
    <div className="wrap course">
      <Back />
      <section className="overview">
        <Jacket b={b} Cover={Cover} />
        <div>
          <div className="overline">
            {label(b)}&ensp;·&ensp;{b.level}&ensp;·&ensp;{minutes(b)} min
          </div>
          <h1>{b.title}</h1>
          <p>{b.description}</p>
          <div className="actions">
            <a className="cta" href={href(b, Math.max(0, next), true)}>
              {next < 0 ? 'Review course' : started ? 'Continue practice' : 'Start practice'}
              <ArrowRight size={17} />
            </a>
            <Pin {...{ b, info, patch }} />
          </div>
        </div>
      </section>
      <div className="courseBody">
        <section className="syllabus">
          <div className="line">
            <h2>Chapters</h2>
            <small>
              {done} of {b.lessons.length} complete
            </small>
          </div>
          {b.lessons.map((l, i) => (
            <a key={i} className="row" href={href(b, i)}>
              <span className="num">
                {info.won[lessonId(b, i)] ? <CircleCheck size={20} /> : String(i + 1).padStart(2, '0')}
              </span>
              <span>
                {l.title}
                <small>{l.minutes} min · 3 tests</small>
              </span>
              <ChevronRight size={18} />
            </a>
          ))}
          <RelatedLessons book={b} />
          <div className="context">
            <h3>{b.company}</h3>
            <p>{b.story}</p>
          </div>
        </section>
        <aside className="interview">
          <div className="line">
            <h2>
              <MessagesSquare size={21} />
              Interview follow-up
            </h2>
            <button onClick={() => patch({ locale: info.locale === 'hi' ? 'en' : 'hi' })}>
              {info.locale === 'hi' ? 'English' : 'Hinglish'}
            </button>
          </div>
          <p>{question}</p>
          <label>
            Your explanation
            <textarea
              aria-label="Your explanation"
              maxLength={2500}
              placeholder={
                info.locale === 'hi'
                  ? 'Apni approach ek example ke saath likho…'
                  : 'Explain your approach with an example…'
              }
              value={info.answers?.[b.id] || ''}
              onChange={(e) => patch({ answers: { ...info.answers, [b.id]: e.target.value } })}
            />
          </label>
          <small>Private notes on this device</small>
        </aside>
      </div>
    </div>
  )
}
function Chapter({ b, idx, info, patch }) {
  const l = b.lessons[idx],
    loc = info.locale
  const start = (
    <a href={href(b, idx, true)} className="cta">
      Open editor <ArrowRight size={17} />
    </a>
  )
  return (
    <div className="wrap course">
      <Back to={href(b)}>{b.title}</Back>
      <div className="chapter">
        <article>
          <span className="overline">
            Chapter {idx + 1} of {b.lessons.length} · {label(b)} · {l.minutes} min
          </span>
          <h1>{l.title}</h1>
          <p>{rich(l.concept[loc])}</p>
          <h2>Your challenge</h2>
          <p>{rich(l.task[loc])}</p>
          <pre>{l.starter}</pre>
          <div className="actions">
            {start}
            <button className="secondary" onClick={() => patch({ locale: loc === 'hi' ? 'en' : 'hi' })}>
              <Languages size={18} />
              {loc === 'hi' ? 'Read in English' : 'Read in Hinglish'}
            </button>
          </div>
        </article>
        <aside>
          <h2>Example</h2>
          {b.language !== 'sql' && (
            <>
              <small>Input</small>
              <samp>{JSON.stringify(l.cases[0].input)}</samp>
            </>
          )}
          <small>Expected output</small>
          <samp>{JSON.stringify(l.cases[0].expected)}</samp>
          <details>
            <summary>Show a hint</summary>
            <p>{rich(l.hint[loc])}</p>
          </details>
          <details>
            <summary>Interview tip</summary>
            <p>{rich(l.why[loc])}</p>
          </details>
        </aside>
      </div>
    </div>
  )
}
function Paths({ info }) {
  return (
    <div className="wrap sub">
      <h1>Learning paths</h1>
      <p className="desc">Choose a sequence of courses to practise at your own pace.</p>
      <div className="trackSet">
        {tracks.map((t) => (
          <a className="track" key={t.id} href={'#/path/' + t.id}>
            <Cover b={t.id === 'software' ? { art: 23 } : byId.sql} />
            <div>
              <h2>{t.title}</h2>
              <p>{t.description}</p>
              <small>
                {t.books.length} courses · {t.books.reduce((s, b) => s + doneCount(b, info), 0)} chapters
                complete
              </small>
            </div>
            <ArrowRight size={22} />
          </a>
        ))}
      </div>
    </div>
  )
}
function Footer() {
  return (
    <footer className="wrap foot">
      <Brand />
      <a href="/">Home</a>
      <a href="/#practice">Full mock</a>
      <a href="/privacy">Privacy</a>
      <a href="#/paths">Learning paths</a>
      <a href="#/guide">How it works</a>
    </footer>
  )
}
function Path({ track, info }) {
  return (
    <div className="wrap sub">
      <Back />
      <h1>{track.title}</h1>
      <p className="desc">{track.description}</p>
      <Grid group={track.books} info={info} />
    </div>
  )
}
function Guide() {
  return (
    <div className="wrap sub guide">
      <Back />
      <h1>How it works</h1>
      {[
        [
          'Open a book',
          'Choose a book from the shelves or switch to the list. Filter by language or topic, then use the bookmark inside a book to save it for later.',
        ],
        [
          'Read a chapter',
          'Select a chapter to see the lesson and example. Start practice opens the editor. Switch between English and Hinglish whenever you like.',
        ],
        [
          'Run a sample',
          'Edit the starter. In JavaScript or Python, return your answer from solve. For SQL, write one SELECT query using the sample tables. Run code checks the example.',
        ],
        [
          'Check your work',
          'Check answer runs three tests. Compare your output with the expected answer, read a hint, and try again. Passing all three saves a completed chapter.',
        ],
        [
          'Continue later',
          'Progress and drafts stay in this browser on this device when local storage is available. The editor runs JavaScript in QuickJS, basic Python in Skulpt, and SQL in SQLite.',
        ],
      ].map(([name, text], i) => (
        <section key={name}>
          <h2>
            {i + 1}. {name}
          </h2>
          <p>{text}</p>
        </section>
      ))}
      <a className="cta" href={root}>
        Find your first course <ArrowRight size={16} />
      </a>
    </div>
  )
}
const defaultFilters = { q: '', section: 'all', lang: 'all', pinned: false }
function App() {
  const [info, setInfo] = useState(init),
    [saved, save] = useState(true),
    [finder, find] = useState(false),
    [filters, setFilters] = useState(defaultFilters)
  const patch = (p) => setInfo((old) => ({ ...old, ...p }))
  const edit = (f) => setFilters((old) => ({ ...old, ...f }))
  const [path, replacePath] = usePath()
  const [page, query] = path.split('?')
  const [, , id, n, view] = page.split('/')
  const b = page.startsWith('#/learn/') && Object.hasOwn(byId, id) ? byId[id] : null
  const idx = Number(n) - 1,
    lesson = b?.lessons[idx],
    practice = !!lesson && view === 'practice'
  const track = tracks.find((t) => t.id === id && page.startsWith('#/path/'))

  const catalog = page === root
  const academy = pageIsStudy(page) || page === '#/progress'
  const previous = useRef(''),
    scroll = useRef(0),
    lastCatalog = useRef('')

  useEffect(() => {
    try {
      localStorage.setItem(storageKey, JSON.stringify(info))
      save(true)
    } catch {
      save(false)
    }
  }, [info])
  useLayoutEffect(() => {
    if (page === '#/continue') {
      const id = info.last?.split(':')[0]
      const last = Object.hasOwn(byId, id) ? byId[id] : null
      const next =
        last && nextChapter(last, info) >= 0
          ? last
          : books.find((book) => resume(book, info) !== -1) || books[0]
      replacePath(href(next, Math.max(0, nextChapter(next, info)), true))
      return
    }
    if (!academy) document.title =
      (lesson?.title ||
        b?.title ||
        track?.title ||
        (page === '#/drills'
          ? 'Interview drills'
          : page === '#/progress'
            ? 'My progress'
            : page === '#/guide'
              ? 'How it works'
              : page === '#/paths'
                ? 'Learning paths'
                : 'Free coding courses and interview practice')) + ' | InterviewPlanner.top'
    find(false)
    if (practice) {
      try { localStorage.removeItem('ip:resume') } catch {}
      patch({ last: lessonId(b, idx), visited: { ...info.visited, [b.id]: idx } })
    }
    const old = previous.current
    if (catalog) {
      const returning = old.startsWith(root + '/') && (path === lastCatalog.current || !query)
      if (!returning) {
        const params = new URLSearchParams(query)
        const lang = params.get('lang'),
          section = params.get('section')
        setFilters({
          ...defaultFilters,
          lang: Object.hasOwn(languageNames, lang) ? lang : 'all',
          section: sections.some(([key]) => key === section) ? section : 'all',
        })
      }
      lastCatalog.current = path
      window.scrollTo(0, returning ? scroll.current : 0)
    } else window.scrollTo(0, 0)
    previous.current = path
  }, [path])
  useEffect(() => {
    history.scrollRestoration = 'manual'
    const keys = (e) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault()
        find((v) => !v)
      }
    }
    const remember = () => {
      if (catalog) scroll.current = window.scrollY
    }
    addEventListener('keydown', keys)
    addEventListener('scroll', remember)
    return () => {
      removeEventListener('keydown', keys)
      removeEventListener('scroll', remember)
    }
  }, [catalog])
  return (
    <main>
      <Header
        path={path}
        openSearch={() => find(true)}
        openShelf={() => {
          // Header navigation starts at the top. Back still restores the last book.
          previous.current = ''
        }}
      />
      {academy ? (
        <Suspense fallback={<div className="wrap sub" role="status">Opening practice…</div>}>
          <Academy path={path} legacy={info} mergeLegacy={patch} />
          {page === '#/progress' && <Progress info={info} />}
        </Suspense>
      ) : page === '#/drills' ? (
        <InterviewDeck {...{ info, patch, saved }} />
      ) : practice ? (
        <Editor key={path} book={b} {...{ idx, info, patch, saved }} />
      ) : lesson ? (
        <Chapter {...{ b, idx, info, patch }} />
      ) : b ? (
        <Course {...{ b, info, patch }} />
      ) : track ? (
        <Path {...{ track, info }} />
      ) : page === '#/paths' ? (
        <Paths info={info} />
      ) : page === '#/guide' ? (
        <Guide />
      ) : (
        <Catalog {...{ info, patch, path, filters, edit }} />
      )}
      {!practice && <Footer />}
      {finder && <Finder dismiss={() => find(false)} />}
    </main>
  )
}
createRoot(document.getElementById('root')).render(<App />)
