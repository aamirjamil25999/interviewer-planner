import { useState, useEffect, useRef, useCallback } from 'react'
import { ArrowRight, CalendarDays, Clock3, Copy, LockKeyhole, Share2, Trophy } from 'lucide-react'
import { request } from '../api.js'
import { track } from '../prep/tracking'
import { referralURL } from './referral.js'
import { dayInIndia, localRound, localGrade } from './contestData.mjs'
import { loadRounds, matchFromLink, updateJournal } from './dailyProgress.mjs'
import { DailyLog, DailyFeedback } from './DailyFeedback'
import './contest.css'

const dateStamp = (ms) =>
  new Date(ms).toLocaleDateString('en-IN', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
    timeZone: 'Asia/Kolkata',
  })
const clock = (ms) => {
  const s = Math.max(0, Math.ceil(ms / 1000))
  return Math.floor(s / 60) + ':' + String(s % 60).padStart(2, '0')
}
function Score({ title, date, score, total, path }) {
  const [message, set] = useState('')
  const label =
    'I scored ' +
    score +
    '/' +
    total +
    ' in the ' +
    title +
    ' on InterviewPlanner (' +
    date +
    '). Try it too!'
  const url = referralURL(path)
  const text = label + ' ' + url
  async function share(native) {
    set('')
    try {
      if (native) {
        await navigator.share({ text: label, url })
        track('share_opened')
      } else {
        await navigator.clipboard.writeText(text)
        track('link_copied')
        set('Copied score and challenge link.')
      }
    } catch (e) {
      if (e.name !== 'AbortError') set(text)
    }
  }
  return (
    <section className="la-card">
      <div className="gc-score">
        <div>
          <small>InterviewPlanner · {date}</small>
          <h2>{title}</h2>
        </div>
        <strong>
          {score} / {total}
        </strong>
      </div>
      <p>Share your score, date and an invitation link. Your answers stay out of the message.</p>
      <div className="la-row">
        <button onClick={() => share(false)}>
          <Copy size={16} /> Copy score
        </button>
        {typeof navigator.share === 'function' && (
          <button onClick={() => share(true)}>
            <Share2 size={16} /> Share
          </button>
        )}
        <a target="_blank" rel="noreferrer" href={'https://wa.me/?text=' + encodeURIComponent(text)}>
          Share on WhatsApp ↗
        </a>
      </div>
      {message && <p role="status">{message}</p>}
    </section>
  )
}
function Review({ items }) {
  return (
    <section className="la-list">
      <h2>Answer review</h2>
      {items.map(({ prompt, ok, right, why }, i) => (
        <section key={i}>
          <small>
            {i + 1} of {items.length} · {ok ? 'Correct' : ok === false ? 'Revise' : 'No entry'}
          </small>
          <h3>{prompt}</h3>
          <strong>{right}</strong>
          <p>{why}</p>
        </section>
      ))}
    </section>
  )
}

