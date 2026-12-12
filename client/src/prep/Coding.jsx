import { useRunner } from './MockTests'
import { useState } from 'react'
import { record } from './logic'
const tasks = [
  [
    'Remove duplicates',
    'Return unique numbers in their original order.',
    [
      [
        [1, 1, 2],
        [1, 2],
      ],
      [
        [3, 2, 3],
        [3, 2],
      ],
      [[], []],
      [
        [-1, 0, -1],
        [-1, 0],
      ],
      [[0, 0], [0]],
    ],
    'A Set preserves insertion order. Try a loop with a separate output array too.',
    'return [...new Set(input)]',
    'O(n) expected time and O(n) space',
  ],
  [
    'First unique character',
    'Return the first non-repeating character in a lowercase English string, or an empty string.',
    [
      ['hello', 'h'],
      ['aabbc', 'c'],
      ['', ''],
      ['abab', ''],
      ['abac', 'b'],
    ],
    'Count the characters, then walk the string again.',
    'const freq = {}\nfor (const c of input) freq[c] = (freq[c] || 0) + 1\nreturn [...input].find(c => freq[c] === 1) || ""',
    'O(n) time and O(n) space including the spread',
  ],
  [
    'Best running total',
    'Return the largest sum of a contiguous subarray. Return zero for an empty array only.',
    [
      [[1, -5, 3, 2], 5],
      [[3, 4], 7],
      [[], 0],
      [[-7, -1], -1],
      [[0, -3, 5], 5],
    ],
    'Track the best total ending at each position and the largest so far.',
    'if (!input.length) return 0\nlet sum = 0, best = -Infinity\nfor (const x of input) { sum = Math.max(x, sum + x); best = Math.max(best, sum) }\nreturn best',
    'O(n) time and O(1) extra space',
  ],
]
export default function Coding() {
  const [index, setIndex] = useState(0)
  return (
    <>
      <select aria-label="Problem" value={index} onChange={(e) => setIndex(+e.target.value)}>
        {tasks.map(([name], i) => (
          <option key={name} value={i}>
            {name}
          </option>
        ))}
      </select>
      <Editor key={index} task={tasks[index]} />
    </>
  )
}
function Editor({ task: [name, prompt, cases, hint, answer, cost] }) {
  const [code, setCode] = useState('function solve(input) {\n  // Your solution here\n}')
  const { report, clear, busy, run: execute } = useRunner()
  function run(full) {
    execute(code, full ? cases : cases.slice(0, 2), (results) => {
      if (full)
        record(
          'code-' + name,
          Math.round((100 * results.filter((r) => r.ok).length) / cases.length),
          'dsa',
        )
    })
  }
  return (
    <div className="split">
      <section className="sheet">
        <h2>{name}</h2>
        <p>{prompt}</p>
        <textarea
          className="code"
          aria-label="JavaScript solution"
          disabled={busy}
          maxLength={12000}
          spellCheck={false}
          value={code}
          onChange={(e) => {
            setCode(e.target.value)
            clear()
          }}
        />
        <div className="row">
          <button disabled={busy} className="btn primary" onClick={() => run(false)}>
            {busy ? 'Running…' : 'Run examples'}
          </button>
          <button disabled={busy} className="btn" onClick={() => run(true)}>
            Submit · all tests
          </button>
        </div>
        {report?.error && <p role="alert">{report.error}</p>}
        {report?.results && (
          <div role="status">
            <strong>
              {report.results.filter((r) => r.ok).length} / {report.results.length} passed
            </strong>
            {report.results.map(({ ok, actual }, i) => (
              <p key={i}>
                {ok ? '✓' : '×'} Test {i + 1} {i < 2 ? ' · Returned ' + actual : ' · Extra case'}
              </p>
            ))}
          </div>
        )}
      </section>
      <aside className="sheet">
        <h3>Examples</h3>
        {cases.slice(0, 2).map(([x, y], i) => (
          <code key={i}>
            {JSON.stringify(x)} → {JSON.stringify(y)}
          </code>
        ))}
        <details>
          <summary>Hint</summary>
          <p>{hint}</p>
        </details>
        <details>
          <summary>Reference solution</summary>
          <pre>{answer}</pre>
          {cost}
        </details>
        <small>
          QuickJS runs locally with time and memory limits. Extra cases are for self-practice only.
        </small>
      </aside>
    </div>
  )
}
