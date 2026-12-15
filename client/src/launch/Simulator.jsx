import { useState, useEffect } from 'react'
import { companyGuides } from '../learn/paths'
import { scenarios, scenarioFor } from './scenarios.mjs'
import { result, record } from './logic.mjs'
import { track } from '../prep/tracking'
export function Simulate() {
  const [company, set] = useState(() => scenarioFor(new URLSearchParams(location.search).get('company')))
  function select(name) {
    const url = new URL(location.href)
    url.searchParams.set('company', name.toLowerCase())
    history.replaceState(history.state, '', url)
    set(name)
  }
  return (
    <>
      <p>
        Independent practice scenarios. These rounds and scores do not represent an employer’s current
        process or a selection decision.
      </p>
      <Round key={company} company={company} pick={select} />
    </>
  )
}
const names = ['Brief', 'Screening', 'Practical', 'Interview', 'Report']
function Round({ company, pick }) {
  const [focus, brief, a, b, prompt, keywords, sample] = scenarios[company]
  const [step, go] = useState(0),
    [end, time] = useState(0),
    [left, tick] = useState(0),
    [answers, choose] = useState({}),
    [work, draft] = useState(''),
    [hr, respond] = useState(''),
    [proof, mark] = useState([]),
    [message, notify] = useState('')
  const questions = [a, b],
    score = result(questions, answers)
  function next(n) {
    const limit = [0, 120, 240, 120, 0][n]
    if (n === 4) {
      track('simulation_finished')
      if (!record('sim-' + company, { skill: 'aptitude', score, total: 2 }))
        notify('Report is visible here, but could not be saved.')
    }
    go(n)
    time(limit ? Date.now() + limit * 1000 : 0)
    tick(limit)
  }
  useEffect(() => {
    if (!end) return
    const update = () => {
      const n = Math.max(0, Math.ceil((end - Date.now()) / 1000))
      tick(n)
      if (!n) clearInterval(id)
    }
    const id = setInterval(update, 300)
    return () => clearInterval(id)
  }, [end])
  const hits = keywords.filter((k) => work.toLowerCase().includes(k))
  return (
    <>
      <div className="la-row space">
        <strong>
          {company} · {focus}
        </strong>
        <small aria-live="polite">
          Stage {step + 1} / 5 · {names[step]}
        </small>
      </div>
      {(step === 0 || step === 4) && (
        <div className="la-row">
          <a href={'/' + companyGuides[company.toLowerCase()]}>Read the {company} guide →</a>
          <a href={'/company/' + company.toLowerCase()}>Practise four questions →</a>
        </div>
      )}
      <div className="la-card">
        {step === 0 ? (
          <>
            <label>
              Practice scenario
              <select value={company} onChange={(e) => pick(e.target.value)}>
                {Object.keys(scenarios).map((name) => (
                  <option key={name}>{name}</option>
                ))}
              </select>
            </label>
            <h2>{brief}</h2>
            <p>
              Two minutes of screening, four for a case and two for a behavioural answer. Each stage
              locks at zero. You choose when to continue.
            </p>
          </>
        ) : (
          <>
            {step < 4 && (
              <div className="la-row space">
                <h2>{names[step]}</h2>
                <span className="la-value" role="timer">
                  {left ? Math.floor(left / 60) + ':' + String(left % 60).padStart(2, '0') : 'Time up'}
                </span>
              </div>
            )}
            {step === 1 &&
              questions.map(([q, choices], i) => (
                <section key={q}>
                  <h3>{q}</h3>
                  <div className="la-choice">
                    {choices.map((o, j) => (
                      <button
                        key={o}
                        disabled={!left}
                        aria-pressed={answers[i] === j}
                        onClick={() => {
                          if (Date.now() < end) choose({ ...answers, [i]: j })
                        }}
                      >
                        {o}
                      </button>
                    ))}
                  </div>
                </section>
              ))}
            {step === 2 && (
              <>
                <p>{brief}</p>
                <label>
                  {prompt}
                  <textarea
                    disabled={!left}
                    value={work}
                    maxLength={2200}
                    rows={7}
                    onChange={(e) => {
                      if (Date.now() < end) draft(e.target.value)
                    }}
                  />
                </label>
              </>
            )}
            {step === 3 && (
              <>
                <label>
                  Describe a time you changed your approach after feedback. What was different
                  afterwards?
                  <textarea
                    disabled={!left}
                    rows={6}
                    maxLength={2200}
                    value={hr}
                    onChange={(e) => {
                      if (Date.now() < end) respond(e.target.value)
                    }}
                  />
                </label>
                {[
                  'I described the feedback',
                  'I explained my own change',
                  'I gave an observable outcome',
                ].map((k) => (
                  <label className="la-check" key={k}>
                    <input
                      type="checkbox"
                      disabled={!left}
                      checked={proof.includes(k)}
                      onChange={(e) =>
                        mark(e.target.checked ? [...proof, k] : proof.filter((t) => t !== k))
                      }
                    />
                    {k}
                  </label>
                ))}
              </>
            )}
            {step === 4 && (
              <>
                <h2>{company} practice report</h2>
                <p className="la-value">{score}/2 screening answers correct</p>
                {questions.map(([q, choices, answer, note], i) => (
                  <p key={q}>
                    <b>{q}</b>
                    <br />
                    Your answer · {choices[answers[i]] || 'Skipped'}
                    <br />
                    Correct · {choices[answer]}. {note}
                  </p>
                ))}
                <h3>{prompt}</h3>
                <p>{work || 'No practical answer recorded.'}</p>
                <p>Words detected · {hits.join(', ') || 'None'}. Compare the reasoning yourself.</p>
                <p className="la-feature">{sample}</p>
                <h3>Behavioural reflection · {proof.length}/3 self-checks</h3>
                <p>{hr || 'No interview answer recorded.'}</p>
                <small>Only screening counts as a scored quiz. Written responses stay in the tab.</small>
                <p role="status">{message}</p>
                <div className="la-row">
                  <button className="la-btn" onClick={() => window.print()}>
                    Print or save report
                  </button>
                  <a href="/prep-coach">Plan my next week →</a>
                  <a href="/virtual-interview">Record a better answer →</a>
                </div>
              </>
            )}
          </>
        )}
        <div className="la-row">
          {step < 4 && (
            <button className="la-btn" onClick={() => next(step + 1)}>
              {
                ['Start timed round', 'Continue to case', 'Continue to interview', 'Show my report'][
                  step
                ]
              }
            </button>
          )}
          {step > 0 && (
            <button
              onClick={() => {
                next(0)
                choose({})
                draft('')
                respond('')
                mark([])
                notify('')
              }}
            >
              Start over
            </button>
          )}
        </div>
      </div>
    </>
  )
}
