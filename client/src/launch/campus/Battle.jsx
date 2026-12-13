import { useEffect, useState } from 'react'
import { Clock3, Play } from 'lucide-react'
import { useRunner } from '../../prep/MockTests'
import { languages, starter } from '../../prep/languages'

const tasks = [
  [
    'Catch the climb',
    'Count positions where the reading is strictly higher than the immediately previous one. The first reading never counts.',
    [
      [[2, 3, 6, 6, 1], 2],
      [[2, 2], 0],
      [[], 0],
      [[-5, -4, -6, -3], 2],
      [[1, 3, 2, 7, 6, 8], 3],
    ],
  ],
  [
    'Balance checkpoint',
    'Start with a balance of zero. Return the first zero-based index where the running balance drops below zero, or -1 if it never does.',
    [
      [[4, -1, -5], 2],
      [[5, -5], -1],
      [[], -1],
      [[-3, 5], 0],
      [[1, -1, 0, -1], 3],
    ],
  ],
  [
    'Peak crowd',
    'Each entry is the net change in a queue. Starting at zero, return the maximum queue size reached, including the starting size.',
    [
      [[2, -1, 4], 5],
      [[2, -2], 2],
      [[], 0],
      [[9, -4, 2, -7], 9],
      [[0, 1, 1, 6, -3], 8],
    ],
  ],
  [
    'Green streak',
    'Return the length of the longest contiguous run of strictly positive entries. Zero breaks a streak.',
    [
      [[0, 3, 4, 0, 2], 2],
      [[-2, 0], 0],
      [[], 0],
      [[1, 2, 3], 3],
      [[3, 0, 5, -1, 4, 1], 2],
    ],
  ],
  [
    'Two-day demand',
    'Return the largest sum from exactly two adjacent entries. Return zero only as a fallback when there are fewer than two entries.',
    [
      [[5, 3, 8], 11],
      [[-3, -2, -5], -5],
      [[], 0],
      [[4], 0],
      [[8, -3, 1, 1], 5],
    ],
  ],
  [
    'Longest plateau',
    'Return the maximum number of consecutive identical readings. Return zero for an empty array.',
    [
      [[2, 2, 3, 2], 2],
      [[9, 8, 7], 1],
      [[], 0],
      [[-1, -1, 2, 2, 2], 3],
      [[2], 1],
    ],
  ],
]
function Editor({ taskId, lock, busy: posting }) {
  const [name, prompt, cases] = tasks[taskId]
  const [language, choose] = useState('js')
  const [drafts, edit] = useState({})
  const { report, busy, clear, run } = useRunner()
  const code = drafts[language] ?? starter(language, cases[0])
  const passed = report?.results?.filter((r) => r.ok).length
  return (
    <section className="la-card">
      <h2>{name}</h2>
      <p>{prompt} Write a function named solve that returns the integer answer.</p>
      {cases.slice(0, 2).map(([input, out], i) => (
        <code key={i}>
          {JSON.stringify(input)} → {out}
        </code>
      ))}
      <label>
        Language
        <select
          disabled={busy || posting}
          value={language}
          onChange={(e) => {
            choose(e.target.value)
            clear()
          }}
        >
          {Object.entries(languages).map(([id, [label]]) => (
            <option value={id} key={id}>
              {label}
            </option>
          ))}
        </select>
      </label>
      <small>{languages[language][1]}</small>
      <textarea
        aria-label="Your solution"
        spellCheck={false}
        disabled={busy || posting}
        value={code}
        maxLength={12000}
        rows={8}
        onChange={(e) => {
          edit({ ...drafts, [language]: e.target.value })
          clear()
        }}
      />
      <div className="la-row">
        <button
          className="la-btn"
          disabled={posting || !code.trim()}
          onClick={() => (busy ? clear() : run(code, cases, null, language))}
        >
          <Play size={16} />
          {busy ? 'Stop' : 'Run five tests'}
        </button>
        {lock && passed != null && (
          <button className="la-btn secondary" disabled={posting || busy} onClick={() => lock(passed * 20)}>
            Lock {passed * 20}/100 and share
          </button>
        )}
      </div>
      {report?.error && <p role="alert">{report.error}</p>}
      {passed != null && (
        <div role="status">
          <b>{passed} / 5 passed</b>
          {report.results.map(({ ok, actual }, i) => (
            <p key={i}>
              {ok ? '✓' : '×'} Test {i + 1}
              {!ok && (
                <span>
                  {' '}
                  · {JSON.stringify(cases[i][0])} expected {cases[i][1]}, got {actual}
                </span>
              )}
            </p>
          ))}
        </div>
      )}
    </section>
  )
}
const hash = () => location.hash.slice(1)
function Round({ match, received, send, busy }) {
  const [now, tick] = useState(Date.now)
  const { room, mine, theirs, waiting, finished, problem, seconds } = match
  useEffect(() => {
    if (finished) return
    const timer = setInterval(() => tick(Date.now()), 500)
    return () => clearInterval(timer)
  }, [finished])
  const left = Math.max(0, seconds - Math.floor(Math.max(0, now - received) / 1000))
  const closed = finished || !left
  const winner =
    (mine ?? 0) === (theirs ?? 0) ? 'Draw' : (mine ?? 0) > (theirs ?? 0) ? 'You won' : 'Opponent won'
  const status = waiting
    ? 'Waiting for your opponent'
    : closed
      ? winner
      : mine === null
        ? 'Round in progress'
        : 'Your score is locked'
  const submit = (score) => send({ action: 'submit', room, score })
  return (
    <>
      <section className="la-card">
        <div className="cl-tools">
          <h2>{status}</h2>
          {!closed && (
            <strong className="cl-link">
              <Clock3 size={17} />
              {Math.floor(left / 60)}:{String(left % 60).padStart(2, '0')}
            </strong>
          )}
        </div>
        {waiting ? (
          <>
            <p>
              The first signed-in player to accept this private link starts the five-minute clock for both
              players. Keep this page open. The invitation expires in ten minutes.
            </p>
            <label>
              Private invite link
              <input
                readOnly
                value={location.origin + '/code-battle#' + room}
                onFocus={(e) => e.target.select()}
              />
            </label>
            <button
              className="la-btn secondary"
              disabled={busy}
              onClick={() => send({ action: 'cancel', room })}
            >
              Cancel invitation
            </button>
          </>
        ) : (
          <>
            <div className="cl-scores">
              {[mine, theirs].map((v, i) => (
                <div key={i}>
                  {i ? 'Opponent' : 'You'}
                  <strong>{v === null && !closed ? 'Playing' : (v ?? 0) + '/100'}</strong>
                </div>
              ))}
            </div>
            <p>
              {closed
                ? 'Final scores for ' + tasks[problem][0] + '. Unlocked scores count as zero.'
                : mine === null
                  ? 'Run tests as often as needed. Lock one score before the clock runs out. Only that score goes to your opponent.'
                  : 'Keep this tab open to see your opponent’s final score.'}
            </p>
          </>
        )}
        {!closed && (
          <small>Scores are self-reported. This room updates every few seconds while visible.</small>
        )}
      </section>
      {!waiting && !closed && mine === null && <Editor taskId={problem} lock={submit} busy={busy} />}
    </>
  )
}
export default function Battle({ data, busy, send }) {
  const [invite, setInvite] = useState(hash)
  const [sample, choose] = useState(0)
  const { signedIn, match, received } = data
  useEffect(() => {
    const changed = () => setInvite(hash())
    window.addEventListener('hashchange', changed)
    return () => window.removeEventListener('hashchange', changed)
  }, [])
  const active = match && !match.finished
  const token = invite.trim().split('#').pop()
  return (
    <div className="cl-stack">
      {match && <Round key={match.room} {...{ match, received, busy, send }} />}
      {!active && (
        <>
          {signedIn && (
            <div className="la-grid">
              <section className="la-card">
                <h2>Join a match</h2>
                <label>
                  Invite link or code
                  <input
                    placeholder="Paste the private invitation"
                    autoComplete="off"
                    maxLength={300}
                    value={invite}
                    onChange={(e) => setInvite(e.target.value)}
                  />
                </label>
                <p>Joining starts the clock. Your opponent will see the score you lock.</p>
                <button
                  className="la-btn"
                  disabled={busy || !/^[0-9a-f]{32}$/.test(token)}
                  onClick={async () => {
                    if (await send({ action: 'join', room: token })) {
                      setInvite('')
                      history.replaceState(history.state, '', location.pathname)
                    }
                  }}
                >
                  Join and start
                </button>
              </section>
              <section className="la-card">
                <h2>Host a match</h2>
                <p>
                  One random problem. Five tests. Five minutes. Each player picks a language. Your code runs
                  locally and only the locked score is shared.
                </p>
                <button className="la-btn" disabled={busy} onClick={() => send({ action: 'create' })}>
                  Create private room
                </button>
                <small>Up to 20 hosted or joined rooms in 24 hours.</small>
              </section>
            </div>
          )}
          <div className="cl-tools">
            <h2>Solo practice</h2>
            <label>
              Warm-up
              <select value={sample} onChange={(e) => choose(+e.target.value)}>
                {tasks.map(([name], i) => (
                  <option key={name} value={i}>
                    {name}
                  </option>
                ))}
              </select>
            </label>
          </div>
          <Editor key={sample} taskId={sample} />
        </>
      )}
    </div>
  )
}
