import { useState } from 'react'
import Queue from './Queue.jsx'
import { drills } from './challenges.mjs'
import { track } from '../prep/tracking'
import './exercises.css'

export default function Scenario({ topic }) {
  const { title, lab, cases } = drills[topic]
  const [i, select] = useState(0)
  const [answers, submit] = useState([])
  const [mix, switchLanguage] = useState(false)
  const { prompt, code, choices, correct, why, mix: hi, follow, source } = cases[i]
  const answered = answers[i] != null
  const total = answers.filter((x) => x != null).length
  const score = answers.reduce((n, v, j) => n + Number(v === cases[j].correct), 0)
  const next = cases.findIndex((_, n) => answers[n] == null)
  function choose(v) {
    if (answered) return
    const fresh = answers.slice()
    fresh[i] = v
    submit(fresh)
    track('guide_answered')
  }
  return (
    <section className="sheet rapid-case">
      <div className="row between">
        <h2>{title}</h2>
        <small>
          {score} correct · {total}/{cases.length} tried
        </small>
      </div>
      <div className="row">
        {cases.map((c, n) => (
          <button className="btn" key={c.prompt} aria-pressed={n === i} onClick={() => select(n)}>
            Case {n + 1}
            {answers[n] != null && (answers[n] === c.correct ? ' ✓' : ' · Review')}
          </button>
        ))}
      </div>
      <div aria-live="polite">
        <p>
          <strong>{prompt}</strong>
        </p>
        <pre>
          <code>{code}</code>
        </pre>
      </div>
      <div className="row" role="group" aria-label="Choose your prediction">
        {choices.map((text, n) => (
          <button
            key={text}
            className="btn"
            onClick={() => choose(n)}
            aria-pressed={n === answers[i]}
            disabled={answered}
          >
            {text}
          </button>
        ))}
      </div>
      {answered && (
        <div className="rapid-answer">
          <div className="row between">
            <strong role="status">
              {answers[i] === correct ? 'Correct' : 'Check the result'} · {choices[correct]}
            </strong>
            <button className="text-btn" onClick={() => switchLanguage(!mix)}>
              {mix ? 'Explain in English' : 'Explain in Hinglish'}
            </button>
          </div>
          <p lang={mix ? 'hi-Latn' : 'en'}>{mix ? hi : why}</p>
          <p>
            <b>Follow-up</b> · {follow}
          </p>
          {topic === 'react' && i === 0 && <Queue />}
          <div className="row between">
            <a href={source[1]} target="_blank" rel="noreferrer">
              {source[0]} ↗
            </a>
            {next >= 0 ? (
              <button className="btn primary" onClick={() => select(next)}>
                Next case →
              </button>
            ) : (
              <button
                className="btn"
                onClick={() => {
                  submit([])
                  select(0)
                }}
              >
                Try again
              </button>
            )}
          </div>
        </div>
      )}
      <a href={lab[0]}>{lab[1]} →</a>
    </section>
  )
}
