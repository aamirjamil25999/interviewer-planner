import { useEffect, useState } from 'react'
import { Printer, Timer } from 'lucide-react'
import { mark, month, packs } from './pack.mjs'
import { track } from '../prep/tracking'
export default function PracticePlus() {
  const [role, pick] = useState('frontend'),
    [stage, show] = useState('intro')
  const [title, name, story, questions, follow, example, practice] = packs[role]
  const [answers, set] = useState({}),
    [response, write] = useState(''),
    [end, setEnd] = useState(0),
    [left, tick] = useState(300)
  const [selected, select] = useState(0)
  useEffect(() => {
    if (stage !== 'round') return
    function update() {
      const n = Math.max(0, Math.ceil((end - Date.now()) / 1000))
      tick(n)
      if (!n) show('report')
    }
    update()
    const id = setInterval(update, 250)
    return () => clearInterval(id)
  }, [end, stage])
  useEffect(() => {
    if (stage === 'report') track('plus_done')
  }, [stage])
  const scores = mark(questions, answers)
  const weeks = month(role)
  return (
    <>
      {stage === 'intro' && (
        <>
          <section className="la-card">
            <label>
              Practice role
              <select value={role} onChange={(e) => pick(e.target.value)}>
                {Object.entries(packs).map(([k, p]) => (
                  <option key={k} value={k}>
                    {p[0]}
                  </option>
                ))}
              </select>
            </label>
            <h2>{name}</h2>
            <p>{story}</p>
            <p>
              Five minutes · 3 scored questions and 1 self-reviewed explanation. Your written answer stays in
              this tab. Leave out personal information.
            </p>
            <button
              className="la-btn"
              onClick={() => {
                setEnd(Date.now() + 300000)
                tick(300)
                set({})
                write('')
                show('round')
              }}
            >
              <Timer size={17} /> Start five-minute case
            </button>
          </section>
          <div className="la-index">
            <h2>Four weeks of practice</h2>
          </div>
          <p>Open one activity each day. Use the last session of the week to check your progress.</p>
          <div className="mp-actions">
            {weeks.map((w, i) => (
              <button key={i} aria-pressed={selected === i} onClick={() => select(i)}>
                Week {i + 1}
              </button>
            ))}
          </div>
          <h3>{weeks[selected].name}</h3>
          {weeks[selected].days.map((url, i) => (
            <a className="la-entry" key={i} href={url}>
              <span>Day {selected * 7 + i + 1}</span>
              {url === '/#practice'
                ? 'Mock interview'
                : url
                    .slice(1)
                    .replaceAll('-', ' ')
                    .replace(/^./, (c) => c.toUpperCase())}{' '}
              ↗
            </a>
          ))}
          <p>Weekly check · {weeks[selected].review}</p>
        </>
      )}
      {stage === 'round' && (
        <section className="la-card">
          <h2>{name}</h2>
          <p>{story}</p>
          <h3 role="timer">
            {Math.floor(left / 60)}:{String(left % 60).padStart(2, '0')} remaining
          </h3>
          {questions.map(([q, choices], i) => (
            <section key={q} style={{ marginBottom: 24 }}>
              <h3>
                {i + 1}. {q}
              </h3>
              {choices.map((c, j) => (
                <label key={c}>
                  <input
                    type="radio"
                    name={'pack-' + i}
                    checked={answers[i] === j}
                    onChange={() => {
                      if (Date.now() < end) set({ ...answers, [i]: j })
                    }}
                  />
                  {c}
                </label>
              ))}
            </section>
          ))}
          <label>
            {follow}
            <textarea
              rows={4}
              value={response}
              maxLength={1200}
              onChange={(e) => {
                if (Date.now() < end) write(e.target.value)
              }}
            />
          </label>
          <button className="la-btn" onClick={() => show('report')}>
            Finish and review
          </button>
        </section>
      )}
      {stage === 'report' && (
        <article className="mp-print">
          <h2>
            {title} · {scores.filter((r) => r.right).length}/3 correct
          </h2>
          <p>{story}</p>
          {scores.map((s, i) => (
            <section key={s.prompt} className="la-card" style={{ marginBottom: 15 }}>
              <h3>
                {i + 1}. {s.prompt}
              </h3>
              <p>
                {s.right ? 'Correct' : 'Your answer'} · {s.selected}
              </p>
              {!s.right && <strong>Try again · {s.expected}</strong>}
              <p>{s.reason}</p>
            </section>
          ))}
          <h3>{follow}</h3>
          <p>Your notes · {response || 'No notes'}</p>
          <p>Example · {example}</p>
          <p>In your next attempt, state an assumption and test one case that could change the result.</p>
          <div className="mp-actions">
            <button className="la-btn" onClick={() => window.print()}>
              <Printer size={16} /> Print or save PDF
            </button>
            <a className="la-btn secondary" href={practice}>
              Practise this skill
            </a>
            <button onClick={() => show('intro')}>Choose another case</button>
          </div>
        </article>
      )}
      {stage !== 'round' && (
        <p>
          All four cases are free. <a href="/plans?offer=company">See proposed packs and register interest</a>
        </p>
      )}
    </>
  )
}
