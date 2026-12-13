import { useState } from 'react'
const prompts = [
  [
    'Tell me about a time you fixed a slow page.',
    [
      'Our catalogue loaded slowly on mobile.',
      'Three students waited 12 seconds to view a course.',
      'There was a performance problem.',
    ],
    [
      'Our team made it faster.',
      'I converted oversized photos to WebP and lazy-loaded the course covers.',
      'I changed the font and button styling.',
    ],
    [
      'I repeated the same test on a throttled connection. Load time fell to four seconds.',
      'It seemed faster afterwards.',
      'We released the change.',
    ],
  ],
  [
    'How did you handle an unexpected deadline?',
    [
      'A teammate fell ill two days before our demo.',
      'We were short on time.',
      'We had three unfinished features and one evening left.',
    ],
    [
      'I mapped the critical path and moved optional filters to the next sprint.',
      'We decided to work harder.',
      'I organised a quick meeting.',
    ],
    [
      'It was fine.',
      'We delivered the booking flow on time and logged a follow-up task for filters.',
      'We skipped testing.',
    ],
  ],
  [
    'Explain a time you spotted a data issue.',
    [
      'Our report had an issue.',
      'The dashboard counted 145 payments for 100 orders.',
      'A classmate raised a concern about totals.',
    ],
    [
      'I adjusted the report.',
      'We discussed the problem.',
      'I checked order IDs and found that a join duplicated each split payment.',
    ],
    [
      'The result looked correct.',
      'I grouped payments per order and reconciled all 100 totals with the ledger.',
      'I told the team to check again.',
    ],
  ],
]
const strengths = ['Clear situation', 'Specific personal action', 'Measurable result', 'Easy to follow']
const tips = [
  'Give the starting numbers',
  'Explain your own contribution',
  'Describe a trade-off',
  'Show how you verified the result',
]
function answer(topic, parts) {
  return parts.map((part, i) => prompts[topic][i + 1][part]).join(' ')
}
function Rate({ post, send, busy }) {
  const [strength, select] = useState(post.strength ?? '')
  const [tip, suggest] = useState(post.tip ?? '')
  return (
    <section className="la-card">
      <strong className="cl-caption">{post.strength === null ? 'Open for feedback' : 'Feedback sent'}</strong>
      <h3>{prompts[post.topic][0]}</h3>
      <blockquote>{answer(post.topic, post.parts)}</blockquote>
      <label>
        Strongest part
        <select value={strength} onChange={(e) => select(e.target.value)}>
          <option value="">Select one</option>
          {strengths.map((s, i) => (
            <option value={i} key={i}>
              {s}
            </option>
          ))}
        </select>
      </label>
      <label>
        One next step
        <select value={tip} onChange={(e) => suggest(e.target.value)}>
          <option value="">Select one</option>
          {tips.map((s, i) => (
            <option value={i} key={i}>
              {s}
            </option>
          ))}
        </select>
      </label>
      <div className="la-row">
        <button
          className="la-btn"
          disabled={busy || tip === '' || strength === ''}
          onClick={() => send({ action: 'rate', id: post.id, tip: +tip, strength: +strength })}
        >
          {post.strength === null ? 'Send feedback' : 'Update feedback'}
        </button>
        {post.strength !== null && (
          <button
            className="la-btn secondary"
            disabled={busy}
            onClick={() => send({ action: 'unrate', id: post.id })}
          >
            Withdraw
          </button>
        )}
      </div>
    </section>
  )
}
export default function Review({ data, send, busy }) {
  const [topic, pick] = useState(0),
    [parts, set] = useState([0, 0, 0]),
    [consent, agree] = useState(false)
  const { own, posts = [], group } = data
  const [sentOnly, filterSent] = useState(false)
  const [limit, show] = useState(4)
  const sent = posts.filter((post) => post.strength !== null)
  const visible = sentOnly ? sent : posts
  return (
    <div className="cl-columns">
      <div className="cl-stack">
        {own ? (
          <section className="la-card">
            <strong className="cl-caption">Your shared answer</strong>
            <h2>{prompts[own.topic][0]}</h2>
            <blockquote>{answer(own.topic, own.parts)}</blockquote>
            <h3>Feedback received</h3>
            {own.feedback.length ? (
              <ul>
                {own.feedback.map((item) => (
                  <li key={item.strength + '-' + item.tip}>
                    {strengths[item.strength]} · {tips[item.tip]} ({item.votes})
                  </li>
                ))}
              </ul>
            ) : (
              <p>Waiting for feedback. Refresh when a classmate has reviewed your answer.</p>
            )}
            <button
              className="la-btn secondary"
              disabled={busy}
              onClick={() => send({ action: 'withdraw', id: own.id })}
            >
              Remove answer and feedback
            </button>
          </section>
        ) : (
          <section className="la-card">
            <strong className="cl-caption">Build a sample answer</strong>
            <h2>Practise with a fictional scenario</h2>
            <label>
              Question
              <select
                value={topic}
                onChange={(e) => {
                  pick(+e.target.value)
                  agree(false)
                  set([0, 0, 0])
                }}
              >
                {prompts.map(([q], i) => (
                  <option key={i} value={i}>
                    {q}
                  </option>
                ))}
              </select>
            </label>
            {['Situation', 'Action', 'Result'].map((label, i) => (
              <fieldset key={i}>
                <legend>{label}</legend>
                {prompts[topic][i + 1].map((text, j) => (
                  <label className="cl-option" key={j}>
                    <input
                      type="radio"
                      name={label}
                      checked={parts[i] === j}
                      onChange={() => {
                        agree(false)
                        set(parts.map((p, k) => (i === k ? j : p)))
                      }}
                    />
                    {text}
                  </label>
                ))}
              </fieldset>
            ))}
            <h3>Read it aloud</h3>
            <blockquote>{answer(topic, parts)}</blockquote>
            {group && (
              <>
                <label className="cl-option">
                  <input type="checkbox" checked={consent} onChange={(e) => agree(e.target.checked)} />
                  Share these three sentences with my placement group for feedback this week.
                </label>
                <button
                  className="la-btn"
                  disabled={!consent || busy}
                  onClick={async () => {
                    await send({ action: 'post', consent, topic, parts })
                    agree(false)
                  }}
                >
                  Share with group
                </button>
              </>
            )}
          </section>
        )}
      </div>
      <aside className="cl-stack">
        <section className="la-card">
          <h2>Review a classmate</h2>
          <p>
            Choose a strength and one useful improvement. Only the writer sees your feedback. We hide names,
            but small groups may recognise participants.
          </p>
          <small>
            One active answer per member. Answers and feedback stop showing at the weekly reset. Use only
            these fictional examples here.
          </small>
          {group && !posts.length && <p>No other answers to review yet.</p>}
          {group && posts.length > 0 && (
            <div className="la-row">
              <button
                className="la-btn secondary"
                aria-pressed={sentOnly}
                onClick={() => {
                  filterSent(!sentOnly)
                  show(4)
                }}
              >
                {sentOnly ? 'Show all answers' : `Feedback sent (${sent.length})`}
              </button>
              <small role="status">
                {sentOnly ? 'Update or withdraw feedback here.' : `You reviewed ${sent.length} this week.`}
              </small>
            </div>
          )}
        </section>
        {group && sentOnly && !sent.length && <p>No feedback sent yet.</p>}
        {group && visible.slice(0, limit).map((post) => <Rate key={post.id} {...{ post, busy, send }} />)}
        {group && visible.length > limit && (
          <button className="la-btn secondary" onClick={() => show(limit + 4)}>
            Show more answers
          </button>
        )}
      </aside>
    </div>
  )
}
