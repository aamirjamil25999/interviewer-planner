import { useRef, useEffect, useState } from 'react'
import { batchSize, questionRanges } from './questionRanges.mjs'
import { answerSources } from './answerSources.mjs'
import { Mic, Video, Share2, Clock, Volume2, ChevronRight, Bookmark } from 'lucide-react'
import { topicResources } from '../learn/paths'
import { topics, questions, hr, practice, findQuestion } from './catalog'
import { track, check, daily, speechStats, record, read, save, stats } from './logic'

export function Share({ path, text = '', label = 'Challenge a friend', whatsapp = false }) {
  const [note, set] = useState('')
  const target = new URL(path, location.origin)
  target.searchParams.set('from', 'friend')
  const url = target.href
  async function send() {
    try {
      if (navigator.share) {
        track('share_opened')
        await navigator.share({ text, url })
        return
      }
      await navigator.clipboard.writeText([text, url].filter(Boolean).join(' '))
      track('link_copied')
      set('Copied')
    } catch (e) {
      if (e.name !== 'AbortError') set([text, url].filter(Boolean).join(' '))
    }
  }
  return (
    <>
      <button type="button" className="btn" onClick={send}>
        <Share2 size={16} /> {label}
      </button>
      {whatsapp && (
        <a
          href={'https://wa.me/?text=' + encodeURIComponent([text, url].filter(Boolean).join(' '))}
          target="_blank"
          rel="noreferrer"
        >
          Share on WhatsApp ↗
        </a>
      )}
      {note && <small role="status">{note}</small>}
    </>
  )
}
export function BookmarkButton({ id, bookmarks, onBookmarksChange, describedBy }) {
  const [localSaved, set] = useState(() => !bookmarks && read('saved').includes(id))
  const saved = bookmarks ? bookmarks.has(id) : localSaved
  return (
    <button
      className="text-btn"
      aria-pressed={saved}
      aria-describedby={describedBy}
      onClick={() => {
        const list = read('saved')
        const updated = saved ? list.filter((x) => x !== id) : [...new Set([...list, id])]
        if (!save('saved', updated)) return
        if (onBookmarksChange) onBookmarksChange(new Set(updated))
        else set(!saved)
      }}
    >
      <Bookmark size={16} fill={saved ? 'currentColor' : 'none'} />
      {saved ? 'Saved' : 'Save'}
    </button>
  )
}
function AnswerSource({ id }) {
  const source = answerSources.get(id)
  if (!source) return null
  return <p><a href={source[1]} target="_blank" rel="noreferrer">{source[0]} ↗</a></p>
}
export function QuestionList({ items, notes = false, numbered = false, bookmarks, onBookmarksChange }) {
  return (
    <div className="sheet lines">
      {items.map((q, i) => (
        <div
          key={q.id}
          id={numbered ? 'question-' + (i + 1) : undefined}
          className={notes ? 'question-with-notes' : undefined}
        >
          <a href={practice(q.id)}>
            <strong id={'topic-' + q.id}>{numbered && (i + 1) + '. '}{q.topic}</strong>
            <small>{q.prompt}</small>
          </a>
          <BookmarkButton
            id={q.id}
            bookmarks={bookmarks}
            onBookmarksChange={onBookmarksChange}
            describedBy={'topic-' + q.id}
          />
          {notes && (
            <details className="answer-notes">
              <summary>Answer notes for {q.topic}</summary>
              {q.hi && <p lang="hi">{q.hi}</p>}
              {q.mix && <p>{q.mix}</p>}
              {q.example && <p>{q.example}</p>}
              {q.exampleHi && (
                <p>
                  <b>Hinglish</b> · {q.exampleHi}
                </p>
              )}
              <ul>
                {q.concepts.map((c) => (
                  <li key={c.label}>{c.fix}</li>
                ))}
              </ul>
              {q.stretch && <p>{q.stretch}</p>}
              <AnswerSource id={q.id} />
            </details>
          )}
        </div>
      ))}
    </div>
  )
}
export function Library({ topic }) {
  const [term, set] = useState('')
  const [saved, show] = useState(false)
  const [limit, showMore] = useState(batchSize)
  const [status, setStatus] = useState('All')
  const [history] = useState(() => new Map(read('activity').map((item) => [item.id, item.score])))
  const [bookmarks, setBookmarks] = useState(() => new Set(read('saved')))
  const pool = questions.filter((q) => !topic || q.skill === topic)
  const resources = topicResources(topic)
  const tried = pool.filter((q) => history.has(q.id)).length
  const filtered = pool.filter(
    (q) =>
      (status === 'All' ||
        (status === 'New' && !history.has(q.id)) ||
        (status === 'Review' && history.get(q.id) < 100) ||
        (status === 'Completed' && history.get(q.id) === 100)) &&
      (!saved || bookmarks.has(q.id)) &&
      [q.prompt, q.topic, q.skill, q.mix, q.hi]
        .join(' ')
        .toLowerCase()
        .includes(term.trim().toLowerCase()),
  )
  // A topic has at most 100 notes. Keep them all searchable with the browser's
  // Find command, and retain the smaller batches on the combined index.
  const numbered = Boolean(topic && !saved && !term.trim() && status === 'All')
  const ranges = numbered ? questionRanges(pool.length) : []
  useEffect(() => {
    if (!topic || !/^#question-\d+$/.test(location.hash)) return
    // On a deep link the browser can first scroll the static article. Align
    // the interactive question after the font and the new list have settled.
    const hash = location.hash
    const controller = new AbortController()
    const cancel = () => controller.abort()
    for (const event of ['pointerdown', 'wheel', 'keydown', 'touchstart']) {
      window.addEventListener(event, cancel, { once: true, passive: true, signal: controller.signal })
    }
    async function alignQuestion() {
      await new Promise(requestAnimationFrame)
      await document.fonts?.ready
      if (!controller.signal.aborted && location.hash === hash) {
        document.getElementById(hash.slice(1))?.scrollIntoView()
      }
      cancel()
    }
    alignQuestion()
    return cancel
  }, [topic])
  return (
    <>
      <nav className="bar" aria-label="Question topics">
        {topic && <a href="/interview-questions">All topics</a>}
        <a href="/interview-planner">Interview planner</a>
        {topics.map((t) => (
          <a
            className={topic === t.id ? 'selected' : ''}
            aria-current={topic === t.id ? 'page' : undefined}
            key={t.id}
            href={'/interview-questions/' + t.id}
          >
            {t.label}
          </a>
        ))}
      </nav>
      <div className="row">
        <input
          type="search"
          aria-label="Search questions"
          placeholder="Search topics and questions"
          value={term}
          onChange={(e) => {
            set(e.target.value)
            showMore(batchSize)
          }}
        />
        <select
          className="practice-filter"
          aria-label="Practice status"
          value={status}
          onChange={(e) => {
            setStatus(e.target.value)
            showMore(batchSize)
          }}
        >
          <option value="All">All questions</option>
          <option value="New">Not tried</option>
          <option value="Review">Needs review</option>
          <option value="Completed">All cues covered</option>
        </select>
        <button className="btn" onClick={() => show(!saved)}>
          {saved ? 'Show all' : 'Saved only'}
        </button>
      </div>
      <div className="row between">
        <small role="status">
          {tried} of {pool.length} tried on this device · {filtered.length} matching questions
        </small>
        <a href="/interview-preparation-pdf">Download revision PDFs</a>
      </div>
      {topic === 'hr' && (
        <a href="/hindi-mock-interview">Try a five-question bilingual HR round →</a>
      )}
      {topic === 'sql' && <a href="/sql-lab">Run 100 SQL challenges with sample tables →</a>}
      {topic === 'python' && <a href="/coding-practice">Try Python in the coding playground →</a>}
      {resources.length > 0 && (
        <nav className="row" aria-label="Related guides and lessons">
          {resources.map(([href, label]) => (
            <a key={href} href={href}>
              {label}
            </a>
          ))}
        </nav>
      )}
      {filtered.length ? (
        <>
          {ranges.length > 0 && (
            <nav className="question-ranges" aria-label="Jump to questions">
              <strong>Questions</strong>
              {ranges.map(({ href, label }) => <a href={href} key={href}>{label}</a>)}
            </nav>
          )}
          <QuestionList
            items={topic ? filtered : filtered.slice(0, limit)}
            notes
            numbered={numbered}
            bookmarks={bookmarks}
            onBookmarksChange={setBookmarks}
          />
          {!topic && limit < filtered.length && (
            <button className="btn" onClick={() => showMore((n) => n + batchSize)}>
              Show more questions · {filtered.length - limit} left
            </button>
          )}
        </>
      ) : (
        <p>No matching questions. Try another search or save a question first.</p>
      )}
    </>
  )
}

function Camera() {
  const video = useRef(),
    active = useRef(true),
    recorder = useRef(),
    blob = useRef()
  const [status, set] = useState('off')
  function clear() {
    if (recorder.current?.state === 'recording') recorder.current.stop()
    recorder.current?.stream.getTracks().forEach((t) => t.stop())
    if (blob.current) URL.revokeObjectURL(blob.current)
    recorder.current = null
    blob.current = null
  }
  useEffect(() => {
    active.current = true
    return () => {
      active.current = false
      clear()
    }
  }, [])
  async function start() {
    clear()
    set('opening')
    let stream
    try {
      stream = await navigator.mediaDevices.getUserMedia({ video: true, audio: true })
      if (!active.current) {
        stream.getTracks().forEach((t) => t.stop())
        return
      }
      const rec = new MediaRecorder(stream)
      recorder.current = rec
      video.current.srcObject = stream
      const chunks = []
      rec.ondataavailable = (e) => chunks.push(e.data)
      rec.onstop = () => {
        stream.getTracks().forEach((t) => t.stop())
        if (!active.current || recorder.current !== rec) return
        video.current.srcObject = null
        blob.current = URL.createObjectURL(new Blob(chunks, { type: rec.mimeType }))
        set('replay')
      }
      rec.start()
      set('recording')
      const limit = setTimeout(() => {
        if (rec.state === 'recording') rec.stop()
      }, 120000)
      rec.addEventListener('stop', () => clearTimeout(limit), { once: true })
    } catch {
      stream?.getTracks().forEach((t) => t.stop())
      set('denied')
    }
  }
  return (
    <div>
      <small>
        Optional camera rehearsal with audio, up to two minutes. Stays in this tab. Type your answer
        for feedback.
      </small>
      <video
        hidden={!['recording', 'replay'].includes(status)}
        ref={video}
        autoPlay={status === 'recording'}
        playsInline
        muted={status !== 'replay'}
        controls={status === 'replay'}
        src={status === 'replay' ? blob.current : undefined}
      />
      <div className="row">
        {status === 'recording' ? (
          <button className="btn" onClick={() => recorder.current.stop()}>
            Stop recording
          </button>
        ) : status === 'replay' ? (
          <button
            className="btn"
            onClick={() => {
              clear()
              set('off')
            }}
          >
            Delete recording
          </button>
        ) : (
          <button disabled={status === 'opening'} className="text-btn" onClick={start}>
            <Video size={17} />
            Record rehearsal
          </button>
        )}
        {status === 'denied' && 'Camera unavailable. You can still practise below.'}
      </div>
    </div>
  )
}

const guidance = [
  ['किसे क्या समस्या थी?', 'आपने खुद क्या बनाया?', 'कैसे जाँचा कि समाधान काम करता है?'],
  ['अपनी पढ़ाई या काम के बारे में बताएं।', 'एक उदाहरण दें।', 'अगली भूमिका में क्या करना चाहते हैं?'],
  ['एक प्रासंगिक कौशल बताएं।', 'इसे कहाँ इस्तेमाल किया?', 'टीम को क्या फायदा होगा?'],
  ['मतभेद किस बात पर था?', 'आपने क्या किया?', 'नतीजा क्या रहा?'],
  ['एक असली कठिनाई बताएं।', 'सुधार के लिए क्या करते हैं?', 'प्रगति कैसे मापते हैं?'],
]
const mixed = [
  ['Kisko kya dikkat thi?', 'Aapne khud kya banaya?', 'Result kaise verify kiya?'],
  ['Apna background batayein.', 'Ek example dein.', 'Aapka next goal kya hai?'],
  ['Ek relevant skill batayein.', 'Iska use kab kiya?', 'Team ko kya fayda hoga?'],
  ['Disagreement kis baat par tha?', 'Aapne kya kiya?', 'Result kya tha?'],
  [
    'Ek real challenge batayein.',
    'Improve karne ki aadat batayein.',
    'Progress kaise measure karte hain?',
  ],
]
export function Practice({ id, language = false }) {
  const [step, advance] = useState(0)
  const [lang, setLang] = useState(language ? 'mix' : 'en')
  const [results, setResults] = useState([])
  const [today] = useState(daily)
  const [setIndex, setRound] = useState(0)
  const round = hr.slice(setIndex * 5, setIndex * 5 + 5)
  const q = language ? round[step] : id ? findQuestion(id) : today
  if (language && step === round.length)
    return (
      <section className="sheet">
        <h2>Round complete · {results.reduce((a, b) => a + b, 0)} / 15 cues</h2>
        {round.map((item, i) => (
          <a href={practice(item.id)} key={item.id}>
            {item.topic} · {results[i]} / 3
          </a>
        ))}
        <p>
          {round.every((item, i) => results[i] === item.concepts.length)
            ? 'You covered all the cues. Try the next set or practise explaining your examples in English.'
            : 'Retry the questions with missing cues in English and compare your answers with the study notes.'}
        </p>
        <div className="row">
          <button
            className="btn primary"
            onClick={() => {
              setResults([])
              advance(0)
            }}
          >
            Restart
          </button>
          <button
            className="btn"
            onClick={() => {
              setResults([])
              advance(0)
              setLang('mix')
              setRound((setIndex + 1) % (hr.length / 5))
            }}
          >
            Next set
          </button>
          <a href="/?round=screen#practice">Full English mock</a>
        </div>
      </section>
    )
  function finish(score) {
    setResults([...results, score])
    advance(step + 1)
    window.scrollTo(0, 0)
  }
  return (
    <>
      {language && step === 0 && (
        <label className="hr-set">
          Choose five HR questions
          <select
            value={setIndex}
            onChange={(e) => {
              setRound(+e.target.value)
              setLang('mix')
            }}
          >
            {hr
              .filter((_, i) => i % 5 === 0)
              .map((item, i) => (
                <option key={item.id} value={i}>
                  Set {i + 1} · {item.topic}
                </option>
              ))}
          </select>
          <small>Changing sets starts a new draft.</small>
        </label>
      )}
      <Attempt
        position={step + 1}
        key={q.id}
        q={q}
        lang={lang}
        setLang={setLang}
        language={language}
        next={language ? finish : null}
      />
    </>
  )
}
function Attempt({ q, language, next, lang, setLang, position }) {
  const [text, setText] = useState(''),
    [error, setError] = useState('')
  const [result, setResult] = useState(null),
    [previous, setPrevious] = useState(null)
  const [listening, setListening] = useState(false),
    [seconds, tick] = useState(null)
  const mic = useRef(),
    start = useRef(),
    duration = useRef(0),
    pauses = useRef(0),
    last = useRef(0)
  const [spoken, setSpoken] = useState(0)
  const prompt = q[lang] || q.prompt
  function stop() {
    if (!mic.current) return
    const rec = mic.current
    mic.current = null
    duration.current += (Date.now() - start.current) / 1000
    rec.onend = null
    rec.onresult = null
    rec.onerror = null
    try {
      rec.stop()
    } catch {
      /* Recognition already ended. */
    }
    setListening(false)
    setSpoken(duration.current)
  }
  useEffect(
    () => () => {
      stop()
      window.speechSynthesis?.cancel()
    },
    [],
  )
  useEffect(() => {
    if (!seconds) return
    const t = setTimeout(() => tick(seconds - 1), 1000)
    return () => clearTimeout(t)
  }, [seconds])
  function speak() {
    setError('')
    try {
      window.speechSynthesis?.cancel()
      const Rec = window.SpeechRecognition || window.webkitSpeechRecognition
      const rec = new Rec()
      rec.lang = lang === 'en' ? 'en-IN' : 'hi-IN'
      rec.continuous = true
      rec.onresult = (e) => {
        for (let i = e.resultIndex; i < e.results.length; i++) {
          const phrase = e.results[i][0].transcript
          if (last.current && Date.now() - last.current > 4500) pauses.current++
          last.current = Date.now()
          setText((t) => (t + ' ' + phrase).trim().slice(0, 5000))
        }
      }
      rec.onerror = () => setError('Speech unavailable. Check permission or type your answer.')
      rec.onend = stop
      rec.start()
      mic.current = rec
      start.current = Date.now()
      last.current = 0
      setListening(true)
    } catch {
      setError('Speech unavailable here. Type your answer instead.')
    }
  }
  function submit() {
    if (!text.trim()) return setError('Say or type an answer first.')
    stop()
    tick(null)
    setError('')
    const items = check(q, text),
      count = items.filter((r) => r.quote).length
    setResult({ items, count, text, lang, coach: speechStats(text, duration.current) })
    track(previous ? 'retry_checked' : 'answer_checked')
    record(q.id, Math.round((100 * count) / items.length), q.skill)
  }
  function retry(target) {
    setPrevious(result)
    setLang(target)
    setResult(null)
    duration.current = 0
    pauses.current = 0
    setSpoken(0)
    setText('')
    window.scrollTo(0, 0)
  }
  const label = { en: 'English', mix: 'Hinglish', hi: 'हिन्दी' }
  return (
    <div className="split">
      <section className="sheet">
        <div className="row between">
          <strong>
            {language
              ? 'HR round · ' + position + ' / 5'
              : topics.find((t) => t.id === q.skill).label + ' · 60 seconds'}
          </strong>
          <BookmarkButton id={q.id} />
        </div>
        {q.hi && !result && (
          <select
            aria-label="Question language"
            value={lang}
            disabled={listening}
            onChange={(e) => setLang(e.target.value)}
          >
            <option value="en">English</option>
            <option value="hi">हिन्दी</option>
            <option value="mix">Hinglish</option>
          </select>
        )}
        <h2>{prompt}</h2>
        {!result ? (
          <>
            <div className="row">
              {window.speechSynthesis && (
                <button
                  className="text-btn"
                  onClick={() => {
                    stop()
                    speechSynthesis.cancel()
                    const u = new SpeechSynthesisUtterance(prompt)
                    u.lang = lang === 'en' ? 'en-IN' : 'hi-IN'
                    speechSynthesis.speak(u)
                  }}
                >
                  <Volume2 size={18} />
                  Read aloud
                </button>
              )}
              <button className="text-btn" onClick={() => tick(seconds ? null : 60)}>
                <Clock size={17} />
                {seconds
                  ? 'Stop · ' + seconds + 's'
                  : seconds === 0
                    ? 'Time up · Restart'
                    : 'Start timer'}
              </button>
            </div>
            <textarea
              aria-label="Your answer"
              rows="6"
              maxLength={5000}
              value={text}
              placeholder={lang === 'hi' ? 'अपना उत्तर यहाँ लिखें…' : 'Speak or type your answer here…'}
              onChange={(e) => setText(e.target.value)}
            />
            <small>
              Your browser may send speech to its transcription service. Edit the transcript before
              checking.
            </small>
            {error && (
              <p role="alert" className="error">
                {error}
              </p>
            )}
            <div className="row">
              <button className="btn primary" onClick={submit}>
                Check answer <ChevronRight size={17} />
              </button>
              <button className="btn" onClick={listening ? stop : speak}>
                <Mic size={17} />
                {listening ? 'Stop listening' : 'Speak'}
              </button>
            </div>
          </>
        ) : (
          <>
            <strong role="status">
              {previous && previous.count + ' → '}
              {result.count} / {result.items.length} cues found
            </strong>
            <small>
              Approximate keyword check. Verify the reasoning yourself, especially for
              mixed-language answers.
            </small>
            {result.items.map((item, i) => (
              <div key={item.label}>
                <strong>
                  {item.quote ? '✓ ' : ''}
                  {item.label}
                  {previous &&
                    Boolean(item.quote) !== Boolean(previous.items[i].quote) &&
                    (item.quote ? ' · Added' : ' · Revisit')}
                </strong>
                <p>
                  {item.quote
                    ? '“' + item.quote + '”'
                    : lang === 'hi'
                      ? guidance[hr.indexOf(q)]?.[i] || item.fix
                      : lang === 'mix'
                        ? mixed[hr.indexOf(q)]?.[i] || item.fix
                        : item.fix}
                </p>
              </div>
            ))}
            <div className="hint">
              {result.coach.words} words · {result.coach.fillers.length} possible fillers{' '}
              {result.coach.fillers.join(', ')}
              {spoken > 0 && (
                <p>
                  {result.coach.wpm ? result.coach.wpm + ' estimated WPM · ' : ''}
                  {pauses.current} long transcript gaps. Edits and recognition delays affect
                  estimates.
                </p>
              )}
              {result.coach.suggestions.map((s) => (
                <p key={s}>{s}</p>
              ))}
            </div>
            <details>
              <summary>Your answer</summary>
              <p>{text}</p>
            </details>
            {previous && (
              <section>
                <h3>Compare attempts</h3>
                <div className="pair">
                  {[previous, result].map((item, i) => (
                    <div className="hint" key={i}>
                      <strong>
                        {i ? 'Now' : 'Before'} · {label[item.lang]}
                      </strong>
                      <p>{item.text}</p>
                      <small>
                        {item.count}/{item.items.length} cues · {item.coach.words} words ·{' '}
                        {item.coach.fillers.length} possible fillers
                      </small>
                    </div>
                  ))}
                </div>
                <p>
                  {result.items.find((x) => !x.quote)?.fix ||
                    'Keep all the cues and make your example more specific.'}
                </p>
              </section>
            )}
            <div className="row">
              {q.hi && lang !== 'en' && (
                <button className="btn primary" onClick={() => retry('en')}>
                  Retry in English
                </button>
              )}
              <button className="btn" onClick={() => retry(lang)}>
                Try again
              </button>
              {next ? (
                <button className="btn" onClick={() => next(result.count)}>
                  {position === 5 ? 'See round summary' : 'Next HR question'}
                </button>
              ) : (
                <a
                  href={
                    '/?round=' +
                    (q.skill === 'hr' ? 'screen' : 'technical') +
                    '&skill=' +
                    q.skill +
                    '#practice'
                  }
                >
                  Start a full mock
                </a>
              )}
              <Share
                path={practice(q.id)}
                text={
                  q.topic +
                  ' · ' +
                  result.count +
                  '/' +
                  result.items.length +
                  ' practice cues. Try it too!'
                }
                label="Share result"
              />
            </div>
          </>
        )}
      </section>
      <aside className="sheet">
        <h3>Study notes</h3>
        {previous && !result && (
          <div className="hint">
            <strong>First draft · {label[previous.lang]}</strong>
            <p>{previous.text}</p>
            {previous.items
              .filter((item) => !item.quote)
              .map((item) => (
                <p key={item.label}>{item.fix}</p>
              ))}
          </div>
        )}
        {language && (
          <p>
            Start in Hindi or Hinglish. Check your answer, then retry in English and compare both
            drafts.
          </p>
        )}
        <details key={result ? 'review' : 'study'} open={!!result}>
          <summary>
            {q.exampleHi
              ? 'Examples in English and Hinglish'
              : q.example
                ? 'Example in English'
                : 'Answer guide'}
          </summary>
          {q.example && <p>{q.example}</p>}
          {q.exampleHi && (
            <p>
              <b>Hinglish</b> · {q.exampleHi}
            </p>
          )}
          <ul>
            {q.concepts.map((c) => (
              <li key={c.label}>{c.fix}</li>
            ))}
          </ul>
          {q.stretch && <p>{q.stretch}</p>}
          <AnswerSource id={q.id} />
        </details>
        <p>Use a real example. Explain what changed and how you checked it.</p>
        <Share path={practice(q.id)} />
        <Camera />
        <a href="/interview-planner">{stats().streak} day streak · See your plan →</a>
      </aside>
    </div>
  )
}
