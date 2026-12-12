import { track as countPractice } from '../prep/tracking'
import { useState, useEffect } from 'react'
import { Editor } from '../prep/Coding'
import { read, save, record } from '../prep/logic'
import { Share } from '../prep/Practice'
import Scorecard from '../prep/Scorecard'
import { request } from '../api'
import { rotation, solvedStreak, average } from './challenges'
import { CalendarReminder } from './Reminders'

function Daily() {
  const [
    {
      daily: [topic, ...task],
      date,
    },
  ] = useState(rotation)
  const [dates, setDates] = useState(() => read('solved-days'))
  const [message, notify] = useState('')
  const done = dates.includes(date)
  function finish(score) {
    if (score !== 100 || done) return
    if (rotation().date !== date) {
      notify('A new challenge is available. Refresh for today’s problem.')
      return
    }
    countPractice('daily_pass')
    const next = [...dates, date].slice(-400)
    if (save('solved-days', next)) setDates(next)
    else notify('Enable local storage to keep your streak.')
  }
  return (
    <>
      <section className="sheet focus">
        <div className="row between">
          <b>
            {date} · India · {topic}
          </b>
          <strong>{solvedStreak(dates, date)} day coding streak</strong>
        </div>
        <p role="status">
          {message ||
            (done
              ? 'All tests passed today. Come back tomorrow for the next problem.'
              : 'Submit all tests and pass every case to extend your streak on this device.')}
        </p>
        <div className="row">
          <Share
            path={'/dsa-sheet?task=' + encodeURIComponent(task[0])}
            text={'Can you solve “' + task[0] + '”?'}
            whatsapp
          />
          <a href="/weekly-coding-contest">Weekly contest →</a>
        </div>
      </section>
      <Editor task={task} onResult={finish} />
      <CalendarReminder />
    </>
  )
}
function ContestBoard({ user, week, best }) {
  const [data, setData] = useState(null),
    [message, notify] = useState(''),
    [busy, setBusy] = useState(false)
  useEffect(() => {
    if (!user) return
    let ignore = false
    request('/api/contest')
      .then((x) => {
        if (!ignore) setData(x)
      })
      .catch((e) => {
        if (!ignore) notify(e.message)
      })
    return () => {
      ignore = true
    }
  }, [user?.id])
  async function submit(action) {
    setBusy(true)
    notify('')
    try {
      const result = await request(
        '/api/contest',
        action
          ? {
              method: 'POST',
              body: JSON.stringify({
                action,
                week,
                alias: data.alias,
                ...(action === 'share' ? { score: best } : {}),
              }),
            }
          : undefined,
      )
      setData(result)
      if (action)
        notify(
          action === 'share'
            ? 'Your best score is visible to this group.'
            : 'Your score was removed.',
        )
    } catch (e) {
      notify(e.message)
    } finally {
      setBusy(false)
    }
  }
  const mine = data?.rows?.find((x) => x.alias === data.alias)
  return (
    <section className="sheet">
      <h2>Campus contest leaderboard</h2>
      <p>
        Weekly practice scores are self-reported. Your campus group sees only your random alias and
        the score you choose to share. Your code stays on this page.
      </p>
      {!user || (!data?.alias && data) ? (
        <a href="/campus">Sign in and join a private placement group →</a>
      ) : (
        data?.alias && (
          <>
            <div className="row">
              <b>Your alias · {data.alias}</b>
              <a href="/campus">Manage group</a>
            </div>
            {data.rows.length ? (
              data.rows.map((row) => (
                <div className="row between" key={row.alias}>
                  <span>
                    #{row.position} · {row.alias}
                    {row.alias === data.alias ? ' (you)' : ''}
                  </span>
                  <strong>{row.score}/100</strong>
                </div>
              ))
            ) : (
              <small>No shared scores yet.</small>
            )}
            <div className="row">
              {Number.isInteger(best) && (!mine || mine.score < best) && (
                <button className="btn primary" onClick={() => submit('share')} disabled={busy}>
                  Share {best}/100 with my group
                </button>
              )}
              {mine && (
                <button className="btn" onClick={() => submit('remove')} disabled={busy}>
                  Remove my score
                </button>
              )}
              <button className="text-btn" disabled={busy} onClick={() => submit()}>
                Refresh scores
              </button>
            </div>
          </>
        )
      )}
      {message && <p role="status">{message}</p>}
    </section>
  )
}
function Contest({ user }) {
  const [{ week, next, tasks }] = useState(rotation)
  const [clock, tick] = useState(Date.now)
  const [end, deadline] = useState(0)
  const [scores, setScores] = useState([null, null, null])
  const [report, review] = useState(null)
  const [active, select] = useState(0)
  const bestKey = 'contest-best:' + (user?.id || 'guest')
  const [best, setBest] = useState(() => {
    const last = read(bestKey, {})
    return last.week === week ? last.score : null
  })
  const [notice, warn] = useState('')
  function start() {
    if (week !== rotation().week) {
      location.reload()
      return
    }
    const now = Date.now()
    review(null)
    select(0)
    setScores([null, null, null])
    tick(now)
    deadline(now + 30 * 60000)
  }
  function finish() {
    deadline(0)
    countPractice('contest_complete')
    const result = average(scores)
    review(result)
    if (week === rotation().week) {
      const top = Math.max(result, best ?? 0)
      setBest(top)
      if (!save(bestKey, { week, score: top }))
        warn('Allow storage to save this week’s best score.')
      record('Weekly coding contest ' + week, result, 'dsa')
    } else warn('A new contest has started. Refresh to enter the new week.')
    window.scrollTo(0, 0)
  }
  useEffect(() => {
    if (!end) return
    const timer = setInterval(() => tick(Date.now()), 500)
    return () => clearInterval(timer)
  }, [end])
  useEffect(() => {
    if (end && clock >= end) finish()
  }, [clock, end])
  const left = Math.max(0, Math.ceil((end - clock) / 1000))
  if (end)
    return (
      <>
        <div className="row between nqt-clock">
          <strong role="timer">
            {Math.floor(left / 60)}∶{String(left % 60).padStart(2, '0')}
          </strong>
          <span>{scores.filter((x) => x !== null).length}/3 submitted</span>
          <button
            className="btn"
            onClick={() => {
              if (
                scores.every((x) => x !== null) ||
                confirm('Unsubmitted tasks count as zero. Finish this attempt?')
              )
                finish()
            }}
          >
            Finish contest
          </button>
        </div>
        <p>
          Submit all tests for each task. Editing the code clears its score. Switching tasks keeps
          your drafts.
        </p>
        <div className="row">
          {tasks.map(([topic, name], i) => (
            <button
              key={name}
              className={'btn ' + (active === i ? 'primary' : '')}
              aria-current={active === i ? 'step' : undefined}
              onClick={() => select(i)}
            >
              {i + 1} · {topic} {scores[i] === null ? '' : scores[i] + '%'}
            </button>
          ))}
        </div>
        {tasks.map(([, name, ...rest], i) => (
          <div hidden={i !== active} key={name}>
            <Editor
              task={[name, ...rest]}
              exam
              onEdit={() => setScores((prev) => prev.map((v, j) => (j === i ? null : v)))}
              onResult={(value) => {
                if (Date.now() < end) setScores((prev) => prev.map((v, j) => (j === i ? value : v)))
              }}
            />
          </div>
        ))}
      </>
    )
  return (
    <>
      <section className="sheet focus">
        <div className="row between">
          <b>Week of {week} · India</b>
          <span>Next set · {next}</span>
        </div>
        <h2>
          {report === null ? 'Three problems in 30 minutes' : 'Your result · ' + report + '/100'}
        </h2>
        <p>
          Each problem counts equally. Your score is the average percentage of tests passed.
          Unsubmitted tasks score zero. Refreshing ends the attempt.
        </p>
        {tasks.map(([topic, name], i) => (
          <div key={name} className="row between">
            {report === null ? (
              <span>
                {i + 1}. {topic}
              </span>
            ) : (
              <a href={'/dsa-sheet?task=' + encodeURIComponent(name)}>{name} · Review solution</a>
            )}
            {report !== null && <b>{scores[i] === null ? 'Skipped' : scores[i] + '%'}</b>}
          </div>
        ))}
        <div className="row">
          <button className="btn primary" onClick={start}>
            {report === null ? 'Start contest' : 'Try again'}
          </button>
          {best !== null && <b>Personal best · {best}/100</b>}
          <a href="/daily-coding-challenge">Daily challenge</a>
        </div>
        {report !== null ? (
          <Scorecard score={report} contest />
        ) : (
          <Share
            path="/weekly-coding-contest"
            text="Can you solve three coding problems in 30 minutes?"
            whatsapp
          />
        )}
        {notice && <small role="alert">{notice}</small>}
      </section>
      <ContestBoard key={user?.id || 'guest'} user={user} week={week} best={best} />
    </>
  )
}
export default function Arena({ slug, user }) {
  return slug === 'daily-coding-challenge' ? (
    <Daily />
  ) : (
    <Contest key={user?.id || 'guest'} user={user} />
  )
}
