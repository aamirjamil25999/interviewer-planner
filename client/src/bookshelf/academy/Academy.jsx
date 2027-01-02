import { useState, useEffect, useLayoutEffect, lazy, Suspense } from 'react'
import {
  Award,
  ArrowRight,
  ChevronRight,
  CircleCheck,
  Clock3,
  Bookmark,
  Check,
  Lightbulb,
  Swords,
  Trophy,
  ChartNoAxesCombined,
  Database,
  Download,
  RotateCcw,
  CircleAlert,
  Mic,
  Play,
} from 'lucide-react'
import Workshop from '../../workshops/Workshop.mjs'
import loaders from '../../../node_modules/.practice/track-loaders.mjs'
import chapters from '../../../node_modules/.practice/chapters.json'
import {
  matchesLesson,
  paths,
  kinds,
  keyOf,
  chapterUrl,
  titleOf,
  topicUrl,
  exerciseUrl,
  courseTotal,
} from './tracks.mjs'
import {
  storage,
  read,
  attempt,
  feedback,
  interviewDone,
  complete,
  passed,
  ids,
  mission,
  dateKey,
  streak,
} from './progress.mjs'
import { Coding, Playground, ShareChallenge } from './Lab.jsx'
import Sync from './Sync'
import { answerKey } from './review.mjs'
import { seed } from '../sql.mjs'
import './academy.css'
const Visualizer = lazy(() => import('./Visualizer'))
// Keep the overview, daily queue and certificates independent of the full questions.
const lessonsByTrack = Object.fromEntries(Object.entries(loaders).map(([track, load]) => [
  track,
  lazy(async () => {
    const { default: lessons } = await load()
    return { default: function Chapter({ slug, page, ...props }) {
      const c = lessons[slug]
      if (page === 'challenge') return <Challenge c={c} target={props.target} />
      if (props.num === 'talk') return <Interview {...props} c={c} />
      if (c.questions[props.num - 1]) return <Exercise {...props} c={c} />
      return <Lesson {...props} c={c} />
    } }
  }),
]))
const byKey = Object.fromEntries(chapters.map((c) => [keyOf(c), c]))
const inTrack = (t) => chapters.filter((c) => c.track === t)
const hasTrace = ['linear-search', 'binary-search', 'running-sum', 'bubble-sort', 'linked-list']
const doneTrack = (p, t) => inTrack(t).every((c) => complete(p, keyOf(c)))
const size = (obj) => Object.keys(obj).length
const topic = (id) => byKey[id?.split('/').slice(0, 2).join('/')]
const due = (p) => Object.entries(p.reviews).filter(([id, v]) => topic(id) && v.due <= Date.now()).length
const label = (id) => topic(id)?.title + ' · Q' + id.split('/')[2]
const Next = ({ to, children, alt = false }) => (
  <a className={'ac-btn' + (alt ? ' alt' : '')} href={to}>
    {children}
    <ArrowRight size={16} />
  </a>
)
function Title({ tag, children, info }) {
  return (
    <div className="ac-title">
      <small>{tag}</small>
      <h1>{children}</h1>
      {info && <p>{info}</p>}
    </div>
  )
}
function TrackMark({ id }) {
  return (
    <span className="ac-mark" style={{ '--fabric': paths[id][2] }}>
      {paths[id][1]}
    </span>
  )
}
function Courses({ p }) {
  const [filter, set] = useState('')
  const last = topic(p.last)
  const matches = chapters.filter((c) => matchesLesson(c, filter))
  const count = (kind) =>
    chapters.reduce((sum, c) => sum + c.kinds.filter((k) => k === kind).length, 0)
  return (
    <>
      <div className="ac-heading">
        <Title
          tag="Practice library"
          info="Read a worked example, try ten questions and explain your reasoning in a mini interview."
        >
          Find your next lesson
        </Title>
        <Next to="#/mission">Today's mission</Next>
      </div>
      <div className="ac-tools">
        {last && (
          <Next to={exerciseUrl(p.last)} alt>
            Resume {label(p.last)}
          </Next>
        )}
        <a href="/placement-studio"><Award/>Placement studio</a>
        <a href="#/studio">
          <ChartNoAxesCombined />
          Visualize code
        </a>
        <a href="#/playground">
          <Database />
          SQL playground
        </a>
        <a href="#/review">
          <RotateCcw />
          Revision · {due(p)} due
        </a>
      </div>
      <div className="ac-row">
        <h2>{Object.keys(paths).length} tracks · {chapters.length} lessons</h2>
        <input
          type="search"
          aria-label="Search lessons"
          placeholder="Search a language or topic"
          value={filter}
          onChange={(e) => set(e.target.value)}
        />
      </div>
      {filter.trim() ? (
        <div className="ac-list">
          {matches.map((c) => (
            <a href={chapterUrl(c)} key={keyOf(c)}>
              <TrackMark id={c.track} />
              {titleOf(c.track)} · {c.title}
              <ChevronRight />
            </a>
          ))}
          {!matches.length && <p>No match. Try a language or algorithm.</p>}
        </div>
      ) : (
        <div className="ac-grid">
          {Object.entries(paths).map(([id, [name, , color, n]]) => {
            const num = inTrack(id).reduce((s, c) => s + passed(p, keyOf(c)), 0)
            return (
              <a key={id} className="ac-card ac-path" href={topicUrl(id)} style={{ '--fabric': color }}>
                <TrackMark id={id} />
                <div>
                  <h3>{name}</h3>
                  <small>
                    {n} chapters · {n * 10} questions
                  </small>
                </div>
                <ChevronRight size={18} />
                <progress max={n * 10} value={num} aria-label={name + ' questions completed'} />
                <small>
                  {num} solved ·{' '}
                  {['javascript', 'python', 'sql', 'dsa'].includes(id) ? 'Code & quiz' : 'Guided exercises'}
                </small>
              </a>
            )
          })}
        </div>
      )}
      <div className="ac-footnote">
        {courseTotal.toLocaleString('en')} questions ·{' '}
        {Object.entries(kinds)
          .map(([k, v]) => count(k) + ' ' + v.toLowerCase())
          .join(' · ')}
        . Guided exercises use examples and answer checks. JavaScript, basic Python and SQLite run in your
        browser. DSA also supports TypeScript and selected C/C++ exercises.
      </div>
    </>
  )
}
function Roadmap({ p, track }) {
  const group = inTrack(track)
  const finished = group.filter((c) => complete(p, keyOf(c))).length
  const next = group.find((c) => !complete(p, keyOf(c)))
  return (
    <>
      <div className="ac-heading">
        <Title
          tag={'Learning roadmap · ' + finished + '/' + group.length + ' complete'}
          info="Each chapter includes ten questions and a short interview. Finish every step for a personal completion certificate."
        >
          {titleOf(track)}
        </Title>
        {next ? (
          <Next to={chapterUrl(next)}>Continue learning</Next>
        ) : (
          <Next to={'#/certificate/' + track}>View certificate</Next>
        )}
      </div>
      {['cpp', 'typescript'].includes(track) && (
        <div className="ac-tools">
          <a href="#/courses/dsa">
            <Play />
            Try {track === 'cpp' ? '15 C/C++' : '20 TypeScript'} coding tasks in DSA
          </a>
        </div>
      )}
      {track === 'dsa' && (
        <p>
          Question 10 in each chapter lets you run code in JavaScript, Python or TypeScript. Look for the
          C/C++ label for supported exercises.
        </p>
      )}
      <div className="ac-road">
        {group.map((c, i) => {
          const id = keyOf(c),
            done = complete(p, id)
          return (
            <a key={id} href={chapterUrl(c)} className={done ? 'finished' : ''}>
              <i>{done ? <Check size={19} /> : i + 1}</i>
              <div>
                <h3>{c.title}</h3>
                <p>{c.concept}</p>
                <small>
                  {track === 'dsa' && c.cpp ? 'C/C++ · ' : ''}
                  {passed(p, id)} / 10 solved · {p.interviews[id] ? 'Interview done' : 'Mini interview'}
                </small>
              </div>
              <ChevronRight />
            </a>
          )
        })}
      </div>
    </>
  )
}
function Notes({ p, id, change }) {
  return (
    <details className="ac-notes">
      <summary>
        <Bookmark size={16} />
        My notes {p.notes[id] ? '· Saved here' : ''}
      </summary>
      <label>
        Only on this browser
        <textarea
          rows={4}
          maxLength={3000}
          value={p.notes[id] || ''}
          placeholder="Which step would you forget in an interview?"
          onChange={(e) => change({ ...p, notes: { ...p.notes, [id]: e.target.value } })}
        />
      </label>
    </details>
  )
}
function Lesson({ p, c, legacy, mergeLegacy, change }) {
  const key = keyOf(c),
    lang = legacy.locale,
    solved = passed(p, key),
    next = ids(key).find((id) => !p.solved[id])
  const mode = lang === 'hi'
  return (
    <>
      <div className="ac-heading">
        <Title tag={titleOf(c.track) + ' · ' + solved + ' of 10 solved'}>{c.title}</Title>
        <div className="ac-choice">
          {['en', 'hi'].map((l) => (
            <button key={l} aria-pressed={lang === l} onClick={() => mergeLegacy({ locale: l })}>
              {l === 'hi' ? 'Hinglish' : 'English'}
            </button>
          ))}
        </div>
      </div>
      <div className="ac-pair">
        <div className="ac-reading">
          <p>{c.concept}</p>
          {mode && <p className="ac-hi">{c.hi}</p>}
          {c.workshop && (
            <button type="button" className="ac-link" onClick={() => {
              const exercise = document.getElementById('worked-case')
              exercise?.focus({ preventScroll: true })
              exercise?.scrollIntoView({ block: 'start' })
            }}>Jump to the interview case ↓</button>
          )}
          <h3>Worked example</h3>
          <pre>{c.example}</pre>
          <div className="ac-output">
            <b>Result</b>
            <code>{c.output}</code>
          </div>
          <h3>Common mistake</h3>
          <p>{c.pitfall}</p>
          <details className="ac-answers">
            <summary>Practice questions and answers</summary>
            <p>Try each question before reading its answer.</p>
            <ol>
              {answerKey(c).map((q, i) => (
                <li key={i}>
                  <p>{q.prompt}</p>
                  {q.snippet && <pre>{q.snippet}</pre>}
                  {q.block ? (
                    <>
                      <p><b>Answer</b></p>
                      <pre>{q.answer}</pre>
                    </>
                  ) : (
                    <p><b>Answer</b> {q.answer}</p>
                  )}
                  {q.reason && <p>{q.reason}</p>}
                </li>
              ))}
            </ol>
          </details>
          <Notes {...{ p, change, id: key }} />
          <div className="ac-tools">
            {hasTrace.includes(c.slug) && (
              <a href={'#/studio/' + c.slug}>
                <Play />
                See the steps
              </a>
            )}
            {c.track === 'sql' && (
              <a href="#/playground">
                <Database />
                SQL playground
              </a>
            )}
            <a href={'#/challenge/' + key}>
              <Swords />
              Challenge a friend
            </a>
          </div>
        </div>
        <div className="ac-card">
          <div className="ac-row">
            <h2>Practice</h2>
            <Next to={exerciseUrl(next || key + '/talk')}>
              {next ? 'Start Q' + next.split('/')[2] : 'Mini interview'}
            </Next>
          </div>
          <div className="ac-list">
            {c.questions.map((q, i) => (
              <a
                key={i}
                className={p.solved[key + '/' + (i + 1)] ? 'finished' : ''}
                href={exerciseUrl(key + '/' + (i + 1))}
              >
                <i>{i + 1}</i>
                {kinds[q.kind]}
                {p.solved[key + '/' + (i + 1)] ? <CircleCheck /> : <ChevronRight />}
              </a>
            ))}
            <a href={exerciseUrl(key + '/talk')}>
              <Mic size={17} />
              Mini interview{p.interviews[key] ? <CircleCheck /> : <ChevronRight />}
            </a>
          </div>
        </div>
      </div>
      <Workshop key={key} example={c.workshop} route={chapterUrl(c)} />
    </>
  )
}
function checkText(answer, input) {
  const trimmed = input.trim()
  if (trimmed === answer) return true
  try {
    return JSON.stringify(JSON.parse(trimmed)) === answer
  } catch {
    return false
  }
}
function Exercise({ p, c, num, change, target }) {
  const [answer, choose] = useState(''),
    [win, set] = useState(null)
  const key = keyOf(c),
    id = key + '/' + num,
    q = c.questions[num - 1]
  useLayoutEffect(() => {
    try {
      localStorage.setItem('ip:resume', id)
    } catch {}
  }, [id])
  const code = q.kind === 'code'
  const grade = (ok) => {
    set(ok)
    change(attempt(p, id, ok))
  }
  const insideMission = p.daily?.day === dateKey() && p.daily.items.includes(id)
  return (
    <>
      <div className="ac-row">
        <a className="ac-link" href={exerciseUrl(key)}>
          ← {c.title}
        </a>
        <small>
          {titleOf(c.track)} · {num} of 10
        </small>
      </div>
      <div className="ac-steps">
        {ids(key).map((k, i) => (
          <a
            key={k}
            aria-current={i + 1 === num ? 'step' : undefined}
            className={p.solved[k] ? 'finished' : ''}
            href={exerciseUrl(k)}
          >
            {p.solved[k] ? <Check size={16} /> : i + 1}
            <span className="hp-a11y">Question {i + 1}</span>
          </a>
        ))}
      </div>
      <div className="ac-question ac-card">
        <small className="ac-kicker">{kinds[q.kind]}</small>
        <h2>{q.prompt}</h2>
        {q.snippet && <pre>{q.snippet}</pre>}
        {c.track === 'sql' && !code && (
          <details>
            <summary>Sample tables and rows</summary>
            <pre>{seed.trim()}</pre>
          </details>
        )}
        {code ? (
          <Coding
            id={id}
            target={target}
            track={c.track}
            q={q}
            draft={p.drafts[id]}
            onDraft={(draft) => {
              set(null)
              change({ ...p, drafts: { ...p.drafts, [id]: draft } })
            }}
            grade={grade}
          />
        ) : (
          <form
            onSubmit={(e) => {
              e.preventDefault()
              grade(q.options ? answer === q.answer : checkText(q.answer, answer))
            }}
          >
            {q.options ? (
              <div className="ac-options">
                {q.options.map((s, i) => (
                  <button
                    key={i}
                    type="button"
                    aria-pressed={answer === s}
                    onClick={() => {
                      choose(s)
                      set(null)
                    }}
                  >
                    <i>{String.fromCharCode(65 + i)}</i>
                    <span>{s}</span>
                  </button>
                ))}
              </div>
            ) : (
              <input
                aria-label="Your predicted output"
                placeholder="Type your answer"
                value={answer}
                onChange={(e) => {
                  choose(e.target.value)
                  set(null)
                }}
              />
            )}
            <button className="ac-btn" disabled={!answer.trim() || win === true}>
              Check answer
            </button>
          </form>
        )}
        <div aria-live="polite">
          {win !== null && (
            <div className={'ac-response ' + (win ? 'won' : 'missed')}>
              <b>
                {win ? (
                  <>
                    <CircleCheck />
                    Correct
                  </>
                ) : (
                  <>
                    <CircleAlert />
                    Try again
                  </>
                )}
              </b>
              <p>
                {win
                  ? q.explain
                  : 'Added to revision for tomorrow. Use the hint or reveal the worked answer.'}
              </p>
              {!win && !code && (
                <details>
                  <summary>Show answer</summary>
                  <code>{q.answer}</code>
                  <p>{q.explain}</p>
                </details>
              )}
            </div>
          )}
        </div>
        <details>
          <summary>
            <Lightbulb size={16} />
            Hint
          </summary>
          <p>{c.concept}</p>
          <p>{c.hi}</p>
        </details>
        <Notes {...{ p, change, id: key }} />
      </div>
      <div className="ac-row">
        {insideMission ? (
          <a className="ac-link" href="#/mission">
            Today’s mission
          </a>
        ) : (
          <a className="ac-link" href={exerciseUrl(key + (num > 1 ? '/' + (num - 1) : ''))}>
            ← {num > 1 ? 'Previous' : 'Lesson'}
          </a>
        )}
        <Next to={exerciseUrl(key + '/' + (num === 10 ? 'talk' : num + 1))}>
          {num === 10 ? 'Mini interview' : 'Next question'}
        </Next>
      </div>
    </>
  )
}
function Interview({ c, p, change }) {
  const [answer, write] = useState(''),
    [review, show] = useState(false),
    [seconds, time] = useState(null)
  const key = keyOf(c),
    rows = feedback(answer, c.keywords)
  useEffect(() => {
    if (!seconds || review) return
    const id = setTimeout(() => time(seconds - 1), 1000)
    return () => clearTimeout(id)
  }, [seconds, review])
  const group = inTrack(c.track)
  const next = group[group.findIndex(item => keyOf(item) === key) + 1]
  return (
    <>
      <Title tag={titleOf(c.track) + ' · Mini interview'} info={c.interview}>
        {c.title}
      </Title>
      <div className="ac-pair">
        <div className="ac-card">
          <div className="ac-row">
            <h2>Your explanation</h2>
            <button onClick={() => time(60)}>
              <Clock3 size={16} />
              {seconds === null ? 'Start 60s timer' : seconds ? seconds + 's left' : 'Restart timer'}
            </button>
          </div>
          <p>Talk through your answer, then jot down the key points in English or Hinglish.</p>
          <textarea
            aria-label="Interview answer"
            rows={7}
            maxLength={3000}
            placeholder="My approach works because…"
            value={answer}
            onChange={(e) => {
              write(e.target.value)
              show(false)
            }}
          />
          <button
            className="ac-btn"
            disabled={answer.trim().length < 30}
            onClick={() => {
              show(true)
              time(null)
              change(interviewDone(p, key))
            }}
          >
            Review my answer
          </button>
          <small>Minimum 30 characters · {answer.trim().length} written</small>
        </div>
        <div className="ac-reading">
          <h2>{review ? 'Your checklist' : 'What to include'}</h2>
          {rows.map(([ok, label, tip]) => (
            <div className={'ac-case ' + (review && ok ? 'correct' : '')} key={label}>
              <b>
                {review && ok ? '✓ ' : ''}
                {label}
              </b>
              <span>{tip}</span>
            </div>
          ))}
          <small>Rule-based writing cues only. Compare the logic yourself.</small>
          {review && (
            <div className="ac-response won">
              <b>Interview attempted · {rows.filter((r) => r[0]).length}/4 cues</b>
              <h3>Compare your answer</h3>
              <p>{c.model}</p>
            </div>
          )}
        </div>
      </div>
      <div className="ac-row">
        <a className="ac-link" href={exerciseUrl(key)}>
          ← Review chapter
        </a>
        {doneTrack(p, c.track) ? (
          <Next to={'#/certificate/' + c.track}>Get certificate</Next>
        ) : next ? (
          <Next to={chapterUrl(next)}>Next lesson</Next>
        ) : (
          <Next to={topicUrl(c.track)}>Track progress</Next>
        )}
      </div>
    </>
  )
}
function Challenge({ c, target }) {
  const [step, go] = useState(0),
    [score, update] = useState(0)
  const pool = c.questions.filter((q) => q.options)
  const items = pool.slice(0, 5),
    q = items[step],
    n = items.length
  const route = '/learn#/challenge/' + keyOf(c)
  const link = location.origin + route + '/' + score
  const vs = target !== undefined && Number.isInteger(+target) && +target >= 0 && +target <= n
  return (
    <>
      <Title
        tag="Friend challenge"
        info={
          vs
            ? 'Your friend scored ' + target + '/' + n + '. Try the same set.'
            : 'Take the quiz, then send a link with your score and the same questions.'
        }
      >
        {c.title}
      </Title>
      {q ? (
        <div className="ac-card ac-question">
          <small>
            Question {step + 1} / {n}
          </small>
          <h2>{q.prompt}</h2>
          {q.snippet && <pre>{q.snippet}</pre>}
          <div className="ac-options">
            {q.options.map((option, i) => (
              <button
                key={i}
                onClick={() => {
                  update(score + Number(option === q.answer))
                  go(step + 1)
                }}
              >
                <i>{i + 1}</i>
                {option}
              </button>
            ))}
          </div>
        </div>
      ) : (
        <div className="ac-card ac-reading">
          <h2>
            {score}/{n} correct{' '}
            {vs ? (score > +target ? '· You won' : score === +target ? '· Tie' : '· Your friend won') : ''}
          </h2>
          <ShareChallenge link={link}>
            <button
              onClick={() => {
                go(0)
                update(0)
              }}
            >
              Try again
            </button>
          </ShareChallenge>
        </div>
      )}
    </>
  )
}
function Mission({ p, change, review }) {
  const day = dateKey()
  useLayoutEffect(() => {
    if (!review && p.daily?.day !== day)
      change({ ...p, daily: { day, items: mission(p, Object.keys(byKey)), checked: [] } })
  }, [review, day])
  const items = review
    ? Object.keys(p.reviews)
        .filter((id) => topic(id))
        .sort((a, b) => p.reviews[a].due - p.reviews[b].due)
    : p.daily?.items || []
  return (
    <>
      <Title
        tag={review ? 'Revision notebook' : day}
        info={
          review
            ? 'Mistakes return after one day. A successful review schedules the next one after 3 days, then 7. Review early to practise without moving the due date.'
            : 'Three questions for today. Due reviews come first, followed by your most recent topic and fresh material.'
        }
      >
        {review ? 'Review your mistakes' : 'Daily mission'}
      </Title>
      <div className="ac-list ac-card">
        {items.map((id) => {
          const done = !review && p.daily?.checked?.includes(id)
          const r = p.reviews[id]
          return (
            <a key={id} className={done ? 'finished' : ''} href={exerciseUrl(id)}>
              <TrackMark id={topic(id).track} />
              <div>
                {label(id)}
                <small>
                  {review
                    ? (r.due > Date.now() ? 'Due ' + dateKey(r.due) : 'Due now') +
                      ' · Review ' +
                      (r.stage + 1) +
                      '/3'
                    : done
                      ? 'Complete'
                      : r
                        ? 'Retry'
                        : 'Practice'}
                </small>
              </div>
              {done ? <CircleCheck /> : <ChevronRight />}
            </a>
          )
        })}
        {!items.length && <p>Your revision list is clear. Missed questions will appear here.</p>}
      </div>
      <div className="ac-tools">
        <Next to={review ? '#/mission' : '#/review'}>{review ? 'Daily mission' : 'Review mistakes'}</Next>
        <Next to="#/progress" alt>
          My progress
        </Next>
      </div>
    </>
  )
}
function ProgressPanel({ p, merge, legacy, mergeLegacy }) {
  const solved = size(p.solved),
    days = streak(p.activity),
    done = chapters.filter((c) => complete(p, keyOf(c))),
    notes = chapters.filter((c) => p.notes[keyOf(c)]?.trim())
  const awards = [
    ['First step', solved >= 1, 'Solve one question'],
    ['On a roll', days >= 3, 'Practise three days in a row'],
    [
      'Bug hunter',
      chapters.some((c) =>
        c.kinds.some((kind, i) => kind === 'bug' && p.solved[keyOf(c) + '/' + (i + 1)]),
      ),
      'Solve a debugging question',
    ],
    ['Clear speaker', size(p.interviews) >= 3, 'Attempt three interviews'],
  ]
  return (
    <>
      <Title
        tag="My progress"
        info="Each completed chapter needs ten correct answers and a mini interview attempt."
      >
        Your learning calendar
      </Title>
      <div className="ac-stats">
        {[
          [solved, 'Questions solved'],
          [done.length, 'Chapters finished'],
          [days, 'Day streak'],
          [due(p), 'Reviews due'],
        ].map(([n, l]) => (
          <div key={l}>
            <b>{n}</b>
            {l}
          </div>
        ))}
      </div>
      <div className="ac-card">
        <div className="ac-row">
          <h2>Last 12 weeks</h2>
          <small>New answers, reviews and interviews</small>
        </div>
        <div className="ac-calendar">
          {Array.from({ length: 84 }, (_, i) => {
            const day = dateKey(Date.now(), i - 83),
              n = p.activity[day] || 0
            return (
              <span
                key={day}
                aria-label={day + ' · ' + n + ' completed'}
                title={day + ' · ' + n + ' completed'}
                style={{ '--level': Math.min(100, 24 + n * 14) + '%' }}
                className={n ? 'active' : ''}
              />
            )
          })}
        </div>
        <small>{dateKey(Date.now(), -83)} → Today · Darker gold means more activity</small>
        <div className="ac-tools">
          <Next to="#/mission">Daily mission</Next>
          <Next to="#/review" alt>
            Review mistakes
          </Next>
        </div>
      </div>
      <h2>Achievements</h2>
      <div className="ac-awards">
        {awards.map(([name, ok, help]) => (
          <div key={name} className={ok ? 'finished' : ''}>
            <Trophy size={20} />
            <b>{name}</b>
            <small>{ok ? 'Earned' : help}</small>
          </div>
        ))}
      </div>
      <h2>Track certificates</h2>
      <div className="ac-list">
        {Object.keys(paths).map((t) => (
          <a key={t} href={doneTrack(p, t) ? '#/certificate/' + t : topicUrl(t)}>
            <TrackMark id={t} />
            {titleOf(t)}
            <small>
              {done.filter((c) => c.track === t).length}/{inTrack(t).length} chapters
            </small>
            {doneTrack(p, t) ? <Award /> : <ChevronRight />}
          </a>
        ))}
      </div>
      {notes.length > 0 && (
        <>
          <h2>My notebook</h2>
          <div className="ac-list">
            {notes.map((c) => (
              <a key={keyOf(c)} href={exerciseUrl(keyOf(c))}>
                <div>
                  {c.title}
                  <small>{p.notes[keyOf(c)].slice(0, 95)}</small>
                </div>
                <ChevronRight />
              </a>
            ))}
          </div>
        </>
      )}
      <Sync progress={p} merge={merge} legacy={legacy} mergeLegacy={mergeLegacy} />
    </>
  )
}
function Certificate({ track, p }) {
  const [name, set] = useState(''),
    [message, status] = useState('')
  if (!doneTrack(p, track))
    return (
      <>
        <Title
          tag="Certificate"
          info="Finish all exercises and attempt each chapter interview to unlock your personal certificate."
        >
          {titleOf(track)}
        </Title>
        <Next to={topicUrl(track)}>Open roadmap</Next>
      </>
    )
  const group = inTrack(track)
  const day = dateKey(
    Math.max(...group.flatMap((c) => [p.interviews[keyOf(c)], ...ids(keyOf(c)).map((id) => p.solved[id])])),
  )
  async function download() {
    try {
      const { PDFDocument, StandardFonts, rgb } = await import('pdf-lib')
      const doc = await PDFDocument.create(),
        page = doc.addPage([842, 595]),
        font = await doc.embedFont(StandardFonts.HelveticaBold)
      page.drawRectangle({ x: 0, y: 0, width: 842, height: 595, color: rgb(0.06, 0.07, 0.095) })
      page.drawRectangle({
        x: 22,
        y: 22,
        width: 798,
        height: 551,
        borderColor: rgb(1, 0.78, 0.48),
        borderWidth: 2,
      })
      // Rasterize only the name with the browser's fonts to support Indian scripts.
      const canvas = document.createElement('canvas')
      canvas.width = 2000
      canvas.height = 260
      const ctx = canvas.getContext('2d')
      ctx.font = 'bold 124px sans-serif'
      ctx.fillStyle = '#fff'
      ctx.textAlign = 'center'
      ctx.fillText(name.trim(), 1000, 166, 1910)
      const image = await doc.embedPng(canvas.toDataURL())
      page.drawImage(image, { x: 71, y: 305, width: 700, height: 91 })
      for (const [text, y, s] of [
        ['InterviewPlanner.top', 505, 18],
        ['Certificate of completion', 431, 36],
        [titleOf(track), 247, 32],
        [
          group.length +
            ' chapters   /   ' +
            group.length * 10 +
            ' exercises   /   ' +
            group.length +
            ' interview attempts',
          191,
          15,
        ],
        ['Completed ' + day, 125, 15],
        ['Personal practice record. Not an accredited qualification.', 65, 11],
      ]) {
        page.drawText(text, {
          font,
          size: s,
          x: (842 - font.widthOfTextAtSize(text, s)) / 2,
          y,
          color: rgb(1, 0.83, 0.61),
        })
      }
      const url = URL.createObjectURL(new Blob([await doc.save()], { type: 'application/pdf' }))
      const a = document.createElement('a')
      a.href = url
      a.download = 'InterviewPlanner-' + track + '.pdf'
      a.click()
      setTimeout(() => URL.revokeObjectURL(url), 30000)
      status('PDF created on this device.')
    } catch {
      status('Unable to generate your PDF. Reload and try again.')
    }
  }
  return (
    <>
      <Title tag="Track completed">Your certificate</Title>
      <label>
        Name on certificate
        <input
          value={name}
          maxLength={65}
          onChange={(e) => set(e.target.value)}
          placeholder="Enter your name"
        />
      </label>
      <div className="ac-certificate">
        <Award size={48} />
        <h2>Certificate of completion</h2>
        <strong>{name || 'Your name'}</strong>
        <h2>{titleOf(track)}</h2>
        <p>
          {group.length} chapters · {group.length * 10} exercises · {day}
        </p>
        <small>Personal practice record, not an accredited qualification.</small>
      </div>
      <button disabled={!name.trim()} className="ac-btn" onClick={download}>
        <Download size={18} />
        Download PDF
      </button>
      <span role="status">{message}</span>
    </>
  )
}