function Quiz({ questions, deadline, busy, onFinish, drift = 0 }) {
  const [picks, select] = useState(() => questions.map(() => -1))
  const [i, go] = useState(0)
  const [now, setNow] = useState(Date.now)
  const sent = useRef(false)
  useEffect(() => {
    if (!deadline) return
    const tick = () => setNow(Date.now())
    const timer = setInterval(tick, 350)
    document.addEventListener('visibilitychange', tick)
    return () => {
      clearInterval(timer)
      document.removeEventListener('visibilitychange', tick)
    }
  }, [deadline])
  const left = deadline - now - drift
  useEffect(() => {
    if (deadline && left <= 4000 && left > 0 && !busy && !sent.current) {
      sent.current = true
      onFinish(picks)
    }
  }, [left, busy, deadline, onFinish, picks])
  const answered = picks.filter((n) => n !== -1).length
  const q = questions[i]
  const locked = busy || (left <= 0 && !!deadline)
  return (
    <section className="la-card">
      <div className="la-row space">
        <strong>
          Question {i + 1} of {questions.length}
        </strong>
        {deadline ? (
          <span className="gc-timer" role="timer">
            <Clock3 size={17} />
            {clock(left)}
          </span>
        ) : (
          <small>{answered} answered</small>
        )}
      </div>
      <progress
        className="gc-progress"
        aria-label="Questions answered"
        value={answered}
        max={questions.length}
      />
      <h2 aria-live="polite">{q.prompt}</h2>
      <div className="la-choice gc-choices">
        {q.options.map((item, n) => (
          <button
            key={item}
            aria-pressed={picks[i] === n}
            disabled={locked}
            onClick={() => select(picks.map((v, k) => (k === i ? n : v)))}
          >
            <span className="gc-key">{'ABC'[n]}</span>
            {item}
          </button>
        ))}
      </div>
      <div className="la-row space">
        <button onClick={() => go(i - 1)} disabled={!i || locked}>
          Back
        </button>
        {i + 1 < questions.length ? (
          <button className="la-btn" onClick={() => go(i + 1)} disabled={locked}>
            Next <ArrowRight size={15} />
          </button>
        ) : null}
      </div>
      {deadline ? (
        <p>
          <small>
            {answered} of 5 answered. Submit early. An automatic submission is attempted with four
            seconds left. Late or offline entries cannot be scored. Refreshing clears your choices.
          </small>
        </p>
      ) : null}
      {deadline || i === questions.length - 1 ? (
        <button
          className="la-btn"
          disabled={locked || (deadline ? !answered : answered < questions.length)}
          onClick={() => onFinish(picks)}
        >
          {busy ? 'Saving…' : deadline ? 'Submit ' + answered + ' of 5 answers' : 'Check my answers'}
        </button>
      ) : null}
      {!deadline && i === questions.length - 1 && answered < questions.length ? (
        <p>Choose one answer for every question to check your score.</p>
      ) : null}
    </section>
  )
}

