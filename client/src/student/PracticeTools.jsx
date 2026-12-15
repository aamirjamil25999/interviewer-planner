import { companyGuides } from '../learn/paths'
import { useState, useEffect, useRef } from 'react'
import { Share } from '../prep/Practice'
import { questions, practice, findQuestion, companies } from '../prep/catalog'
import { daily, dayKey, dayNumber, read, save, speechStats } from '../prep/logic'
import { deck, misses, download } from './student'

export function Clock({ end }) {
  const [now, set] = useState(Date.now)
  useEffect(() => {
    const id = setInterval(() => set(Date.now()), 500)
    return () => clearInterval(id)
  }, [end])
  const left = Math.max(0, Math.ceil((end - now) / 1000))
  return (
    <strong className="timerDigits" role="timer">
      {left ? Math.floor(left / 60) + ' ∶ ' + String(left % 60).padStart(2, '0') : 'Time’s up'}
    </strong>
  )
}
function offline(cards) {
  const escape = (s) => s.replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('>', '&gt;')
  const html = cards
    .map(
      (q) =>
        '<section><h2>' +
        escape(q.topic) +
        '</h2><p>' +
        escape(q.prompt) +
        '</p><textarea rows="4" placeholder="Try an answer"></textarea><details><summary>Check your reasoning</summary>' +
        q.concepts.map((c) => '<p>' + escape(c.label + ' — ' + c.fix) + '</p>').join('') +
        '</details></section>',
    )
    .join('')
  download(
    'offline-practice.html',
    '<!doctype html><meta charset="utf-8"><meta name="viewport" content="width=device-width"><title>Offline practice</title><style>body{max-width:680px;margin:2rem auto;padding:1rem;font:18px/1.5 system-ui;color-scheme:light dark}textarea{width:98%}section{border-top:1px solid gray;margin-top:2rem}</style><h1>Offline practice</h1>Answers disappear when this page closes.' +
      html,
    'text/html',
  )
}
function Revision() {
  const [mode, setMode] = useState('Due'),
    [index, setIndex] = useState(0),
    [flip, show] = useState(false)
  const cards = deck(mode),
    q = cards[index % cards.length],
    other = misses().filter((e) => !findQuestion(e.id))
  function grade(days) {
    if (!save('reviews', { ...read('reviews', {}), [q.id]: dayNumber(dayKey()) + days }))
      return alert('Enable storage to schedule reviews.')
    setIndex(mode === 'Due' && days ? index : index + 1)
    show(false)
  }
  return (
    <>
      <div className="row">
        {['Due', 'Mistakes', 'Saved', 'All'].map((m) => (
          <button
            key={m}
            className="btn"
            aria-pressed={m === mode}
            onClick={() => {
              setMode(m)
              setIndex(0)
              show(false)
            }}
          >
            {m} · {deck(m).length}
          </button>
        ))}
      </div>
      <div className="split">
        <section className="sheet">
          {q ? (
            <>
              <small>
                {q.topic} · {(index % cards.length) + 1} of {cards.length}
              </small>
              <h2>{q.prompt}</h2>
              {!flip ? (
                <button className="btn primary" onClick={() => show(true)}>
                  Reveal guide
                </button>
              ) : (
                <>
                  {q.concepts.map((c) => (
                    <p key={c.label}>
                      <b>{c.label}</b> · {c.fix}
                    </p>
                  ))}
                  {q.example && <p>{q.example}</p>}
                  <div className="row">
                    {[0, 1, 3, 7].map((n) => (
                      <button key={n} className="btn" onClick={() => grade(n)}>
                        {n ? 'In ' + n + 'd' : 'Again'}
                      </button>
                    ))}
                  </div>
                </>
              )}
              <a href={practice(q.id)}>Retry for a score</a>
            </>
          ) : (
            <p>
              No cards here. <a href="/interview-questions">Save a practice question</a>
            </p>
          )}
        </section>
        <aside className="sheet">
          <h3>Offline practice</h3>
          <p>
            Download this deck and open it in a browser without internet. Answers stay on the open page.
          </p>
          <button disabled={!q} className="btn" onClick={() => offline(cards)}>
            Download {cards.length} cards
          </button>
          <h3>Other retries</h3>
          {other.length ? (
            other.map((e) => (
              <a
                key={e.id}
                href={
                  e.id.startsWith('Quiz · ')
                    ? '/quiz-battle?topic=' + encodeURIComponent(e.skill)
                    : e.id.startsWith('code-')
                      ? '/dsa-sheet?task=' + encodeURIComponent(e.id.slice(5))
                      : e.id === 'aptitude'
                        ? '/aptitude'
                        : /^[a-f0-9-]{36}$/.test(e.id) || e.id.startsWith('Mock · ')
                          ? '/?skill=' + encodeURIComponent(e.skill) + '#practice'
                          : '/placement-test'
                }
              >
                {/^[a-f0-9-]{36}$/.test(e.id) ? 'Mock · ' + e.skill : e.id.replace(/^code-/, '')} ·{' '}
                {e.score}%
              </a>
            ))
          ) : (
            <p>No unfinished rounds.</p>
          )}
        </aside>
      </div>
    </>
  )
}
function Room() {
  const params = new URLSearchParams(location.search),
    given = +params.get('end')
  const [end, setEnd] = useState(() => (given > 0 && given <= Date.now() + 1501000 ? given : 0))
  const [id, choose] = useState((findQuestion(params.get('q')) || daily()).id)
  const q = findQuestion(id)
  return (
    <section className="sheet">
      <label>
        Shared question
        <select disabled={!!end} value={id} onChange={(e) => choose(e.target.value)}>
          {questions.map((q) => (
            <option key={q.id} value={q.id}>
              {q.topic}
            </option>
          ))}
        </select>
      </label>
      {end ? (
        <>
          <Clock end={end} />
          <p>Everyone opening the room link sees the same deadline. Compare answers on your own call.</p>
          <div className="row">
            <Share path={'/study-room?q=' + id + '&end=' + end} label="Invite a study buddy" />
            <a href="/study-room">New room</a>
          </div>
        </>
      ) : (
        <button className="btn primary" onClick={() => setEnd(Date.now() + 25 * 60000)}>
          Start 25-minute room
        </button>
      )}
      <h2>{q.prompt}</h2>
      <div className="row">
        <a href={practice(id)} target="_blank" rel="noopener">
          Answer in another tab
        </a>
        <Share path={practice(id)} text="Try this question and share your score!" />
      </div>
      <a href="/campus">Join a class leaderboard</a>
    </section>
  )
}
const conversations = [
  [
    'Team update',
    'What did you finish yesterday?',
    'Now explain what is blocking you and what help you need.',
    'Give a realistic date for the next update.',
  ],
  [
    'Customer support',
    'A customer received the wrong order. How do you respond?',
    'They are in a hurry. Offer two options.',
    'Close the call by confirming the next step.',
  ],
  [
    'Interview',
    'Tell me about your first project.',
    'How did you approach the hardest part?',
    'What would you change if you started again?',
  ],
]
function Speaking() {
  const [i, pick] = useState(0),
    [n, next] = useState(1),
    [text, set] = useState(''),
    [active, toggle] = useState(false),
    [error, warn] = useState(''),
    [seconds, time] = useState(0)
  const mic = useRef(),
    prompt = conversations[i][n],
    stats = speechStats(text, seconds)
  useEffect(
    () => () => {
      mic.current?.abort()
      window.speechSynthesis?.cancel()
    },
    [],
  )
  function listen() {
    try {
      const rec = new (window.SpeechRecognition || window.webkitSpeechRecognition)()
      const start = Date.now()
      rec.lang = 'en-IN'
      rec.onresult = (e) => {
        set(e.results[0][0].transcript)
        time((Date.now() - start) / 1000)
      }
      rec.onerror = () => warn('Voice input unavailable. Type below or check browser permissions.')
      rec.onend = () => toggle(false)
      mic.current = rec
      rec.start()
      toggle(true)
      warn('')
    } catch {
      warn('Type your answer here. Speech input is unavailable in this browser.')
    }
  }
  function change(k) {
    next(k)
    set('')
    time(0)
    warn('')
    window.speechSynthesis?.cancel()
  }
  return (
    <div className="sheet">
      <select
        aria-label="Scenario"
        value={i}
        disabled={active}
        onChange={(e) => {
          pick(+e.target.value)
          change(1)
        }}
      >
        {conversations.map(([name], j) => (
          <option key={name} value={j}>
            {name}
          </option>
        ))}
      </select>
      <small>
        Turn {n} of 3 · Browser speech recognition may send audio to your browser provider. You can also
        type.
      </small>
      <h2>{prompt}</h2>
      <div className="row">
        <button
          disabled={active || !window.speechSynthesis}
          className="btn"
          onClick={() => {
            speechSynthesis.cancel()
            speechSynthesis.speak(new SpeechSynthesisUtterance(prompt))
          }}
        >
          Hear prompt
        </button>
        <button className="btn" onClick={() => (active ? mic.current.stop() : listen())}>
          {active ? 'Stop' : 'Speak'}
        </button>
        {error}
      </div>
      <textarea
        rows={4}
        aria-label="Your reply"
        value={text}
        onChange={(e) => set(e.target.value)}
        placeholder="Type or edit your reply"
      />
      <p>
        {stats.words} words · {stats.fillers.length} fillers{' '}
        {stats.wpm && '· ' + stats.wpm + ' words/min'}
      </p>
      {stats.suggestions.map((s) => (
        <p key={s}>{s}</p>
      ))}
      {stats.words > 0 && stats.words < 10 && <p>Try adding one specific example.</p>}
      <button
        disabled={active || !text.trim()}
        className="btn primary"
        onClick={() => change(n === 3 ? 1 : n + 1)}
      >
        {n === 3 ? 'Practise again' : 'Next prompt'}
      </button>
    </div>
  )
}
function Tomorrow() {
  const [end, set] = useState(() => read('sprint', 0)),
    [done, mark] = useState(() => read('sprintDone'))
  const steps = [
    ['5 min · Introduce yourself', '/practice/self-introduction'],
    ['15 min · Explain your project', '/project-lab'],
    ['15 min · Review mistakes', '/revision'],
    ['20 min · Simulate your interview', '/#practice'],
    ['5 min · Check your resume', '/resume-checker'],
  ]
  return (
    <section className="sheet">
      <h2>One hour before the interview</h2>
      {end > 0 && <Clock end={end} />}
      {steps.map(([title, url], i) => (
        <div className="row" key={url}>
          <label className="tick">
            <input
              type="checkbox"
              checked={done.includes(i)}
              aria-label={title}
              onChange={() => {
                const list = done.includes(i) ? done.filter((j) => j !== i) : [...done, i]
                mark(list)
                save('sprintDone', list)
              }}
            />
          </label>
          <a href={url} target="_blank" rel="noopener">
            {title}
          </a>
        </div>
      ))}
      <button
        className="btn primary"
        onClick={() => {
          const t = Date.now() + 3600000
          save('sprint', t)
          set(t)
          mark([])
          save('sprintDone', [])
        }}
      >
        {end ? 'Restart' : 'Start'} 60 minutes
      </button>
    </section>
  )
}
function Papers() {
  return (
    <div className="pair">
      <section className="sheet">
        <h2>Official exam archives</h2>
        <p>Use these public exam papers for timed practice. They are separate from employer assessments. Check the paper year and subject before starting.</p>
        <a href="https://gate2026.iitg.ac.in/download.html">GATE previous papers ↗</a>
        <a href="https://www.upsc.gov.in/exam-documents/question-papers/">UPSC question papers ↗</a>
        <h3>Try a 12-minute review</h3>
        <p>Pick three quantitative questions from the same paper. Allow two minutes per problem. Spend six more comparing your steps with the official key, if available. For each miss, record the first wrong decision and retry with different numbers.</p>
        <details>
          <summary>Warm-up with an original question</summary>
          <p>A student completes 24 questions in 30 minutes. At that pace, how many fit in 45 minutes?</p>
          <p>Multiply 24 by 45/30 to get 36. If five minutes are reserved for checking, the available 40 minutes allow 32 at the same pace.</p>
        </details>
        <a href="/interview-experiences">Student interview reports</a>
      </section>
      <section className="sheet">
        <h2>Company practice sets</h2>
        <small>Original exercises. Companies have not verified these as past papers.</small>
        {companies.map((c) => (
          <div className="paper-options" key={c.id}>
            <strong>{c.name} · {c.title}</strong>
            <div className="row">
              <a href={'/'+companyGuides[c.id]} aria-label={c.name+' guide'}>Guide</a>
              <a href={'/company/'+c.id} aria-label={c.name+' four questions'}>4 questions</a>
              <a href={'/company-simulator?company='+c.id} aria-label={c.name+' timed mock'}>8 min mock →</a>
            </div>
          </div>
        ))}
      </section>
    </div>
  )
}
export default function PracticeTools({ slug }) {
  const Tool = {
    revision: Revision,
    speaking: Speaking,
    'study-room': Room,
    'interview-tomorrow': Tomorrow,
    'placement-papers': Papers,
  }[slug]
  return <Tool />
}
