import { useState } from 'react'
import { ArrowRight, ListChecks, Trophy } from 'lucide-react'

function Sample() {
  const [choice, pick] = useState(null)
  return (
    <div className="la-grid">
      <section className="la-card">
        <strong className="cl-caption">Try a warm-up</strong>
        <h2>A notebook sells for ₹320 after a 20% discount. What was the original price?</h2>
        <div className="la-row">
          {[384, 400, 420].map((price) => (
            <button
              key={price}
              aria-pressed={choice === price}
              onClick={() => pick(price)}
              className="la-btn secondary"
            >
              ₹{price}
            </button>
          ))}
        </div>
        {choice && (
          <p role="status">
            {choice === 400 ? 'Correct!' : 'Try dividing by the remaining fraction.'} The buyer paid 80% of
            the original price. ₹320 ÷ 0.80 = ₹400.
          </p>
        )}
      </section>
      <section className="la-card">
        <h2>How a league week works</h2>
        <ol>
          <li>Your group lead assigns a four-question set.</li>
          <li>
            See your private score and the class average. You decide whether to contribute to the league.
          </li>
          <li>Three contributors qualify a team. The board resets on Monday in India.</li>
        </ol>
        <a href="/ambassadors" className="cl-link">
          Plan a campus challenge <ArrowRight size={15} />
        </a>
      </section>
    </div>
  )
}

function Assignment({ task, data, busy, send }) {
  const [answers, choose] = useState({})
  const [open, set] = useState(false)
  const [review, save] = useState(null)
  const { id, questions, points, shared } = task
  const submit = async (e) => {
    e.preventDefault()
    const result = await send({ action: 'attempt', id, answers: questions.map((_, i) => answers[i]) })
    if (result?.review?.id === id) save(result.review.items)
  }
  return (
    <section className="la-card">
      <div className="cl-tools">
        <h3>{data.cards[task.paper]}</h3>
        <span className="cl-caption">
          {task.locked ? 'Already submitted' : points === null ? '4 questions' : points + ' / 4 correct'}
        </span>
      </div>
      <p>
        {task.total} of {data.members} attempts submitted
        {task.average != null ? ' · Group average ' + task.average + '%' : ''}
      </p>
      <progress max={data.members} value={task.total} aria-label="Group submissions" />
      {task.locked ? (
        <p>
          You submitted this set before leaving the group. The old score stays out of the group average. Try a
          new set this week.
        </p>
      ) : points === null ? (
        <>
          <button className="la-btn" onClick={() => set(!open)}>
            {open ? 'Close set' : 'Start set'} <ListChecks size={16} />
          </button>
          {open && (
            <form onSubmit={submit}>
              {questions.map((row, i) => (
                <fieldset key={i}>
                  <legend>
                    {i + 1}. {row.prompt}
                  </legend>
                  {row.choices.map((option, j) => (
                    <label className="cl-option" key={j}>
                      <input
                        type="radio"
                        required
                        name={id + i}
                        value={j}
                        checked={answers[i] === j}
                        onChange={() => choose({ ...answers, [i]: j })}
                      />
                      {option}
                    </label>
                  ))}
                </fieldset>
              ))}
              <p>
                One submission per assignment. Your result contributes to the count and average visible to
                this group. In small groups, others may infer your score.
              </p>
              <button className="la-btn" disabled={busy || Object.keys(answers).length !== questions.length}>
                Submit to group average
              </button>
            </form>
          )}
        </>
      ) : (
        <>
          {review && (
            <details open>
              <summary>Review your answers</summary>
              <ol>
                {review.map((r, i) => (
                  <li key={i}>
                    <b>
                      {r.pass ? 'Correct' : 'Review'} · {r.answer}
                    </b>
                    <br />
                    {r.why}
                  </li>
                ))}
              </ol>
            </details>
          )}
          <p>
            {shared
              ? 'Included in this week’s cross-group average.'
              : 'Kept within your group. Contribute this score to compare with other groups this week.'}
          </p>
          <button
            className="la-btn secondary"
            disabled={busy}
            onClick={() => send({ action: 'share', id, enabled: !shared })}
          >
            {shared ? 'Remove from league' : 'Include in league average'}
          </button>
        </>
      )}
    </section>
  )
}
function downloadReport(data) {
  const rows = [['Week starting IST', 'Team', 'Assignment', 'Submissions', 'Average percent']]
  for (const task of data.tasks)
    rows.push([
      data.week,
      data.team,
      data.cards[task.paper],
      task.total,
      task.total >= 3 ? task.average : 'Not enough results',
    ])
  const file = new Blob(['\ufeff' + rows.map((row) => row.join(',')).join('\r\n')], {
    type: 'text/csv;charset=utf-8',
  })
  const link = document.createElement('a')
  link.download = 'weekly-practice-' + data.week + '.csv'
  link.href = URL.createObjectURL(file)
  link.click()
  setTimeout(() => URL.revokeObjectURL(link.href), 30000)
}
export default function League({ data, busy, send }) {
  if (!data.group) return <Sample />
  const available = data.cards
    .map((name, i) => ({ name, i }))
    .filter((item) => !data.tasks.some((t) => t.paper === item.i))
  const done = data.tasks.filter((t) => t.locked || t.points !== null)
  return (
    <div className="cl-columns">
      <div className="cl-stack">
        <section className="la-card">
          <h2>Weekly assignments</h2>
          {data.captain && data.tasks.length > 0 && (
            <>
              <button className="la-btn secondary" onClick={() => downloadReport(data)}>
                Download group report
              </button>
              <small>
                The CSV includes participation counts and averages for sets with at least three submissions.
                It contains no student names.
              </small>
            </>
          )}
          <p>
            {done.length} of {data.tasks.length} submitted by you. The longest-standing member is the team
            lead. Every Monday at 00:00 IST, the week resets and the lead needs to assign sets again. Use the
            aptitude retest after the first round to measure improvement.
          </p>
          {data.captain && available.length > 0 ? (
            <div className="cl-stack">
              {available.map(({ name, i }) => (
                <div className="cl-tools" key={i}>
                  <span>{name}</span>
                  <button
                    disabled={busy}
                    className="la-btn secondary"
                    onClick={() => send({ action: 'assign', paper: i })}
                  >
                    Assign set
                  </button>
                </div>
              ))}
            </div>
          ) : !data.tasks.length ? (
            <p>No assignments yet. Ask the group lead to publish the first set.</p>
          ) : null}
        </section>
        {data.tasks.map((task) => (
          <Assignment key={task.id} {...{ task, data, busy, send }} />
        ))}
      </div>
      <aside className="la-card">
        <Trophy size={26} />
        <h2>College league</h2>
        <p>
          At least three contributors per team. Each contributor’s mean counts equally. Signed-in group
          members see weekly team codes, counts and averages only.
        </p>
        {data.board.length ? (
          <ol className="cl-ranks">
            {data.board.map((row) => (
              <li key={row.team} className={row.team === data.team ? 'cl-own' : ''}>
                <b>{row.team === data.team ? 'Your team' : row.team}</b> · {row.average}%
                <small>{row.participants} contributors</small>
              </li>
            ))}
          </ol>
        ) : (
          <p>No team has qualified this week.</p>
        )}
        <small>Top 50 groups. Practice only. College affiliation is self-declared.</small>
        <a href="/ambassadors" className="cl-link">
          Organise a challenge <ArrowRight size={15} />
        </a>
      </aside>
    </div>
  )
}
