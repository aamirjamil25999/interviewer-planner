import { track as countPractice } from '../prep/tracking'
import { useEffect, useRef, useState } from 'react'
import { ArrowRight, Clock, Printer } from 'lucide-react'
import {
  rehearsalExamples,
  rehearsalCues,
  followUps,
  wordCount,
  remainingSeconds,
  compareCues,
} from './rehearsal.js'
import './rehearsal.css'

const blank = { text: '', checked: [], notes: {} }

function Draft({ draft, heading }) {
  return (
    <section className="rehearsal-draft">
      <h3>{heading}</h3>
      <small>
        {wordCount(draft.text)} words · {draft.seconds}s target ·{' '}
        {draft.elapsed == null ? 'Untimed' : draft.elapsed + 's on timer'}
      </small>
      <p>{draft.text}</p>
      <strong>My checks</strong>
      <p>{draft.checked.join(' · ') || 'None marked'}</p>
    </section>
  )
}

export default function Rehearsal({ slug }) {
  return <Session key={slug} slug={slug} />
}

function Session({ slug }) {
  const project = slug === 'project-viva-practice'
  const examples = rehearsalExamples[slug]
  const cues = rehearsalCues[slug]
  const questions = followUps[slug]
  const [track, setTrack] = useState(0)
  const [seconds, setSeconds] = useState(project ? 60 : 30)
  const [deadline, setDeadline] = useState(null)
  const [left, setLeft] = useState(seconds)
  const [draft, setDraft] = useState(blank)
  const [before, setBefore] = useState(null)
  const [review, setReview] = useState(false)
  const [title, brief, short, long] = examples[track]
  const answer = useRef()
  const report = useRef()
  const comparison = compareCues(cues, before?.checked ?? [], draft.checked)
  const running = deadline !== null
  const clockDone = left === 0
  useEffect(() => {
    if (!running) return
    function update() {
      const remaining = remainingSeconds(deadline, Date.now())
      setLeft(remaining)
      if (!remaining) setDeadline(null)
    }
    const interval = setInterval(update, 200)
    return () => clearInterval(interval)
  }, [deadline, running])

  useEffect(() => {
    if (review) report.current?.focus()
  }, [review])

  function resetClock(duration = seconds) {
    setDeadline(null)
    setSeconds(duration)
    setLeft(duration)
  }
  function toggleClock() {
    if (running) {
      setLeft(remainingSeconds(deadline, Date.now()))
      setDeadline(null)
    } else {
      setDeadline(Date.now() + left * 1000)
    }
  }
  function finish() {
    const remaining = running ? remainingSeconds(deadline, Date.now()) : left
    setDeadline(null)
    setLeft(remaining)
    setDraft({ ...draft, seconds, elapsed: remaining === seconds ? null : seconds - remaining })
    countPractice(before ? 'rehearsal_retry' : 'rehearsal_review')
    setReview(true)
  }
  function retry() {
    setBefore(draft)
    setDraft({ ...blank, text: draft.text })
    setReview(false)
    resetClock()
    requestAnimationFrame(() => answer.current?.focus())
  }
  function clear(nextTrack = track) {
    if (
      (before || draft.text.trim()) &&
      !window.confirm('Clear your rehearsal drafts and self-review notes?')
    )
      return
    setTrack(nextTrack)
    setDraft(blank)
    setBefore(null)
    setReview(false)
    resetClock()
  }
  function mark(label) {
    const checked = draft.checked.includes(label)
      ? draft.checked.filter((x) => x !== label)
      : [...draft.checked, label]
    setDraft({ ...draft, checked })
  }
  return (
    <div className="rehearsal">
      <div className="rehearsal-ui">
        <small>
          Private rehearsal · No microphone or upload. Your drafts and checks stay in this page
          until you clear or reload it.
        </small>
        {!review ? (
          <div className="split">
            <section className="sheet">
              <label>
                Practice background
                <select
                  value={track}
                  disabled={running || !!before}
                  onChange={(e) => clear(Number(e.target.value))}
                >
                  {examples.map(([name], i) => (
                    <option value={i} key={name}>
                      {name}
                    </option>
                  ))}
                </select>
              </label>
              <h2>{project ? 'Walk me through your project.' : 'Tell me about yourself.'}</h2>
              <p>{brief}</p>
              <div className="row" role="group" aria-label="Target length">
                {[30, 60].map((n) => (
                  <button
                    key={n}
                    className="btn"
                    disabled={running}
                    aria-pressed={seconds === n}
                    onClick={() => resetClock(n)}
                  >
                    {n} seconds
                  </button>
                ))}
              </div>
              <label>
                {before ? 'Revise your answer' : 'Your answer'}
                <textarea
                  ref={answer}
                  maxLength={3000}
                  rows={7}
                  autoComplete="off"
                  spellCheck={false}
                  placeholder={
                    project
                      ? 'Our users struggled with … I chose … because … I tested …'
                      : 'I’m studying … I worked on … I found … I’d like to …'
                  }
                  value={draft.text}
                  onChange={(e) => setDraft({ ...draft, text: e.target.value })}
                />
              </label>
              <small>
                {wordCount(draft.text)} words · Draft first, then practise aloud. You can also type
                what you said after the timer stops.
              </small>
              <div className="row rehearsal-clock">
                <strong role="timer" aria-label="Time remaining">
                  <Clock size={18} aria-hidden="true" />
                  {Math.floor(left / 60)}∶{String(left % 60).padStart(2, '0')}
                </strong>
                <button className="btn" disabled={clockDone} onClick={toggleClock}>
                  {running ? 'Pause' : left < seconds ? 'Resume' : 'Start timer'}
                </button>
                <button className="text-btn" onClick={() => resetClock()}>
                  Reset timer
                </button>
              </div>
              <span role="status">
                {clockDone ? 'Time’s up. Your draft is still editable.' : ''}
              </span>
              <div className="row">
                <button className="btn primary" disabled={!draft.text.trim()} onClick={finish}>
                  {before ? 'Compare attempts' : 'Review answer'}
                  <ArrowRight size={16} />
                </button>
                <button className="text-btn" onClick={() => clear()}>
                  Clear rehearsal
                </button>
              </div>
            </section>
            <aside className="sheet focus">
              {before && (
                <details>
                  <summary>Previous draft and checks</summary>
                  <Draft draft={before} heading="Previous attempt" />
                </details>
              )}
              <h2>{before ? 'Try this change' : 'What to include'}</h2>
              {before ? (
                <p>{compareCues(cues, [], before.checked).next}</p>
              ) : (
                <ul>
                  {cues.map(([label, question]) => (
                    <li key={label}>{question}</li>
                  ))}
                </ul>
              )}
              <details className="rehearsal-sample">
                <summary>Read a {seconds}-second example</summary>
                <p>{seconds === 30 ? short : long}</p>
                <small>
                  Fictional example. Timing varies by speaker. Replace the details with your own
                  experience.
                </small>
              </details>
              <strong>Follow-up to practise</strong>
              <p>{questions[track][1]}</p>
            </aside>
          </div>
        ) : (
          <>
            <div className="row between">
              <h2 ref={report} tabIndex={-1}>
                {before ? 'Compare your attempts' : 'Review your answer'}
              </h2>
              <button className="text-btn" onClick={() => setReview(false)}>
                Edit answer
              </button>
            </div>
            <div className={before ? 'pair' : 'rehearsal-single'}>
              {before && <Draft draft={before} heading="Before" />}
              <Draft draft={draft} heading={before ? 'After' : 'First attempt'} />
            </div>
            <div className="pair">
              <section className="sheet">
                <h3>Self-review</h3>
                <small>Tick only what you actually said. These are your own observations.</small>
                {cues.map(([label, question]) => (
                  <label key={label} className="tick">
                    <input
                      type="checkbox"
                      checked={draft.checked.includes(label)}
                      onChange={() => mark(label)}
                    />
                    {question}
                  </label>
                ))}
                <div className="rehearsal-feedback" role="status">
                  {before && (
                    <>
                      <p>
                        <strong>Added</strong> ·{' '}
                        {comparison.added.join(', ') || 'No new cues marked'}
                      </p>
                      <p>
                        <strong>Revisit</strong> ·{' '}
                        {comparison.revisit.join(', ') || 'No cues dropped'}
                      </p>
                    </>
                  )}
                  <p>{comparison.next}</p>
                </div>
              </section>
              <section className="sheet">
                <h3>Defend your answer</h3>
                <small>Optional follow-ups. Write one sentence for each.</small>
                {questions.map(([label, q]) => (
                  <label key={label}>
                    {q}
                    <textarea
                      rows={2}
                      spellCheck={false}
                      autoComplete="off"
                      maxLength={500}
                      value={draft.notes[label] || ''}
                      onChange={(e) =>
                        setDraft({ ...draft, notes: { ...draft.notes, [label]: e.target.value } })
                      }
                    />
                  </label>
                ))}
              </section>
            </div>
            <div className="row">
              <button className="btn primary" onClick={retry}>
                Retry with this draft
              </button>
              <button className="btn" onClick={() => window.print()}>
                <Printer size={16} />
                Print or save PDF
              </button>
              <button className="text-btn" onClick={() => clear()}>
                Clear rehearsal
              </button>
            </div>
            <small>
              Retry keeps the latest draft for comparison. Print first to keep older attempts and
              follow-up notes. Use a private printer or save to your device.
            </small>
          </>
        )}
        <nav className="row" aria-label="More practice">
          {project ? (
            <a href="/self-introduction-practice">Rehearse an introduction →</a>
          ) : (
            <a href="/project-viva-practice">Practise a project viva →</a>
          )}
          <a href="/interview-planner">Open the interview planner →</a>
        </nav>
      </div>
      {review && (
        <article className="printable rehearsal-print">
          <h2>
            {project ? 'Project viva' : 'Self-introduction'} · {title}
          </h2>
          <p>{brief}</p>
          {[before, draft].filter(Boolean).map((entry, i) => (
            <div key={i}>
              <Draft draft={entry} heading={before ? (i ? 'After' : 'Before') : 'My answer'} />
              {questions.map(
                ([label, q]) =>
                  entry.notes[label]?.trim() && (
                    <div key={label}>
                      <strong>{q}</strong>
                      <p>{entry.notes[label]}</p>
                    </div>
                  ),
              )}
            </div>
          ))}
          <p>Next practice · {comparison.next}</p>
        </article>
      )}
    </div>
  )
}