function Practice({ day, warmup, match, replay }) {
  const [rows, store] = useState(() => (warmup || replay ? null : loadRounds(day)))
  const [error, warn] = useState('')
  const [lang, set] = useState(false)
  const [result, finish] = useState(null)
  const [{ hr, questions }] = useState(() => localRound(day, warmup))
  const focus = useRef()
  const once = useRef(false)
  useEffect(() => {
    if (result) focus.current?.focus()
  }, [result])
  function grade(picks) {
    const graded = localGrade(questions, picks)
    finish(graded)
    if (!warmup && !replay && rows && loadRounds(day) && dayInIndia(Date.now()) === day) {
      try {
        store(updateJournal(day, graded))
        warn('')
      } catch {
        warn('Daily score could not be saved on this device.')
      }
    }
    if (!warmup && !replay && !once.current) {
      once.current = true
      track('daily_interview_done')
    }
  }
  const date = dateStamp(day * 86400000)
  return (
    <>
      {match && (
        <div className="la-card">
          <strong>Friend challenge · {match.score}/5</strong>
          <p>Try the same questions from {date}. Scores are self-reported.</p>
          {replay && (
            <a href="/daily-interview">This replay won’t extend your streak. Try today’s round →</a>
          )}
        </div>
      )}
      {!warmup && (
        <section className="la-card">
          <div className="la-row space">
            <strong>
              {date} · {hr.topic}
            </strong>
            <button onClick={() => set(!lang)}>
              {lang ? 'Switch to English' : 'Switch to Hinglish'}
            </button>
          </div>
          <h2>{lang ? hr.mix : hr.prompt}</h2>
          <p>
            Answer aloud in one minute. No recording. The five questions below count towards your score.
          </p>
          <details>
            <summary>See an example and check your answer</summary>
            <p>{lang ? hr.exampleHi : hr.example}</p>
            {hr.concepts.map(({ label, fix }) => (
              <label key={label}>
                <input type="checkbox" />
                {fix}
              </label>
            ))}
            <p>Follow-up · {hr.stretch}</p>
          </details>
        </section>
      )}
      {result ? (
        <div ref={focus} className="gc-scores" tabIndex={-1}>
          {warmup ? (
            <Score
              title="contest warm-up"
              date={date}
              score={result.score}
              total={questions.length}
              path="/live-contest"
            />
          ) : (
            <DailyFeedback result={result} rows={rows} day={day} match={match} questions={questions} />
          )}
          <div className="la-row">
            <button onClick={() => finish(null)}>Retry for practice</button>
            <a href={warmup ? '/daily-interview' : '/live-contest'}>
              {warmup ? 'Daily challenge' : 'Saturday contest'} →
            </a>
          </div>
          <Review items={result.review} />
        </div>
      ) : (
        <Quiz questions={questions} onFinish={grade} />
      )}
      {!warmup && !replay && (
        <DailyLog day={day} rows={rows} onChange={store} result={result} error={error} onError={warn} />
      )}
      <p>
        <small>
          {warmup
            ? 'Unranked practice. These questions are separate from the live round. Scores stay in this tab.'
            : 'A new set appears at midnight IST. Questions can repeat. Answers stay in this tab.'}
        </small>
      </p>
    </>
  )
}
function Daily({ warmup = false }) {
  const [day, change] = useState(() => dayInIndia(Date.now()))
  const [hash, setHash] = useState(location.hash)
  const match = !warmup && matchFromLink(hash, day)
  useEffect(() => {
    const tick = () => change(dayInIndia(Date.now()))
    const timer = setInterval(tick, 15000)
    const refresh = () => setHash(location.hash)
    window.addEventListener('hashchange', refresh)
    document.addEventListener('visibilitychange', tick)
    return () => {
      clearInterval(timer)
      window.removeEventListener('hashchange', refresh)
      document.removeEventListener('visibilitychange', tick)
    }
  }, [])
  return (
    <>
      {!warmup && hash.startsWith('#round=') && !match && (
        <p role="status">This invitation expired or is incomplete. Here is today’s set.</p>
      )}
      <Practice
        key={day + '-' + hash}
        day={match?.day ?? day}
        match={match}
        warmup={warmup}
        replay={match && match.day !== day}
      />
    </>
  )
}
function Board({ data }) {
  return (
    <section className="la-card">
      <div className="la-row">
        <Trophy size={21} />
        <strong>{dateStamp(data.opens)} · Top 50 public scores</strong>
      </div>
      {data.board.length ? (
        <ol className="gc-board" aria-label="Leaderboard">
          {data.board.map(({ alias, score }, i, rows) => (
            <li key={alias}>
              <span>#{rows.findIndex((r) => r.score === score) + 1}</span>
              <strong>{alias}</strong>
              <span>{score}/5</span>
            </li>
          ))}
        </ol>
      ) : (
        <p>No scores have been shared yet.</p>
      )}
      <small>
        Only opted-in entries appear. Equal scores share a rank. Each Saturday at 7 pm IST a fresh board
        opens.
      </small>
    </section>
  )
}

