import { useEffect, useRef, useState } from 'react'

const examples = {
  sumPositives: [
    [[2, -1, 4, 0], 6],
    [[-1], 0],
    [[], 0],
  ],
  vowelCount: [
    ['Interview', 4],
    ['code', 2],
    ['sky', 0],
  ],
  unique: [
    [
      ['react', 'sql', 'react'],
      ['react', 'sql'],
    ],
    [
      [2, 1, 2],
      [2, 1],
    ],
    [[], []],
  ],
  groupByCity: [
    [
      [
        { name: 'Ada', city: 'Pune' },
        { name: 'Sam', city: 'Pune' },
      ],
      { Pune: ['Ada', 'Sam'] },
    ],
    [[], {}],
  ],
  mostExpensive: [
    [
      [
        { name: 'ink', price: 2 },
        { name: 'cup', price: 3 },
      ],
      'cup',
    ],
    [[{ name: 'pen', price: 1 }], 'pen'],
  ],
  pageLimit: [
    [{ limit: '10' }, 10],
    [{}, 20],
    [{ limit: '-2' }, 20],
  ],
  reverseList: [
    [
      [1, 2, 3],
      [3, 2, 1],
    ],
    [[], []],
  ],
  emailDomain: [
    ['ada@shop.test', 'shop.test'],
    ['bob@local', 'local'],
  ],
  clamp: [
    [[12, 0, 10], 10],
    [[-4, 0, 10], 0],
    [[1, 0, 10], 1],
  ],
  memberNames: [
    [
      [{ members: ['Ada'] }, { members: ['Bob', 'Hal'] }],
      ['Ada', 'Bob', 'Hal'],
    ],
    [[], []],
  ],
  slug: [
    ['Red Shoes', 'red-shoes'],
    ['APPLE', 'apple'],
  ],
  readJson: [
    ['{"a":1}', { a: 1 }],
    ['bad', null],
  ],
  smallest: [
    [[3, -4, 1], -4],
    [[2], 2],
  ],
  pairAverage: [
    [
      [2, 4, 6],
      [3, 5],
    ],
    [[3], []],
  ],
  mostCommon: [
    [['a', 'b', 'a'], 'a'],
    [['dog'], 'dog'],
  ],
}
export function useRunner() {
  const [report, setReport] = useState(null),
    [busy, setBusy] = useState(false)
  const current = useRef()
  useEffect(
    () => () => {
      current.current?.terminate()
      current.current = null
    },
    [],
  )
  function run(code, cases, onDone, language = 'js') {
    setReport(null)
    let worker
    try {
      worker = new Worker(new URL('./runner.js', import.meta.url), { type: 'module' })
    } catch {
      setReport({ error: 'This browser could not start a worker.' })
      return
    }
    setBusy(true)
    current.current = worker
    let timer = setTimeout(
      () => finish({ error: 'Runner download timed out. Check your connection and retry.' }),
      30000,
    )
    function finish(data) {
      clearTimeout(timer)
      worker.terminate()
      if (current.current !== worker) return
      current.current = null
      setBusy(false)
      setReport(data)
      if (data.results) onDone?.(data.results)
    }
    worker.onerror = () => finish({ error: 'Runner unavailable. Reload and try again.' })
    worker.onmessage = ({ data }) => {
      if (!data.ready) return finish(data)
      clearTimeout(timer)
      timer = setTimeout(
        () => finish({ error: 'Execution timed out.' }),
        language === 'js' ? 7000 : 15000,
      )
    }
    worker.postMessage({ code, cases, language })
  }
  return {
    run,
    busy,
    report,
    clear: () => {
      current.current?.terminate()
      current.current = null
      setReport(null)
      setBusy(false)
    },
  }
}
export default function MockTests({ prompt, code }) {
  const name = prompt.match(/Write a JavaScript function (\w+)\(/)?.[1]
  const { run, busy, report } = useRunner()
  const [last, setLastCode] = useState('')
  if (!Object.hasOwn(examples, name)) return null
  const cases = examples[name]
  return (
    <div className="prep">
      <div className="row">
        <button
          type="button"
          className="btn"
          disabled={busy || !code.trim()}
          onClick={() => {
            setLastCode(code)
            run(
              code +
                '\n;function solve(x){return ' +
                name +
                '(' +
                (name === 'clamp' ? '...x' : 'x') +
                ')} ',
              cases,
            )
          }}
        >
          {busy ? 'Running…' : 'Run JavaScript tests'}
        </button>
        <small>Runs in your browser. Mock scoring is separate.</small>
      </div>
      {code === last && report && (
        <p role="status">
          {report.error ||
            report.results.map((r, i) => (
              <small key={i}>
                {r.ok ? '✓' : '×'} {JSON.stringify(cases[i][0])} · Expected{' '}
                {JSON.stringify(cases[i][1])}, got {r.actual}
              </small>
            ))}
        </p>
      )}
    </div>
  )
}
