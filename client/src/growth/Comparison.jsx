import { useEffect, useState } from 'react'
import { request } from '../api'
import { loadProgress } from '../setupStore'
import { SKILL_LABELS } from '../meta'
import { comparison, sessions } from './compare.mjs'
import { Printer } from 'lucide-react'
const label = (r) =>
  [
    new Date(r.at).toLocaleString('en-IN', { dateStyle: 'medium', timeStyle: 'short' }),
    r.role,
    r.level,
    r.round,
    Math.round(r.score) + '/100',
  ]
    .filter(Boolean)
    .join(' · ')
const delta = (n) => (n == null ? '—' : n > 0 ? '+' + n : String(n))
const skillName = (k) => (Object.hasOwn(SKILL_LABELS, k) ? SKILL_LABELS[k] : k)
export default function Comparison({ user, login }) {
  const [device, local] = useState(false)
  const source = user && !device ? 'account' : 'device'
  return (
    <>
      {user ? (
        <div className="la-row">
          <button aria-pressed={!device} onClick={() => local(false)}>
            My account
          </button>
          <button aria-pressed={device} onClick={() => local(true)}>
            This browser
          </button>
        </div>
      ) : (
        <button onClick={login}>Log in for account history</button>
      )}
      <History key={source + (user?.id || '')} source={source} />
    </>
  )
}
function History({ source }) {
  const [rows, load] = useState(null),
    [error, fail] = useState(''),
    [version, retry] = useState(0),
    [x, first] = useState(1),
    [y, second] = useState(0)
  useEffect(() => {
    if (source === 'device') {
      load(sessions(loadProgress()))
      return
    }
    const c = new AbortController()
    request('/api/comparison', { signal: c.signal })
      .then((d) => {
        if (!c.signal.aborted) load(sessions(d.interviews))
      })
      .catch((e) => {
        if (!c.signal.aborted) fail(e.message)
      })
    return () => c.abort()
  }, [source, version])
  if (error)
    return (
      <p role="alert">
        {error}{' '}
        <button
          onClick={() => {
            fail('')
            retry(version + 1)
          }}
        >
          Retry
        </button>
      </p>
    )
  if (!rows) return <p role="status">Loading completed interviews…</p>
  const score = comparison(rows[x], rows[y])
  return (
    <>
      <p>
        {source === 'account'
          ? 'Up to 20 completed account interviews.'
          : 'Up to eight summaries recorded in this browser. These can include other people on a shared device.'}
      </p>
      {!score ? (
        <section className="la-card">
          <h2>{rows.length ? 'One more mock to compare' : 'Start with two mock interviews'}</h2>
          {rows.length > 0 && <p>First result · {label(rows[0])}</p>}
          <p>
            Finish two rounds at the same level. Compare your scores, then rehearse the skill with the most
            room to improve.
          </p>
          <a className="la-btn" href="/#practice">
            Start a mock →
          </a>
        </section>
      ) : (
        <>
          <div className="la-split">
            {[
              [x, first, y],
              [y, second, x],
            ].map(([v, choose, other], i) => (
              <label key={i}>
                Interview {i + 1}
                <select value={v} onChange={(e) => choose(+e.target.value)}>
                  {rows.map((r, n) => (
                    <option key={r.id} value={n} disabled={n === other}>
                      {label(r)}
                    </option>
                  ))}
                </select>
              </label>
            ))}
          </div>
          <article className="la-card mp-print">
            <h2>Mock interview progress</h2>
            <p>
              Earlier · {label(score.older)}
              <br />
              Later · {label(score.newer)}
            </p>
            <h3>
              {Math.round(score.older.score)} → {Math.round(score.newer.score)} / 100 · {delta(score.change)}{' '}
              points
            </h3>
            {source === 'device' ? (
              <p>
                Browser summaries omit the role, round and level. Check that these matched before comparing
                your scores.
              </p>
            ) : !score.same && (
              <p>
                Check whether both roles, rounds and levels match. A change in questions can affect the
                comparison.
              </p>
            )}
            <div className="mp-grid">
              <b>Skill /10</b>
              <b>Earlier</b>
              <b>Later</b>
              <b>Change</b>
            </div>
            {score.rows.map((r) => (
              <section key={r.skill} className="mp-grid">
                <span>{skillName(r.skill)}</span>
                <span>{r.from ?? '—'}</span>
                <span>{r.to ?? '—'}</span>
                <strong>{delta(r.delta)}</strong>
              </section>
            ))}
            <p>Skill scores are averages of scored answers. A dash means there was no comparable score.</p>
            {score.retry && (
              <>
                <h3>Next practice · {skillName(score.retry)}</h3>
                <p>
                  Explain one example, name a case where it fails and describe how you would test your fix.
                  Then repeat your original round.
                </p>
              </>
            )}
            <div className="mp-actions">
              <a className="la-btn" href="/#practice">
                Try another mock
              </a>
              <button onClick={() => window.print()}>
                <Printer size={17} /> Print or save PDF
              </button>
            </div>
          </article>
        </>
      )}
    </>
  )
}
