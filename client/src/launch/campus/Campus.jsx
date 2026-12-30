import { lazy, Suspense, useCallback, useEffect, useRef, useState } from 'react'
import { ArrowUpRight, RefreshCw, School, Users } from 'lucide-react'
import { request } from '../../api'
import League from './League'
import Review from './Review'
import './campus.css'
const Battle = lazy(() => import('./Battle'))

function useRoom(battle) {
  const [data, set] = useState(null)
  const [message, notice] = useState('')
  const [busy, block] = useState(false)
  const current = useRef(0)
  const load = useCallback(
    async (body, quiet = false) => {
      const n = ++current.current
      if (!quiet) block(true)
      try {
        const result = await request(
          '/api/' + (battle ? 'battle' : 'league'),
          body ? { method: 'POST', body: JSON.stringify(body) } : undefined,
        )
        if (n !== current.current) return
        set({ ...result, received: Date.now() })
        notice('')
        return result
      } catch (e) {
        if (n === current.current) notice(e.message)
      } finally {
        if (n === current.current) block(false)
      }
    },
    [battle],
  )
  useEffect(() => {
    load()
    return () => {
      current.current++
    }
  }, [load])
  const match = data?.match
  useEffect(() => {
    if (!battle || !match || match.finished || busy || message) return
    const refresh = () => {
      if (!document.hidden) load(null, true)
    }
    const timer = setTimeout(refresh, match.waiting ? 9000 : 7000)
    document.addEventListener('visibilitychange', refresh)
    return () => {
      clearTimeout(timer)
      document.removeEventListener('visibilitychange', refresh)
    }
  }, [battle, match, busy, message, load])
  const send = (options) => load({ ...options, guard: data.guard })
  return { data, busy, message, send, refresh: () => load() }
}
export default function Campus({ slug }) {
  const battle = slug === 'code-battle',
    peer = slug === 'peer-review'
  const { data, busy, send, refresh, message } = useRoom(battle)
  const connected = data?.signedIn && (battle || data.group)
  return (
    <div className="cl-zone">
      <div className="cl-tools">
        <div className="la-row">
          <a className="cl-link" href="/campus" target="_blank" rel="noopener noreferrer">
            Placement groups <ArrowUpRight size={15} />
          </a>
          {!peer && (
            <a className="cl-link" href="/peer-review">
              Peer feedback
            </a>
          )}
          {!battle && (
            <a className="cl-link" href="/code-battle">
              Code battle
            </a>
          )}
          {(battle || peer) && (
            <a className="cl-link" href="/college-league">
              College league
            </a>
          )}
        </div>
        <button disabled={busy} className="la-btn secondary" onClick={refresh}>
          <RefreshCw size={15} /> Refresh
        </button>
      </div>
      {message && <p role="alert">{message} Use Refresh to check the latest status.</p>}
      {!data && !message && <p className="la-wait" role="status">Checking your session…</p>}
      {data?.temporary && (
        <small>Preview session. Shared activity resets when the test server restarts.</small>
      )}
      {data && !connected && (
        <section className="cl-welcome">
          <span className="cl-medal">
            <Users size={24} />
          </span>
          <div>
            <h2>
              {battle
                ? 'Invite a friend for five minutes'
                : data.signedIn
                  ? 'Join a placement group'
                  : 'Sign in to practise together'}
            </h2>
            <p>
              {battle
                ? 'Sign in to host or accept a private challenge. No campus group is required.'
                : peer
                  ? 'Exchange structured interview answers inside one placement group.'
                  : 'Create a group to assign quizzes or join with a classmate’s private invite code.'}{' '}
              Open the campus page, then return here and refresh.
            </p>
          </div>
          <a href="/campus" target="_blank" rel="noopener noreferrer" className="la-btn">
            {data.signedIn ? 'Manage group' : 'Sign in'} <ArrowUpRight size={17} />
          </a>
        </section>
      )}
      {data?.group && (
        <div className="cl-status">
          <School size={19} />
          <b>{data.team}</b>
          <span>{data.members} members</span>
          <span>Week of {data.week} · IST</span>
          {data.captain && <strong>Team lead</strong>}
        </div>
      )}
      {data && (
        <Suspense fallback={<p>Opening practice…</p>}>
          {battle ? (
            <Battle key={data.guard || 'guest'} {...{ data, busy, send }} />
          ) : peer ? (
            <Review key={data.guard || 'sample'} {...{ data, busy, send }} />
          ) : (
            <League key={data.guard || 'sample'} {...{ data, busy, send }} />
          )}
        </Suspense>
      )}
    </div>
  )
}