function Saturday({ login }) {
  const [state, update] = useState(null)
  const [busy, setBusy] = useState(false)
  const [error, warn] = useState('')
  const [warmup, toggle] = useState(false)
  const [now, setNow] = useState(Date.now)
  const sequence = useRef(0)
  const posting = useRef(false)
  const send = useCallback(async (payload) => {
    if (posting.current) return
    const id = ++sequence.current
    if (payload) {
      posting.current = true
      setBusy(true)
    }
    warn('')
    try {
      const body = await request(
        '/api/live-contest',
        payload ? { method: 'POST', body: JSON.stringify(payload) } : undefined,
      )
      if (id !== sequence.current) return
      update({ data: body, drift: body.now - Date.now() })
      setNow(Date.now())
      if (payload?.action === 'finish' && body.result) track('live_contest_done')
    } catch (e) {
      if (sequence.current === id) warn(e.message)
    } finally {
      if (payload) {
        posting.current = false
        setBusy(false)
      }
    }
  }, [])
  const data = state?.data
  useEffect(() => {
    send()
    const sync = () => {
      if (!document.hidden) send()
    }
    document.addEventListener('visibilitychange', sync)
    const tick = setInterval(() => setNow(Date.now()), 1000)
    return () => {
      sequence.current++
      clearInterval(tick)
      document.removeEventListener('visibilitychange', sync)
    }
  }, [send])
  const at = now + (state?.drift || 0)
  const target = data?.active?.deadline || (data?.live ? data.closes : data?.next)
  const ended = at >= target
  useEffect(() => {
    if (ended && !busy && !error && !document.hidden) send()
  }, [ended, busy, error, send])
  useEffect(() => {
    if (!data?.live || data.active) return
    const timer = setInterval(() => {
      if (!document.hidden) send()
    }, 45000)
    return () => clearInterval(timer)
  }, [!!data?.live, !!data?.active, send])
  function act(action, extra = {}) {
    return send({ guard: data.guard, edition: data.number, action, ...extra })
  }
  const live = data?.live
  const result = data?.result
  return (
    <>
      {error && (
        <p role="alert">
          {error}{' '}
          <button disabled={busy} onClick={() => send()}>
            Refresh contest
          </button>
        </p>
      )}
      {!state && !error && <p className="la-wait" role="status">Loading the weekly board…</p>}
      {data && (
        <>
          {data.temporary && <p>Preview scores may reset.</p>}
          {data.active ? (
            <Quiz
              key={data.guard + data.number}
              questions={data.active.questions}
              deadline={data.active.deadline}
              drift={state.drift}
              busy={busy}
              onFinish={(answers) => act('finish', { answers })}
            />
          ) : (
            <>
              <section className="la-card">
                <div className="la-row space">
                  <div className="gc-timer">
                    <CalendarDays size={19} />
                    {dateStamp(live ? data.opens : data.next)} · 7–8 pm IST
                  </div>
                  <button onClick={() => send()} disabled={busy}>
                    Refresh board
                  </button>
                </div>
                <h2>
                  {live
                    ? 'Live now · ' + clock(data.closes - at) + ' left to close'
                    : 'Next Saturday round'}
                </h2>
                <p>
                  Five questions. One entry per account. Your time is the shorter of five minutes and the
                  time left before 8 pm IST. A new entry next week replaces this week’s result.
                </p>
                {data.expired && (
                  <p>
                    Time expired before a score was saved for {dateStamp(data.opens)}. Try the warm-up
                    below.
                  </p>
                )}
                {live && data.signedIn && !result && !data.expired && (
                  <button
                    className="la-btn"
                    disabled={busy || data.closes - at < 5000}
                    onClick={() => act('start')}
                  >
                    Start timed entry
                  </button>
                )}
                {!data.signedIn && (
                  <button className="la-btn" onClick={login}>
                    Log in for ranked practice
                  </button>
                )}
              </section>
              {result && (
                <>
                  <Score
                    title="Saturday interview contest"
                    date={dateStamp(data.opens)}
                    score={result.score}
                    total={5}
                    path="/live-contest"
                  />
                  <div className="la-feature">
                    <strong>
                      {result.published ? 'Shared' : 'Private'} · {result.alias} · {result.score}/5
                    </strong>
                    <p>
                      {result.published
                        ? 'Your generated alias and score are eligible for the public board.'
                        : 'Only publish if you want this generated alias and score on the public board.'}{' '}
                      {live ? 'Answers unlock at 8 pm IST.' : ''}
                    </p>
                    <button
                      disabled={busy}
                      onClick={() => act('visibility', { publish: !result.published })}
                    >
                      {result.published ? 'Remove from public board' : 'Publish alias and score'}
                    </button>
                  </div>
                </>
              )}
              {data.review && (
                <details>
                  <summary>Review this week’s answers</summary>
                  <Review items={data.review} />
                </details>
              )}
              <Board data={data} />
            </>
          )}
        </>
      )}
      {!data?.active && (
        <div className="gc-warm">
          <button className="la-btn" aria-expanded={warmup} onClick={() => toggle(!warmup)}>
            {warmup ? 'Close warm-up' : 'Try five practice questions'}
          </button>
          <p>
            <LockKeyhole size={15} /> Free, unranked practice is available all week without login.
          </p>
          {warmup && <Daily warmup />}
        </div>
      )}
    </>
  )
}
export default function Contests({ slug, login }) {
  return slug === 'daily-interview' ? <Daily /> : <Saturday login={login} />
}
