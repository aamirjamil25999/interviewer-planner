import MockTests from '../prep/MockTests'
import { useEffect, useRef, useState } from 'react'
import { getInterview, submitAnswer } from '../api'
import { SKILL_LABELS } from '../meta'

function Speech() {
  return window.SpeechRecognition || window.webkitSpeechRecognition || null
}

export default function Live({ initial, interviewId, onDone, onQuit }) {
  const [interview, setInterview] = useState(initial)
  const [error, setError] = useState('')
  const [answer, setAnswer] = useState('')
  const [interim, setInterim] = useState('')
  const [listening, setListening] = useState(false)
  const [busy, setBusy] = useState(false)
  const [review, setReview] = useState(null)
  const [seconds, setSeconds] = useState(0)
  const [speaking, setSpeaking] = useState(false)
  const listenRef = useRef(false)
  const recRef = useRef(null)
  const answerRef = useRef('')
  const committedRef = useRef('')
  const draftRef = useRef('')

  const question = interview?.questions.find((item) => !item.answer)
  const answered = interview?.questions.filter((item) => item.answer).length || 0
  const onDoneRef = useRef(onDone)
  onDoneRef.current = onDone

  useEffect(() => {
    answerRef.current = answer
  }, [answer])

  useEffect(() => {
    if (!interviewId || initial) return
    getInterview(interviewId)
      .then((data) => {
        setInterview(data)
        if (data.status === 'completed') onDoneRef.current()
      })
      .catch((err) => setError(err.message))
  }, [interviewId])

  useEffect(() => {
    if (review) return
    setAnswer('')
    setInterim('')
    setSeconds(0)
    committedRef.current = ''
    draftRef.current = ''
    stopMic()
  }, [question?.id, review])

  useEffect(() => {
    if (!question || review) return undefined
    const timer = setInterval(() => setSeconds((value) => value + 1), 1000)
    return () => clearInterval(timer)
  }, [question?.id, review])

  useEffect(() => () => {
    stopMic()
    window.speechSynthesis?.cancel()
  }, [])

  function hearQuestion(prompt) {
    const synth = window.speechSynthesis
    if (!synth || !prompt) {
      setError('This browser cannot read the question aloud. Read it on the page.')
      return
    }
    if (speaking) {
      synth.cancel()
      setSpeaking(false)
      return
    }
    stopMic()
    synth.cancel()
    const utterance = new SpeechSynthesisUtterance(prompt)
    utterance.lang = 'en-US'
    utterance.onend = () => setSpeaking(false)
    utterance.onerror = () => setSpeaking(false)
    setSpeaking(true)
    synth.speak(utterance)
  }

  function stopMic() {
    listenRef.current = false
    setListening(false)
    const rec = recRef.current
    if (rec) {
      rec.onend = null
      try {
        rec.stop()
      } catch {
        /* already stopped */
      }
    }
  }

  function startMic() {
    const Ctor = Speech()
    if (!Ctor) {
      setError('This browser cannot hear speech. Use Chrome, or type the answer.')
      return
    }
    setError('')
    const rec = new Ctor()
    rec.lang = 'en-IN'
    rec.continuous = true
    rec.interimResults = true
    rec.onresult = (event) => {
      let finalText = ''
      let live = ''
      for (let i = 0; i < event.results.length; i += 1) {
        const piece = event.results[i][0].transcript
        if (event.results[i].isFinal) finalText += `${piece} `
        else live += piece
      }
      const combined = `${committedRef.current} ${finalText}`.replace(/\s+/g, ' ').trim()
      draftRef.current = combined
      setAnswer(combined)
      setInterim(live)
    }
    rec.onerror = () => {
      setError('The microphone did not start. Allow the microphone, or type the answer.')
      stopMic()
    }
    rec.onend = () => {
      committedRef.current = draftRef.current || committedRef.current
      if (listenRef.current) {
        try {
          rec.start()
        } catch {
          stopMic()
        }
      }
    }
    recRef.current = rec
    committedRef.current = answerRef.current
    draftRef.current = answerRef.current
    listenRef.current = true
    setListening(true)
    rec.start()
  }

  async function submit(event) {
    event?.preventDefault()
    if (!question) return
    const spoken = `${answer} ${interim}`.replace(/\s+/g, ' ').trim()
    if (spoken.length < 2) {
      setError('Say or type an answer before you submit.')
      return
    }
    setBusy(true)
    setError('')
    stopMic()
    window.speechSynthesis?.cancel()
    setSpeaking(false)
    try {
      const next = await submitAnswer(interview.id, question.id, spoken)
      setInterview(next)
      setReview(next.questions.find((item) => item.id === question.id) || null)
      setAnswer('')
      setInterim('')
    } catch (err) {
      setError(err.message)
    } finally {
      setBusy(false)
    }
  }

  async function markUnknown() {
    if (!question || busy) return
    setBusy(true)
    setError('')
    stopMic()
    window.speechSynthesis?.cancel()
    setSpeaking(false)
    try {
      const next = await submitAnswer(interview.id, question.id, '', { unknown: true })
      setInterview(next)
      setReview(next.questions.find((item) => item.id === question.id) || null)
      setAnswer('')
      setInterim('')
    } catch (err) {
      setError(err.message)
    } finally {
      setBusy(false)
    }
  }

  if (!interview) {
    return (
      <main className="wrap">
        <p>{error || 'Opening the interview…'}</p>
      </main>
    )
  }

  const shown = review || question
  if (!shown) {
    return (
      <main className="wrap">
        <p>Every answer is saved.</p>
        <button className="btn primary" type="button" onClick={onDone}>
          Open the report
        </button>
      </main>
    )
  }

  const coding = interview.round === 'coding' && !shown.isFollowUp
  const aimSeconds = coding
    ? interview.level === 'beginner'
      ? 240
      : interview.level === 'advanced'
        ? 480
        : 360
    : interview.level === 'beginner'
      ? 90
      : interview.level === 'advanced'
        ? 180
        : 120
  const aimLabel = `${String(Math.floor(aimSeconds / 60)).padStart(2, '0')}:${String(aimSeconds % 60).padStart(2, '0')}`
  const clock = `${String(Math.floor(seconds / 60)).padStart(2, '0')}:${String(seconds % 60).padStart(2, '0')}`
  const answeredCount = interview.questions.filter((item) => item.answer).length
  const progress = Math.round((answeredCount / interview.questions.length) * 100)

  return (
    <main className="wrap live">
      <div className="live-meta">
        <span>
          Question {shown.position} / {interview.questions.length}
        </span>
        <span>{SKILL_LABELS[shown.skill] || shown.skill}</span>
        <span>{shown.topic}</span>
        <span className={seconds > aimSeconds ? 'clock over' : 'clock'}>{clock}</span>
        <span>Aim {aimLabel}</span>
        <span>{interview.overallScore == null ? 'Score —' : `Running ${interview.overallScore}`}</span>
      </div>
      <div className="progress-track" aria-hidden="true">
        <div className="progress-fill" style={{ width: `${progress}%` }} />
      </div>
      <p className="context">
        {interview.candidateName} · {interview.role} · {interview.round || 'technical'} · {interview.experienceYears} yr · {interview.goal}
        {interview.company ? ` · ${interview.company}` : ''} · {interview.domain}
      </p>
      <article className="prompt">
        <div className="prompt-head">
          <h1>{shown.prompt}</h1>
          {!review && (
            <button className="btn" type="button" onClick={() => hearQuestion(shown.prompt)}>
              {speaking ? 'Stop' : 'Hear this'}
            </button>
          )}
        </div>
        {!review && shown.hint && <p className="hint">{shown.hint}</p>}
      </article>
      {review?.feedback ? (
        <section className="review">
          <p className="review-score">
            <strong>{review.score}/10</strong>
            <span>{review.feedback.band || 'Score'}</span>
          </p>
          <p>{review.feedback.note}</p>
          {!!review.feedback.gaps?.length && (
            <div>
              <p className="answer-label">Missed</p>
              <ul>
                {review.feedback.gaps.map((gap) => (
                  <li key={gap.topic}>
                    <strong>{gap.topic}. </strong>
                    {gap.fix}
                  </li>
                ))}
              </ul>
            </div>
          )}
          {!!review.feedback.strengths?.length && (
            <p>
              <strong>Matched: </strong>
              {review.feedback.strengths.join(' · ')}
            </p>
          )}
          {review.feedback.star && (
            <p>
              <strong>STAR: </strong>
              {['situation', 'task', 'action', 'result']
                .filter((part) => review.feedback.star[part])
                .join(', ') || 'none yet'}
              {review.feedback.star.hasNumber ? '' : '. Add a number to the result.'}
            </p>
          )}
          {review.feedback.modelAnswer && (
            <div>
              <p className="answer-label">
                {interview.round === 'coding' && !review.isFollowUp
                  ? 'A version that covers the points'
                  : 'Next time, say it like this'}
              </p>
              <p className={interview.round === 'coding' && !review.isFollowUp ? 'answer code' : 'answer'}>
                {review.feedback.modelAnswer}
              </p>
            </div>
          )}
          {review.feedback.nextStep && (
            <p>
              <strong>Next time: </strong>
              {review.feedback.nextStep}
            </p>
          )}
          <div className="actions">
            <button
              className="btn primary"
              type="button"
              onClick={() => (interview.status === 'completed' ? onDone() : setReview(null))}
            >
              {interview.status === 'completed'
                ? 'Open the report'
                : interview.questions.find((item) => !item.answer)?.isFollowUp
                  ? 'Follow-up on this answer'
                  : 'Next question'}
            </button>
            <button className="text-btn" type="button" onClick={onQuit}>
              Exit
            </button>
          </div>
        </section>
      ) : (
      <form onSubmit={submit}>
        <div className="mic-row">
          <button
            className={listening ? 'mic live-mic' : 'mic'}
            type="button"
            onClick={() => (listening ? stopMic() : startMic())}
          >
            {listening ? 'Stop' : 'Speak'}
          </button>
          <p>
            {listening
              ? 'Listening. Speak in English, then edit the text and submit.'
              : coding
                ? 'Type your function. Selected JavaScript questions include local tests. Tab inserts two spaces.'
                : 'Chrome will ask for microphone permission. You can also type the answer.'}
          </p>
        </div>
        {coding && <a href="/coding-practice" target="_blank" rel="noreferrer">Open multi-language coding lab ↗</a>}
        <textarea
          className={coding ? 'code' : undefined}
          rows={coding ? 12 : 8}
          spellCheck={coding ? false : undefined}
          value={interim ? `${answer} ${interim}`.trim() : answer}
          onKeyDown={(event) => {
            if (!coding || event.key !== 'Tab') return
            event.preventDefault()
            const el = event.target
            const start = el.selectionStart
            const end = el.selectionEnd
            const next = `${answer.slice(0, start)}  ${answer.slice(end)}`
            setAnswer(next)
            requestAnimationFrame(() => {
              el.selectionStart = start + 2
              el.selectionEnd = start + 2
            })
          }}
          onChange={(event) => {
            stopMic()
            setInterim('')
            setAnswer(event.target.value)
          }}
          placeholder={coding ? 'Write the function here.' : 'The transcript appears here. You can also type.'}
        />
        {coding && <MockTests key={shown.id} prompt={shown.prompt} code={answer}/>}
        {error && <p className="error">{error}</p>}
        <div className="actions">
          <button className="btn primary" type="submit" disabled={busy}>
            {busy ? 'Scoring…' : 'Submit answer'}
          </button>
          <button className="btn" type="button" onClick={markUnknown} disabled={busy}>
            I don't know
          </button>
          <button className="text-btn" type="button" onClick={onQuit}>
            Exit
          </button>
        </div>
      </form>
      )}
      <p className="fine">
        {answered === 0
          ? 'Submit an answer to see the score before the next question.'
          : `${answered} ${answered === 1 ? 'answer' : 'answers'} scored. The full report opens at the end.`}
      </p>
    </main>
  )
}
