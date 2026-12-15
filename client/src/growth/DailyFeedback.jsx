import { useState } from 'react'
import { Check } from 'lucide-react'
import { journalKey, nextDrill, strands, updateJournal, weekSummary } from './dailyProgress.mjs'
import PracticeShare from './PracticeShare.jsx'

export function DailyLog({ day, rows, onChange, result, error, onError }) {
  function toggle() {
    try {
      if (rows) {
        localStorage.removeItem(journalKey)
        onChange(null)
      } else {
        onChange(updateJournal(day, result))
      }
      onError('')
    } catch {
      onError('Could not update this browser’s streak. Your current round is still playable.')
    }
  }
  const { week, streak, todayScore } = weekSummary(rows || [], day)
  return (
    <section className="la-card">
      <div className="la-row space">
        <strong>
          {rows ? (streak === 365 ? '365+' : streak) + ' day streak' : 'Keep a practice streak'}
        </strong>
        {!rows && <button onClick={toggle}>Track on this device</button>}
        {rows && (
          <details>
            <summary>Manage streak</summary>
            <p>Turning this off clears saved daily rounds in this browser.</p>
            <button onClick={toggle}>Turn off and clear daily scores</button>
          </details>
        )}
      </div>
      {rows && (
        <ol className="gc-week" aria-label="First scores for the past seven days">
          {week.map(({ day: d, score }) => (
            <li key={d} className={score === undefined ? '' : 'gc-played'}>
              <small>
                {d === day
                  ? 'Today'
                  : new Date(d * 86400000).toLocaleDateString('en-IN', {
                      weekday: 'short',
                      timeZone: 'UTC',
                    })}
              </small>
              <strong>
                {score === undefined ? <span aria-label="No round">—</span> : score + '/5'}
              </strong>
            </li>
          ))}
        </ol>
      )}
      <small>
        {rows
          ? todayScore === undefined
            ? 'Finish today’s round to extend your streak.'
            : 'First score saved. Retrying won’t replace it.'
          : 'Optional. Keep the first score, date and missed topics for each day here for up to 365 rounds. Anyone sharing this browser can see them.'}
      </small>
      {error && <p role="alert">{error}</p>}
    </section>
  )
}

export function DailyFeedback({ result, rows, day, match, questions }) {
  const [retried, choose] = useState(null)
  const drill = nextDrill(result, rows || [], day)
  const focus = drill && strands[drill.index]
  const q = drill && questions[drill.index]
  return (
    <>
      <section className="la-card">
        <div className="gc-score">
          <div>
            <small>
              Daily interview ·{' '}
              {new Date(day * 86400000).toLocaleDateString('en-IN', { timeZone: 'UTC' })}
            </small>
            <h2>
              {match
                ? result.score === match.score
                  ? 'Tie'
                  : result.score > match.score
                    ? 'You lead'
                    : 'Friend leads'
                : 'Your result'}
            </h2>
          </div>
          <strong>{result.score} / 5</strong>
        </div>
        {match && <p>Your friend shared {match.score}/5. Scores are self-reported.</p>}
        <PracticeShare kind="daily" day={day} score={result.score} />
      </section>
      <section className="la-card">
        <h2>{drill ? 'Practise next · ' + focus[0] : 'Take the next step'}</h2>
        {drill ? (
          <>
            <p>
              {drill.count > 1 &&
                'You missed this topic in ' + drill.count + ' rounds in the last seven days. '}
              {focus[2]}
            </p>
            <p>
              <strong>Retry without changing your score</strong>
            </p>
            <p>{q.prompt}</p>
            <div className="la-choice gc-choices">
              {q.options.map((option, i) => (
                <button key={option} aria-pressed={retried === i} onClick={() => choose(i)}>
                  {retried === i && retried === q.key && <Check size={16} />} {option}
                </button>
              ))}
            </div>
            {retried !== null && (
              <p role="status">
                {retried === q.key ? 'Correct. ' + q.why : 'Try again or check the explanation below.'}
              </p>
            )}
            <a href={focus[1]}>Open {focus[0].toLowerCase()} practice →</a>
          </>
        ) : (
          <p>
            All five right. Give yourself one minute to explain the hardest answer without notes. Then
            ask a friend to change one assumption and try it again.
          </p>
        )}
        <p>
          <a href="/prep-coach">Plan your next seven days</a> ·{' '}
          <a href="/interview-readiness">Check interview readiness</a>
        </p>
        <small>
          Practice suggestions use this round and any earlier daily results saved in this browser.
        </small>
      </section>
    </>
  )
}
