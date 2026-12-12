import { useState } from 'react'
import { quiz, selectQuiz } from './questionSets.js'
import { Share } from '../prep/Practice'
import { dayKey, dayNumber, record } from '../prep/logic'
export default function Quiz() {
  const params = new URLSearchParams(location.search)
  const [subject, S] = useState(
    Object.hasOwn(quiz, params.get('topic')) ? params.get('topic') : Object.keys(quiz)[0],
  )
  const [seed, setSeed] = useState(
    /^\d{1,6}$/.test(params.get('set')) ? Number(params.get('set')) : dayNumber(dayKey()),
  )
  const [choices, C] = useState({}),
    [score, set] = useState(null)
  const shared =
    subject === params.get('topic') && seed === +params.get('set') && /^[0-5]$/.test(params.get('score'))
  const list = selectQuiz(subject, seed)
  function reset() {
    C({})
    set(null)
  }
  return (
    <section className="sheet">
      <label>
        Daily set
        <select
          value={subject}
          onChange={(e) => {
            S(e.target.value)
            reset()
          }}
        >
          {Object.keys(quiz).map((k) => (
            <option key={k}>{k}</option>
          ))}
        </select>
      </label>
      <small>
        Five questions from a rotating practice bank. Choose one option per question. New sets can repeat
        questions.
      </small>
      {shared && (
        <p>
          Friend’s shared score · {params.get('score')}/5. Compare scores for fun. Results are
          self-reported.
        </p>
      )}
      {list.map(([q, opts, answer, why], i) => (
        <div key={q}>
          <strong>
            {i + 1}. {q}
          </strong>
          {opts.map((o, j) => (
            <label className="tick" key={j}>
              <input
                type="radio"
                name={'question' + i}
                checked={choices[i] === j}
                disabled={score !== null}
                onChange={() => C({ ...choices, [i]: j })}
              />
              {o}
            </label>
          ))}
          {score !== null && (
            <small>
              {choices[i] === answer ? 'Correct' : 'Answer · ' + opts[answer]} — {why}
            </small>
          )}
        </div>
      ))}
      {score === null ? (
        <button
          className="btn primary"
          disabled={Object.keys(choices).length < 5}
          onClick={() => {
            const correct = list.filter((q, i) => q[2] === choices[i]).length
            set(correct)
            record('Quiz · ' + subject, correct * 20, subject)
          }}
        >
          Score round
        </button>
      ) : (
        <>
          <h2 role="status">
            {score}/5{' '}
            {shared &&
              (score === +params.get('score')
                ? '· Tie'
                : score > +params.get('score')
                  ? '· You lead'
                  : '· Friend leads')}
          </h2>
          <div className="row">
            <Share
              path={'/quiz-battle?' + new URLSearchParams({ topic: subject, set: seed, score })}
              label="Challenge a friend"
            />
            <button
              className="btn"
              onClick={() => {
                setSeed((seed + 1) % 7)
                reset()
              }}
            >
              Next set
            </button>
          </div>
        </>
      )}
    </section>
  )
}