export default function Academy({ path, legacy, mergeLegacy }) {
  const [p, update] = useState(read),
    [saved, save] = useState(true)
  const [, page, track, slug, n] = path.split('?')[0].split('/')
  const key = track + '/' + slug
  const c = byKey[key]
  const valid = Object.hasOwn(paths, track)
  const goal = new URLSearchParams(path.split('?')[1]).get('target')
  const props = {
    target: /^\d+$/.test(goal) ? Number(goal) : null,
    p,
    legacy,
    mergeLegacy,
    change: update,
    num: n === 'talk' ? n : Number(n),
    track,
  }
  useEffect(() => {
    function refresh(e) {
      if (e.persisted || e.key === storage) update(read())
    }
    addEventListener('pageshow', refresh)
    addEventListener('storage', refresh)
    return () => {
      removeEventListener('pageshow', refresh)
      removeEventListener('storage', refresh)
    }
  }, [])
  useEffect(() => {
    try {
      localStorage.setItem(storage, JSON.stringify(p))
      save(true)
    } catch {
      save(false)
    }
  }, [p])
  useLayoutEffect(() => {
    const name = c
      ? titleOf(track) + ' · ' + c.title
      : page === 'courses' && valid
        ? titleOf(track)
        : {
            study: 'Lessons',
            courses: 'All courses',
            studio: 'Code visualizer',
            mission: 'Daily mission',
            progress: 'My progress',
            review: 'Revision',
            playground: 'SQL playground',
            certificate: 'Certificate',
          }[page]
    document.title = (name || 'Learning') + ' | InterviewPlanner.top'
    window.scrollTo(0, 0)
  }, [path])
  let body
  if (page === 'studio')
    body = (
      <Suspense fallback={<p className="ip-route-loading" role="status">Opening visualizer…</p>}>
        <Visualizer mode={track} />
      </Suspense>
    )
  else if (page === 'playground') body = <Playground />
  else if (page === 'progress')
    body = <ProgressPanel {...props} merge={(v) => update((old) => ({ ...old, ...v }))} />
  else if (page === 'mission' || page === 'review') body = <Mission {...props} review={page === 'review'} />
  else if (page === 'certificate' && valid) body = <Certificate {...props} />
  else if (page === 'courses' && valid) body = <Roadmap {...props} />
  else if ((page === 'challenge' || page === 'study') && c) {
    const Chapter = lessonsByTrack[track]
    body = (
      <Suspense fallback={<p className="ip-route-loading" role="status">Opening {c.title}…</p>}>
        <Chapter {...props} page={page} slug={slug} target={page === 'challenge' ? n : props.target} />
      </Suspense>
    )
  } else body = <Courses {...props} />
  return (
    <div className="wrap academy">
      <nav className="ac-crumbs" aria-label="Course navigation">
        <a href="#/learn">Bookshelf</a>
        <ChevronRight size={14} />
        <a href="#/courses">All courses</a>
        {valid && (
          <>
            <ChevronRight size={14} />
            <a href={topicUrl(track)}>{titleOf(track)}</a>
          </>
        )}
        <a href="#/progress">
          <Award size={16} />
          {size(p.solved)} solved
        </a>
      </nav>
      {!saved && <p role="alert">This browser could not save your activity. Keep this tab open.</p>}
      <div key={path}>{body}</div>
    </div>
  )
}
