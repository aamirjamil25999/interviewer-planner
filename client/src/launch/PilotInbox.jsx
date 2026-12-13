import { useState } from 'react'
import { request } from '../api'
import { offers } from './offers.mjs'
export default function PilotInbox() {
  const [data, set] = useState(),
    [busy, run] = useState(false),
    [error, fail] = useState('')
  async function load(row) {
    if (busy) return
    run(true)
    fail('')
    try {
      set(
        await request(
          '/api/admin/pilots',
          row
            ? {
                method: 'POST',
                body: JSON.stringify({
                  token: data.guard,
                  member: row.member,
                  offer: row.offer,
                  requested: row.requested,
                  reviewed: !row.reviewed,
                }),
              }
            : {},
        ),
      )
    } catch (e) {
      fail(e.message)
    } finally {
      run(false)
    }
  }
  return (
    <section className="panel">
      <div className="panel-head">
        <h2>Pilot requests</h2>
        <button type="button" disabled={busy} className="btn" onClick={() => load()}>
          {data ? 'Refresh' : 'Load requests'}
        </button>
      </div>
      <p>
        These are enquiries, not sales. Use the account email only for the requested pilot. Refresh to check
        withdrawals before contacting anyone.
      </p>
      {error && <p role="alert">{error}</p>}
      {data && (
        <>
          <p>
            {data.totals
              .map((r) => offers[r.offer][0] + ' · ' + r.waiting + ' new / ' + r.total)
              .join(' · ') || 'No requests yet.'}
          </p>
          <div style={{ overflowX: 'auto' }}>
            <table>
              <thead>
                <tr>
                  <th>Account</th>
                  <th>Offer</th>
                  <th>Requested</th>
                  <th>Review</th>
                </tr>
              </thead>
              <tbody>
                {data.items.map((i) => (
                  <tr key={i.member + i.offer}>
                    <td>{i.email}</td>
                    <td>{offers[i.offer][0]}</td>
                    <td>{new Date(i.requested).toLocaleDateString()}</td>
                    <td>
                      <button className="btn" disabled={busy} onClick={() => load(i)}>
                        {i.reviewed ? 'Reopen' : 'Mark reviewed'}
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          {data.items.length === 100 && <small>Latest 100 with unreviewed requests first.</small>}
        </>
      )}
    </section>
  )
}
