import { useState } from 'react'
import { request } from '../api'
import { offers } from '../launch/offers.mjs'
export default function Sandbox() {
  const [config, set] = useState(),
    [link, show] = useState(),
    [status, say] = useState(''),
    [busy, wait] = useState(false),
    [product, choose] = useState('company')
  async function run(action) {
    wait(true)
    say('')
    try {
      const data = await request(
        '/api/admin/test-checkout',
        action
          ? {
              method: 'POST',
              body: JSON.stringify({
                ...(action === 'check' ? link : {}),
                guard: config.guard,
                product,
                action,
              }),
            }
          : {},
      )
      if (!action) set(data)
      else if (action === 'create') show(data)
      else
        say(
          data.verified
            ? 'Test payment verified. No real funds moved.'
            : 'Test status · ' + data.status + '. No confirmed payment.',
        )
    } catch (e) {
      say(e.message)
    } finally {
      wait(false)
    }
  }
  return (
    <details>
      <summary>Checkout testing</summary>
      <p>Student access is free. Only admins can test Razorpay here. Live payments are disabled.</p>
      {!config ? (
        <button className="btn" disabled={busy} onClick={() => run()}>
          Check sandbox configuration
        </button>
      ) : !config.enabled ? (
        <p>
          Sandbox is off. Set RAZORPAY_TEST_KEY_ID and RAZORPAY_TEST_KEY_SECRET on the server to enable it.
          Only test keys are accepted.
        </p>
      ) : (
        <>
          <select
            aria-label="Test product"
            disabled={busy}
            value={product}
            onChange={(e) => {
              choose(e.target.value)
              show(null)
              say('')
            }}
          >
            {['company', 'report', 'pro'].map((k) => (
              <option value={k} key={k}>
                {offers[k][0]} · {offers[k][1]}
              </option>
            ))}
          </select>
          {!link ? (
            <button disabled={busy} className="btn" onClick={() => run('create')}>
              Create a test link
            </button>
          ) : (
            <p>
              <a className="btn" target="_blank" href={link.url} rel="noopener noreferrer">
                Test checkout
              </a>{' '}
              <button className="btn" disabled={busy} onClick={() => run('check')}>
                Verify test status
              </button>
            </p>
          )}
        </>
      )}
      <p role="status">{status}</p>
    </details>
  )
}
