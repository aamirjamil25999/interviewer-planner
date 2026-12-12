import { useEffect, useState } from 'react'
import { sections, questionsFor, review } from './nqtQuestions'
import { problems } from './more'
import { Editor } from '../prep/Coding'
import { record } from '../prep/logic'
const all = sections.map((_, i) => i)
export default function Nqt() {
  const [topics, setTopics] = useState(all),
    [attempt, setAttempt] = useState(0),
    [end, setEnd] = useState(0),
    [now, setNow] = useState(Date.now)
  const [answers, select] = useState({}),
    [code, score] = useState(0),
    [report, setReport] = useState(null)
  const problem = problems[attempt ? 4 : 3].slice(1)
  function start(list, retry) {
    const t = Date.now()
    setTopics(list)
    setAttempt(retry)
    select({})
    score(0)
    setReport(null)
    setNow(t)
    setEnd(t + list.reduce((ms, id) => ms + (id === 4 ? 12 : 2) * 60000, 0))
    window.scrollTo(0, 0)
  }
  function finish() {
    const result = review(topics, attempt, answers, code)
    for (const row of result)
      record('NQT ' + sections[row.topic], row.score, row.topic === 4 ? 'dsa' : 'placement')
    setReport(result)
    setEnd(0)
    window.scrollTo(0, 0)
  }
  useEffect(() => {
    if (!end) return
    const timer = setInterval(() => setNow(Date.now()), 500)
    return () => clearInterval(timer)
  }, [end])
  useEffect(() => {
    if (end && now >= end) finish()
  }, [now, end])
  if (report) {
    const weak = report.filter((r) => r.score < 100).map((r) => r.topic)
    return (
      <section>
        <div className="sheet">
          <h2>
            {attempt ? 'Retest' : 'Practice'} score ·{' '}
            {Math.round(report.reduce((s, r) => s + r.score, 0) / report.length)}%
          </h2>
          <p>Each section counts equally. Skipped questions score zero.</p>
          <div className="row">
            {!attempt && weak.length > 0 && (
              <button className="btn primary" onClick={() => start(weak, 1)}>
                Retest weak topics · {weak.length}
              </button>
            )}
            <button className="btn" onClick={() => start(all, 0)}>
              Restart mock
            </button>
          </div>
        </div>
        {report.map(({ topic, items, score }) => (
          <article className="sheet" key={topic}>
            <h3>
              {sections[topic]} · {score}%
            </h3>
            {items.map((x) => (
              <div key={x.q}>
                <strong>
                  {x.correct ? '✓' : '×'} {x.q}
                </strong>
                <p>
                  Your answer · {x.selected} · Correct answer · {x.answer}
                </p>
                <small>{x.why}</small>
              </div>
            ))}
            {topic === 4 && (
              <>
                <p>
                  {problem[0]} · {problem[3]}
                </p>
                <pre>{problem[4]}</pre>
                <small>JavaScript · {problem[5]}</small>
                <a href={'/dsa-sheet?task=' + encodeURIComponent(problem[0])}>
                  Retry in the coding lab
                </a>
              </>
            )}
          </article>
        ))}
      </section>
    )
  }
  if (!end)
    return (
      <div className="pair">
        <section className="sheet">
          <span className="eyebrow">Independent practice · 20 minutes</span>
          <h2>Eight questions and a coding task</h2>
          <p>
            Allow two minutes for each aptitude section and twelve for code. Use the shared timer as
            you like. The test submits automatically at zero. Refreshing clears your answers.
          </p>
          <button className="btn primary" onClick={() => start(all, 0)}>
            Start mini-mock
          </button>
          <small>
            Review explanations and try fresh questions for each missed section. This practice score
            has no official cut-off.
          </small>
        </section>
        <section className="sheet">
          <h2>What to revise</h2>
          <p>
            Review ratios, ordering constraints and reading comprehension. For advanced aptitude,
            practise rates and probability. Check empty inputs before submitting code.
          </p>
          <a href="https://www.tcs.com/careers/india/tcs-all-india-nqt-hiring">
            Check the official TCS hiring notice for your batch ↗
          </a>
          <small>
            Original exercises. Timing and scoring are specific to this site. No employer
            affiliation.
          </small>
        </section>
      </div>
    )
  const left = Math.max(0, Math.ceil((end - now) / 1000))
  return (
    <div>
      <div className="row between nqt-clock">
        <strong role="timer">
          {Math.floor(left / 60)}∶{String(left % 60).padStart(2, '0')}
        </strong>
        <span>
          {Object.keys(answers).length} / {topics.filter((t) => t !== 4).length * 2} MCQs answered
        </span>
      </div>
      {topics.map((topic) => (
        <section key={topic} className="sheet">
          <h2>{sections[topic]}</h2>
          {topic === 4 ? (
            <>
              <p>Use Submit · all tests before finishing. Last submitted score · {code}%</p>
              <Editor exam task={problem} onResult={score} />
            </>
          ) : (
            questionsFor(topic, attempt).map(([q, choices], i) => {
              const id = topic + '-' + i
              return (
                <div key={id}>
                  <strong>{q}</strong>
                  {choices.map((choice, j) => (
                    <label key={choice} className="tick">
                      <input
                        type="radio"
                        name={id}
                        checked={answers[id] === j}
                        onChange={() => select({ ...answers, [id]: j })}
                      />
                      {choice}
                    </label>
                  ))}
                </div>
              )
            })
          )}
        </section>
      ))}
      <button className="btn primary" onClick={finish}>
        Finish and review
      </button>
    </div>
  )
}
