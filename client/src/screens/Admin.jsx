import SupportInbox from '../contact/Inbox'
import GrowthMetrics from '../growth/GrowthMetrics'
import PilotInbox from '../launch/PilotInbox'
import PracticeActivity from './PracticeActivity'
import Studio from '../studio/Studio'
import {Moderation} from '../prep/Community'
import { useEffect, useState } from 'react'
import { listUsers } from '../api'

function joined(value) {
  const date = new Date(value)
  if (Number.isNaN(date.getTime())) return value || '—'
  return date.toLocaleString(undefined, {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
    hour: 'numeric',
    minute: '2-digit',
  })
}

export default function Admin({ onBack }) {
  const [activity,setActivity]=useState([])
  const [users, setUsers] = useState([])
  const [recent, setRecent] = useState([])
  const [totals, setTotals] = useState(null)
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    listUsers()
      .then((data) => {
        setActivity(data.activity || [])
        setUsers(data.users)
        setRecent(data.recent || [])
        setTotals(data.totals || null)
      })
      .catch((err) => setError(err.message))
      .finally(() => setLoading(false))
  }, [])

  return (
    <main className="wrap">
      {totals && <SupportInbox/>}
      <Studio/>
      {totals && <><GrowthMetrics/><PilotInbox/></>}
      <section className="panel">
        <div className="panel-head">
          <h2>Users</h2>
          <button className="text-btn" type="button" onClick={onBack}>Home</button>
        </div>
        <p className="lede">Accounts and recent mocks saved in the database.</p>
        {loading && <p>Loading…</p>}
        {error && <p className="error">{error}</p>}
        {totals && (
          <div className="stat-row">
            <p><strong>{totals.accounts}</strong><span>Accounts</span></p>
            <p><strong>{totals.mocks}</strong><span>Mocks started</span></p>
            <p><strong>{totals.finished}</strong><span>Mocks finished</span></p>
          </div>
        )}
        {!loading && !error && !!recent.length && (
          <>
            <h3>Recent mocks</h3>
            <ul className="user-list">
              {recent.map((item) => (
                <li key={item.id}>
                  <div>
                    <strong>{item.name}</strong>
                    <span>{item.email || 'Guest'}</span>
                  </div>
                  <p>{item.role} · {item.round} · {item.level} · {item.status === 'completed' ? 'Finished' : 'In progress'}</p>
                  <p>
                    {item.score == null ? 'No score yet' : `Score ${Math.round(item.score)}`}
                    {' · '}
                    {joined(item.createdAt)}
                  </p>
                </li>
              ))}
            </ul>
          </>
        )}
        {!loading && !error && !users.length && <p>No accounts yet.</p>}
        {!loading && !error && !!users.length && (
          <>
            <h3>Accounts</h3>
            <ul className="user-list">
              {users.map((item) => (
                <li key={item.id}>
                  <div>
                    <strong>{item.name}</strong>
                    <span>{item.email}</span>
                  </div>
                  <p>
                    {item.role || 'No profile yet'}
                    {item.company ? ` · ${item.company}` : ''}
                    {(item.experience || item.goal) && ` · ${[item.experience, item.goal].filter(Boolean).join(', ')}`}
                  </p>
                  <p>{item.completed} finished · {item.interviews} started · Joined {joined(item.createdAt)}</p>
                </li>
              ))}
            </ul>
          </>
        )}
      </section>
      {!loading&&!error&&<PracticeActivity rows={activity}/>}
      <Moderation/>
    </main>
  )
}
