import { useState, useEffect, useRef } from 'react'
import { Plus, X, Play, RotateCcw, GitBranch, GitCommitHorizontal } from 'lucide-react'
import { workshopJoin, students, initialRows, queryText, initialGit, applyGit, compare } from './models.mjs'

function Table({ name, headers, rows, highlight }) {
  return (
    <div className="ll-table">
      <table>
        <caption>{name}</caption>
        <thead>
          <tr>
            {headers.map((h) => (
              <th scope="col" key={h}>
                {h}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {rows.map((row, i) => (
            <tr key={i} className={highlight && highlight(row) ? 'll-light' : ''}>
              {row.map((value, j) => (
                <td key={j}>{value ?? <em>NULL</em>}</td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
      {!rows.length && <small>No rows</small>}
    </div>
  )
}
export function SQLLab() {
  const [rows, edit] = useState(initialRows),
    [left, toggle] = useState(true),
    [topic, filter] = useState(''),
    [where, place] = useState('ON')
  const [focus, select] = useState(0)
  const [student, choose] = useState(3),
    [workshop, set] = useState('SQL')
  const subjects = ['SQL', 'React', 'Git']
  const result = workshopJoin(rows, left, topic, where)
  const show = (row) => focus === row[0]
  const reset = () => {
    edit(initialRows)
    toggle(true)
    filter('')
    place('ON')
    select(0)
    choose(3)
    set('SQL')
  }
  return (
    <>
      <div className="ll-pair">
        <section className="la-card">
          <h2>Attendance register</h2>
          <p>Highlight a student to follow their rows through the join.</p>
          <div className="ll-controls">
            {['All', ...students].map((name, i) => (
              <button aria-pressed={focus === i} onClick={() => select(i)} key={name}>
                {name}
              </button>
            ))}
          </div>
          <Table
            name="students"
            rows={students.map((s, i) => [i + 1, s])}
            headers={['id', 'name']}
            highlight={show}
          />
          <Table
            name="attendance"
            headers={['id', 'student', 'topic', 'Edit']}
            highlight={(row) => row[1] === focus}
            rows={rows.map(([key, name], i) => [
              i + 1,
              key,
              name,
              <button
                className="ll-remove"
                aria-label={'Delete visit ' + (i + 1)}
                onClick={() => edit(rows.filter((_, j) => i !== j))}
              >
                <X size={14} />
              </button>,
            ])}
          />
          <div className="ll-controls">
            <select aria-label="New visit student" value={student} onChange={(e) => choose(+e.target.value)}>
              {students.map((name, i) => (
                <option key={name} value={i + 1}>
                  {name}
                </option>
              ))}
            </select>
            <select aria-label="New visit workshop" value={workshop} onChange={(e) => set(e.target.value)}>
              {subjects.map((s) => (
                <option key={s}>{s}</option>
              ))}
            </select>
            <button
              className="la-btn"
              disabled={rows.length >= 9}
              onClick={() => {
                select(student)
                edit([...rows, [student, workshop]])
              }}
            >
              <Plus size={15} />
              Add visit
            </button>
          </div>
          <small>Up to nine visits. Deleting a row renumbers the sample IDs.</small>
        </section>
        <section className="la-card">
          <div className="ll-head">
            <h2>Query builder</h2>
            <button onClick={reset}>
              <RotateCcw size={15} />
              Reset
            </button>
          </div>
          <div className="ll-controls">
            <select
              aria-label="Join type"
              value={left ? 'LEFT' : 'INNER'}
              onChange={(e) => toggle(e.target.value === 'LEFT')}
            >
              <option value="LEFT">LEFT JOIN</option>
              <option value="INNER">INNER JOIN</option>
            </select>
            <select aria-label="Topic filter" value={topic} onChange={(e) => filter(e.target.value)}>
              <option value="">All topics</option>
              {subjects.map((s) => (
                <option key={s}>{s}</option>
              ))}
            </select>
          </div>
          {topic && (
            <div className="ll-controls">
              <span>Filter in</span>
              {['ON', 'WHERE'].map((t) => (
                <button key={t} aria-pressed={where === t} onClick={() => place(t)}>
                  {t}
                </button>
              ))}
            </div>
          )}
          <pre>{queryText(left, topic, where)}</pre>
          <Table name="Result" rows={result} headers={['id', 'name', 'visit', 'topic']} highlight={show} />
          <div className="ll-controls" aria-live="polite">
            <span className="ll-chip">COUNT(*) = {result.length}</span>
            <span className="ll-chip">COUNT(a.id) = {result.filter((row) => row[2] !== null).length}</span>
          </div>
          <p>
            {left && topic && where === 'WHERE'
              ? 'WHERE discards rows that fail the filter, including unmatched NULL rows.'
              : left
                ? 'Every student appears. NULL means no visit met the join condition.'
                : 'Only students with qualifying visits appear.'}
          </p>
          <a href="/learn#/playground">Write your own SQL query →</a>
        </section>
      </div>
    </>
  )
}

export function GitLab() {
  const [repo, save] = useState(initialGit),
    [name, setName] = useState('feature'),
    [message, write] = useState('Update title'),
    [error, setError] = useState('')
  const { work, staged, commits, branch, branches } = repo
  const snapshot = commits[branches[branch]].snapshot
  const pending = compare(work, staged),
    ready = compare(staged, snapshot)
  function act(a, v) {
    setError('')
    try {
      save(applyGit(repo, a, v))
      if (a === 'branch') setName('')
      if (a === 'commit') write('')
    } catch (e) {
      setError(e.message)
    }
  }
  function reset() {
    save(initialGit())
    setError('')
    write('Update title')
    setName('feature')
  }
  return (
    <div className="ll-pair">
      <section className="la-card">
        <div className="ll-head">
          <h2>Working tree</h2>
          <span className="ll-chip">
            <GitBranch size={15} />
            {branch}
          </span>
        </div>
        <p>
          Start a feature branch, edit a file below, stage and commit. Then switch back to main to merge it.
        </p>
        <div className="ll-controls">
          <input
            aria-label="New branch name"
            value={name}
            maxLength={19}
            placeholder="Branch name"
            onChange={(e) => setName(e.target.value)}
          />
          <button onClick={() => act('branch', name)}>Create & switch</button>
        </div>
        {['title', 'subtitle'].map((k) => (
          <label key={k}>
            {k}.txt {pending.includes(k) && '· Modified'}
            <input
              value={work[k]}
              maxLength={48}
              onChange={(e) => act('edit', { file: k, value: e.target.value })}
            />
          </label>
        ))}
        <div className="ll-controls">
          <button disabled={!pending.length} onClick={() => act('stage')}>
            git add .
          </button>
          <small>
            {ready.length} staged · {pending.length} unstaged
          </small>
        </div>
        <Table
          name="Compare snapshots"
          headers={['File', 'Staged', 'Last commit']}
          rows={['title', 'subtitle'].map((k) => [k, staged[k] || '∅', snapshot[k] || '∅'])}
        />
        <div className="ll-controls">
          <input
            aria-label="Commit message"
            value={message}
            maxLength={60}
            placeholder="Commit message"
            onChange={(e) => write(e.target.value)}
          />
          <button className="la-btn" disabled={!ready.length} onClick={() => act('commit', message)}>
            <GitCommitHorizontal size={16} />
            Commit
          </button>
        </div>
        <small>Simulated commands only. No GitHub account or device files are used.</small>
      </section>
      <section className="la-card">
        <div className="ll-head">
          <h2>Branches</h2>
          <button onClick={reset}>
            <RotateCcw size={15} />
            Reset
          </button>
        </div>
        {Object.entries(branches).map(([key, idx]) => (
          <div className="ll-head ll-branch" key={key}>
            <span>
              <strong>{key}</strong> · C{idx}
            </span>
            {branch === key ? (
              <span className="ll-chip">HEAD</span>
            ) : (
              <div className="ll-controls">
                <button aria-label={'Switch to ' + key} onClick={() => act('switch', key)}>
                  Switch
                </button>
                <button aria-label={'Merge ' + key + ' into ' + branch} onClick={() => act('merge', key)}>
                  Merge
                </button>
              </div>
            )}
          </div>
        ))}
        <small>Merge brings the chosen branch into {branch}.</small>
        <pre role="status">{'$ ' + repo.log[0][0] + '\n' + repo.log[0][1]}</pre>
        {error && <p role="alert">{error}</p>}
        <h2>Commit history</h2>
        <ol className="ll-history">
          {commits
            .map(({ message, parents, snapshot }, idx) => (
              <li key={idx}>
                <details open={idx === branches[branch]}>
                  <summary>
                    <strong>C{idx}</strong> {message}
                  </summary>
                  <span>
                    {parents.length ? 'Parent ' + parents.map((p) => 'C' + p).join(' + ') : 'Root commit'}
                  </span>
                  <p>
                    Title · {snapshot.title || '∅'}
                    <br />
                    Subtitle · {snapshot.subtitle || '∅'}
                  </p>
                </details>
              </li>
            ))
            .reverse()}
        </ol>
        <details>
          <summary>Command log</summary>
          {repo.log.map(([cmd, detail], i) => (
            <pre key={i}>{cmd + '\n' + detail}</pre>
          ))}
        </details>
      </section>
    </div>
  )
}

const presets = [
  ['Workshop IDs', 'LAB-([0-9]{2})', 'g', 'LAB-07 and LAB-19. What about LAB-123?'],
  ['Skills', '\\b(sql|react|python)\\b', 'gi', 'React and SQL, then Python. Is MySQL included?'],
  ['Line starts', '^([A-Z]+):', 'gm', 'TODO: Review the index\nDONE: Add unit tests\nNOTE: Retry'],
]
export function RegexLab() {
  const [pattern, write] = useState(presets[0][1]),
    [flags, choose] = useState('g'),
    [input, edit] = useState(presets[0][3])
  const [result, show] = useState(null),
    [busy, spin] = useState(false)
  const ref = useRef(null)
  function cancel() {
    if (ref.current) {
      clearTimeout(ref.current.timer)
      ref.current.worker.terminate()
      ref.current = null
    }
  }
  useEffect(() => () => cancel(), [])
  function clear() {
    cancel()
    spin(false)
    show(null)
  }
  function run() {
    clear()
    spin(true)
    try {
      const worker = new Worker(new URL('./regex.worker.js', import.meta.url), { type: 'module' })
      function finish(data) {
        if (ref.current?.worker !== worker) return
        clear()
        show(data)
      }
      ref.current = {
        worker,
        timer: setTimeout(
          () => finish({ error: 'Time limit reached. Simplify the pattern and retry.' }),
          1600,
        ),
      }
      worker.onmessage = (e) => finish(e.data)
      worker.onerror = () => finish({ error: 'The pattern worker could not start. Reload and try again.' })
      worker.postMessage({ pattern, input, flags })
    } catch {
      clear()
      show({ error: 'This browser cannot start the matching worker.' })
    }
  }
  const list = result?.list || []
  return (
    <div className="ll-pair">
      <section className="la-card">
        <h2>Pattern tester</h2>
        <div className="ll-controls">
          {presets.map(([name, p, f, s]) => (
            <button
              key={name}
              onClick={() => {
                clear()
                write(p)
                choose(f)
                edit(s)
              }}
            >
              {name}
            </button>
          ))}
        </div>
        <label>
          Pattern
          <input
            className="ll-mono"
            spellCheck={false}
            value={pattern}
            maxLength={160}
            onChange={(e) => {
              clear()
              write(e.target.value)
            }}
          />
        </label>
        <div className="ll-controls ll-flags">
          {Object.entries({ g: 'Global', i: 'Ignore case', m: 'Multiline', s: 'Dot all', u: 'Unicode' }).map(
            ([k, name]) => (
              <button
                key={k}
                aria-pressed={flags.includes(k)}
                onClick={() => {
                  clear()
                  choose(flags.includes(k) ? flags.replace(k, '') : flags + k)
                }}
              >
                <strong>{k}</strong>
                {name}
              </button>
            ),
          )}
        </div>
        <label>
          Sample text
          <textarea
            value={input}
            rows={5}
            spellCheck={false}
            maxLength={1600}
            onChange={(e) => {
              clear()
              edit(e.target.value)
            }}
          />
        </label>
        <button className="la-btn" onClick={busy ? clear : run}>
          <Play size={15} />
          {busy ? 'Stop' : 'Find matches'}
        </button>
        <p className="ll-note">
          Runs locally in a separate worker. Use fictional data. Matches are capped at 100, with up to eight
          groups per match.
        </p>
      </section>
      <section className="la-card" aria-live="polite">
        <h2>
          {busy
            ? 'Checking…'
            : result?.list
              ? result.more
                ? 'First 100 matches'
                : list.length + ' ' + (list.length === 1 ? 'match' : 'matches')
              : 'Match explorer'}
        </h2>
        <pre>{'/' + pattern + '/' + flags}</pre>
        {result?.error && <p role="alert">{result.error}</p>}
        {!result && !busy && <p>Press Find matches to see highlighted spans and their starting offsets.</p>}
        {result?.list && (
          <>
            <div className="ll-sample">
              {list.map((m, i) => (
                <span key={i}>
                  {input.slice(i ? list[i - 1].at + list[i - 1].full.length : 0, m.at)}
                  <mark>{m.full || '∅'}</mark>
                </span>
              ))}
              {input.slice(list.length ? list.at(-1).at + list.at(-1).full.length : 0)}
            </div>
            <small>Offsets start at zero in UTF-16 code units. ∅ indicates a zero-length match.</small>
            <Table
              name="Match details"
              headers={['Offset', 'Match', 'Groups']}
              rows={list.map((m) => [
                m.at,
                m.full || '∅',
                m.groups.map((x) => (x === undefined ? 'Unset' : JSON.stringify(x))).join(' · ') || '—',
              ])}
            />
          </>
        )}
      </section>
    </div>
  )
}
