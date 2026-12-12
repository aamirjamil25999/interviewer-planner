import { useEffect, useState } from 'react'
import { companies, hr, findQuestion, practice } from '../prep/catalog'
import { record, dayKey, check, read, save } from '../prep/logic'
import { Editor } from '../prep/Coding'
import { problems, rounds, tests } from './more'
import { placementItems } from './companyDrills'
function DSA() {
  const [topic, filter] = useState('All'),
    [name, pick] = useState(new URLSearchParams(location.search).get('task'))
  const [marked, M] = useState(() => read('marked')),
    [activity, refresh] = useState(() => read('activity'))
  const list = problems.filter(
    (p) => topic === 'All' || p[0] === topic || (topic === 'Revision' && marked.includes(p[1])),
  )
  const current = list.find((p) => p[1] === name) || list[0]
  const passed = new Set(activity.filter((e) => e.score === 100).map((e) => e.id))
  return (
    <>
      <div className="row">
        <select aria-label="Topic" value={topic} onChange={(e) => filter(e.target.value)}>
          {['All', 'Revision', ...new Set(problems.map((p) => p[0]))].map((t) => (
            <option key={t}>{t}</option>
          ))}
        </select>
        {current && (
          <>
            <select aria-label="Problem" value={current[1]} onChange={(e) => pick(e.target.value)}>
              {list.map((p) => (
                <option value={p[1]} key={p[1]}>
                  {passed.has('code-' + p[1]) ? '✓ ' : ''}
                  {p[1]}
                </option>
              ))}
            </select>
            <button
              className="btn"
              onClick={() => {
                const n = current[1],
                  next = marked.includes(n) ? marked.filter((x) => x !== n) : [...marked, n]
                if (save('marked', next)) M(next)
              }}
            >
              {marked.includes(current[1]) ? 'Remove from revision' : 'Mark for revision'}
            </button>
          </>
        )}
      </div>
      {current ? (
        <Editor
          key={current[1]}
          task={current.slice(1)}
          onResult={() => queueMicrotask(() => refresh(read('activity')))}
        />
      ) : (
        <p>Mark a problem to revisit it here.</p>
      )}
    </>
  )
}
function Exam() {
  const [company, C] = useState(() =>
      Math.max(
        0,
        companies.findIndex((c) => c.id === new URLSearchParams(location.search).get('company')),
      ),
    ),
    [index, I] = useState(-1),
    [end, E] = useState(0),
    [now, N] = useState(Date.now),
    [answers, A] = useState({}),
    [report, R] = useState([]),
    [name, set] = useState('')
  const employer = companies[company],
    items = placementItems(tests, employer.id, index),
    coding = problems[company % problems.length].slice(1)
  const prompt =
    index === 4
      ? employer.ids.map(findQuestion).find((q) => q.skill !== 'hr')
      : hr[company % hr.length]
  function start(i) {
    const t = Date.now()
    I(i)
    N(t)
    E(t + (rounds[i]?.[1] || 0) * 60000)
    A({})
  }
  function submit() {
    let score, notes, link
    if (items) {
      const incorrect = items.filter((item, j) => answers[j] !== item[2])
      score = Math.round((100 * (items.length - incorrect.length)) / items.length)
      notes = items.map(([question, options, key, explanation], i) => ({
        question,
        explanation,
        correct: answers[i] === key,
        answer: options[key],
        selected: options[answers[i]] ?? 'Skipped',
      }))
    } else if (index === 3) {
      score = answers.code || 0
      notes = [coding[0] + ' · ' + coding[3]]
      link = '/dsa-sheet?task=' + encodeURIComponent(coding[0])
    } else {
      const checks = check(prompt, answers.reply || '')
      notes = checks.filter((c) => !c.quote).map((c) => c.fix)
      score = Math.round((100 * (checks.length - notes.length)) / checks.length)
      record(prompt.id, score, prompt.skill)
      link = practice(prompt.id)
    }
    const title = rounds[index][0]
    if (index < 3) record(title, score, 'placement')
    if (index === 3) record('code-' + coding[0], score, 'dsa')
    R([...report, { title, score, notes, link }])
    start(index + 1)
  }
  useEffect(() => {
    if (!rounds[index]) return
    const timer = setInterval(() => N(Date.now()), 500)
    return () => clearInterval(timer)
  }, [index])
  useEffect(() => {
    if (rounds[index] && now >= end) submit()
  }, [now, index])
  if (index < 0)
    return (
      <div className="pair">
        <section className="sheet">
          <label>
            Company focus
            <select value={company} onChange={(e) => C(+e.target.value)}>
              {companies.map((c, i) => (
                <option key={c.id} value={i}>
                  {c.name}
                </option>
              ))}
            </select>
          </label>
          <p>{employer.guide}</p>
          {employer.id === 'tcs' && (
            <a href="/tcs-nqt-mock-test">Short on time? Try the 20-minute TCS NQT mock</a>
          )}
          <small>
            Each aptitude round includes three shared questions and one{' '}
            {employer.title.toLowerCase()} scenario. These are independent practice exercises with
            no employer affiliation. Answers stay on this page. Refreshing ends the test.
          </small>
          <button
            className="btn primary"
            onClick={() => {
              R([])
              start(0)
            }}
          >
            Start test
          </button>
        </section>
        <div className="sheet">
          <h2>Six rounds · 130 min</h2>
          {rounds.map(([t, m]) => (
            <div className="row between" key={t}>
              {t}
              <strong>{m} min</strong>
            </div>
          ))}
        </div>
      </div>
    )
  if (index === 6) {
    const total = Math.round(report.reduce((s, r) => s + r.score, 0) / 6)
    return (
      <>
        <div className="pair">
          {report.map((r) => (
            <section className="sheet" key={r.title}>
              <h3>
                {r.title} · {r.score}%
              </h3>
              {r.notes.length ? (
                r.notes.map((n) =>
                  typeof n === 'string' ? (
                    <p key={n}>{n}</p>
                  ) : (
                    <details key={n.question} open={!n.correct}>
                      <summary>
                        {n.correct ? '✓' : '×'} {n.question}
                      </summary>
                      <p>Your choice · {n.selected}</p>
                      {!n.correct && <p>Answer · {n.answer}</p>}
                      <small>{n.explanation}</small>
                    </details>
                  ),
                )
              ) : (
                <p>All key points covered.</p>
              )}
              {r.link && <a href={r.link}>Review exercise</a>}
            </section>
          ))}
        </div>
        <label>
          Display name
          <input value={name} maxLength={70} onChange={(e) => set(e.target.value)} />
        </label>
        <article className="sheet printable">
          <h2>Practice certificate · Self-assessment</h2>
          <h3>{name || 'Participant'}</h3>
          <p>Self-assessed placement simulation · Six rounds reviewed</p>
          <strong>
            {total}% · {dayKey()}
          </strong>
          <small>
            InterviewPlanner.top · Self-practice only. No company affiliation or verified
            qualification.
          </small>
        </article>
        <div className="row">
          <button className="btn primary" disabled={!name.trim()} onClick={() => window.print()}>
            Print certificate
          </button>
          <button className="btn" onClick={() => I(-1)}>
            Try again
          </button>
        </div>
      </>
    )
  }
  const left = Math.max(0, Math.ceil((end - now) / 1000))
  return (
    <section className="sheet" key={index}>
      <div className="row between">
        <h2>
          {index + 1}/6 · {rounds[index][0]}
        </h2>
        <strong role="timer" className="timerDigits">
          {Math.floor(left / 60)} ∶ {String(left % 60).padStart(2, '0')}
        </strong>
      </div>
      {items ? (
        items.map(([q, options], i) => (
          <div key={q}>
            {i === tests[index].length && (
              <small>
                {employer.name} practice · {employer.title}
              </small>
            )}
            <p>
              <b>{q}</b>
            </p>
            {options.map((option, j) => (
              <label className="tick" key={j}>
                <input
                  type="radio"
                  name={'q' + i}
                  checked={answers[i] === j}
                  onChange={() => A({ ...answers, [i]: j })}
                />
                {option}
              </label>
            ))}
          </div>
        ))
      ) : index === 3 ? (
        <>
          <p>Submit all tests before leaving this round to count your score.</p>
          <Editor task={coding} exam onResult={(code) => A({ code })} />
        </>
      ) : (
        <>
          <label>
            {prompt.prompt}
            <textarea
              rows={6}
              maxLength={4000}
              value={answers.reply || ''}
              onChange={(e) => A({ reply: e.target.value })}
            />
          </label>
          <small>Uses a keyword checklist for practice feedback.</small>
        </>
      )}
      <button className="btn primary" onClick={submit}>
        {index === 5 ? 'Finish and review' : 'Finish round'}
      </button>
      <small>Unanswered questions score zero. The next round starts immediately.</small>
    </section>
  )
}
export default function ExamPage({ slug }) {
  return slug === 'dsa-sheet' ? <DSA /> : <Exam />
}
