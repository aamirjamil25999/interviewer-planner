import { useState } from 'react'
import { operations, queuePrompt, queueExplanation, trace } from './queue.mjs'
const example = ['add', 'replace', 'double']
export default function Queue() {
  const [steps, set] = useState(example)
  const rows = trace(steps)
  return (
    <div>
      <h3>{queuePrompt}</h3>
      <p>{queueExplanation}</p>
      <p>Change a step below. All three calls run in one click handler.</p>
      {steps.map((step, i) => (
        <label className="row" key={i}>
          <span>Step {i + 1}</span>
          <select
            value={step}
            onChange={(e) => set(steps.map((s, j) => (i === j ? e.target.value : s)))}
          >
            {Object.entries(operations).map(([key, [expression]]) => (
              <option key={key} value={key}>
                setCount({expression})
              </option>
            ))}
          </select>
        </label>
      ))}
      <p aria-live="polite">
        <strong>Pending state</strong> · 3{' '}
        {rows.map(({ after }, i) => (
          <span key={i}> → {after}</span>
        ))}
      </p>
      <button className="btn" onClick={() => set(example)}>
        Reset steps
      </button>
      <p>
        <a href="/react-debugging-interview">Next, debug a React component →</a>
      </p>
    </div>
  )
}
