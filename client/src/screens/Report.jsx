import { useEffect, useState } from 'react'
import { getInterview } from '../api'
import { SKILL_LABELS } from '../meta'
import Scorecard from '../prep/Scorecard'
import {record} from '../prep/logic'
import {findQuestion} from '../prep/catalog'
import { rememberOpenInterview, rememberProgress } from '../setupStore'

export default function Report({ interviewId, onHome, onRepeat }) {
  const [interview, setInterview] = useState(null)
  const [error, setError] = useState('')
  const [busy, setBusy] = useState('')

  useEffect(() => {
    if (!interviewId) return
    getInterview(interviewId)
      .then((data) => {
        setInterview(data)
        rememberProgress(data)
        if (data.status === 'completed') {
          if (localStorage.getItem('interviewer-planner-open')===data.id) {
            const weakest=[...data.questions].sort((a,b)=>a.score-b.score)[0]
            for (const q of data.questions) {
              if(!q.isFollowUp && findQuestion(q.templateId))record(q.templateId,Math.round(q.score*10),q.skill)
            }
            record('Mock · '+(weakest?.skill||'general'),Math.round(data.overallScore||0),weakest?.skill)
          }
          rememberOpenInterview('')
        }
      })
      .catch((err) => setError(err.message))
  }, [interviewId])

  if (!interview) {
    return (
      <main className="wrap">
        <p>{error || 'Building the report…'}</p>
      </main>
    )
  }

  const score = Math.round(interview.overallScore || 0)
  const pending = interview.questions.some((question) => !question.answer)
  const weak = interview.questions.filter((question) => question.score != null && question.score < 5)
  const weakest = interview.questions
    .filter((question) => question.score != null)
    .sort((a, b) => a.score - b.score)[0]

  async function repeat(kind) {
    setBusy(kind)
    setError('')
    try {
      await onRepeat(interview, kind)
    } catch (err) {
      setError(err.message)
    } finally {
      setBusy('')
    }
  }

  return (
    <main className="wrap">
      <section className="report-hero">
        <div>
          <p className="eyebrow">{interview.candidateName}</p>
          <h1>{interview.summary || 'Report'}</h1>
          <p className="lede">
            {interview.role} · {interview.round || 'technical'} · {interview.level} · {interview.experienceYears} years · {interview.goal}
            {interview.company ? ` · ${interview.company}` : ''} · {interview.domain}
          </p>
          {weakest && (
            <p className="next-step">
              Next: {SKILL_LABELS[weakest.skill] || weakest.skill}
              {weakest.topic ? ` · ${weakest.topic}` : ''}, you scored {weakest.score}.
            </p>
          )}
          <div className="actions">
            <button className="btn primary" type="button" onClick={() => repeat('same')} disabled={!!busy}>
              {busy === 'same' ? 'Building questions…' : 'Same profile, new questions'}
            </button>
            <button className="btn" type="button" onClick={() => repeat('weak')} disabled={!!busy || !weak.length}>
              {busy === 'weak' ? 'Building questions…' : 'Retry weak topics'}
            </button>
            <a className="btn" href="/mock-comparison">Compare my mocks</a>
            <button className="text-btn" type="button" onClick={onHome}>
              Home
            </button>
          </div>
          <p className="fine">
            {weak.length
              ? `${weak.length} ${weak.length === 1 ? 'question' : 'questions'} scored under 5. Retry uses those skills.`
              : 'No question scored under 5, so retry stays off.'}
          </p>
        </div>
        <div className="score-badge" style={{ '--p': score }}>
          <strong>{score}</strong>
          <span>/ 100</span>
        </div>
      </section>

      {!pending && <Scorecard score={score}/>}
      {error && <p className="error">{error}</p>}
      {pending && (
        <p className="error">This mock is still in progress. Scores below are only for the answers you gave.</p>
      )}

      <ol className="report-list">
        {interview.questions.map((question) => (
          <li key={question.id} className="report-card">
            <header>
              <span>
                {question.position}. {SKILL_LABELS[question.skill] || question.skill} · {question.topic}
              </span>
              <b>{question.score == null ? '—' : `${question.score}/10`}</b>
            </header>
            <p className="q">{question.prompt}</p>
            {question.answer ? (
              <>
                <p className="answer-label">Your answer</p>
                <p className={interview.round === 'coding' && !question.isFollowUp ? 'answer code' : 'answer'}>
                  {question.answer}
                </p>
                {question.feedback && (
                  <div className="feedback">
                    <p>{question.feedback.note}</p>
                    {!!question.feedback.strengths?.length && (
                      <p>
                        <strong>Matched: </strong>
                        {question.feedback.strengths.join(' · ')}
                      </p>
                    )}
                    {!!question.feedback.gaps?.length && (
                      <ul>
                        {question.feedback.gaps.map((gap) => (
                          <li key={gap.topic}>
                            <strong>{gap.topic}. </strong>
                            {gap.fix}
                          </li>
                        ))}
                      </ul>
                    )}
                    {question.feedback.star && (
                      <p>
                        <strong>STAR: </strong>
                        {['situation', 'task', 'action', 'result'].filter((part) => question.feedback.star[part]).join(', ') || 'none yet'}
                        {question.feedback.star.hasNumber ? '' : '. Add a number to the result.'}
                      </p>
                    )}
                    {question.feedback.modelAnswer && (
                      <>
                        <p className="answer-label">
                          {interview.round === 'coding' && !question.isFollowUp
                            ? 'A version that covers the points'
                            : 'Next time, say it like this'}
                        </p>
                        <p className={interview.round === 'coding' && !question.isFollowUp ? 'answer code' : 'answer'}>
                          {question.feedback.modelAnswer}
                        </p>
                      </>
                    )}
                    {question.feedback.nextStep && (
                      <p>
                        <strong>Also: </strong>
                        {question.feedback.nextStep}
                      </p>
                    )}
                  </div>
                )}
              </>
            ) : (
              <p className="muted">No answer yet.</p>
            )}
            <div className="refs">
              {question.refs.slice(0, 3).map((ref) => (
                <a key={ref.url} href={ref.url} target="_blank" rel="noreferrer">
                  {ref.site}
                </a>
              ))}
            </div>
          </li>
        ))}
      </ol>
    </main>
  )
}
