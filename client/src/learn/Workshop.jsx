import { useState } from 'react'
import { Check, Copy, Download } from 'lucide-react'
import { starFields, letterFields, compose, tasks, readiness } from './workshops'
import { checkedLabels, checklistKey, checklistPlan } from './readinessPlan'
import PracticeShare from '../growth/PracticeShare.jsx'

function Checklist() {
  const [checked, select] = useState(() => {
    try {
      return checkedLabels(JSON.parse(localStorage.getItem(checklistKey)))
    } catch {
      return []
    }
  })
  const [note, tell] = useState('')
  const { groups, priority } = checklistPlan(checked)
  function saveProgress(reset = false) {
    try {
      if (reset) localStorage.removeItem(checklistKey)
      else localStorage.setItem(checklistKey, JSON.stringify(checked))
      tell(reset ? 'Checklist cleared.' : 'Progress saved on this device.')
    } catch {
      tell('Browser storage is unavailable. Saved progress could not be updated.')
    }
    if (reset) select([])
  }
  function change(next) {
    select(next)
    tell('Save to keep these changes after you leave.')
  }
  const { score, remaining } = readiness(checked)
  return (
    <>
      <section className="sheet">
        <span className="bigResult">{score}%</span>
        <p>
          {checked.length} of {tasks.length} steps complete. Each step counts equally. This
          self-assessment cannot predict selection.
        </p>
        <progress value={score} max="100" aria-label="Preparation completed" />
        {tasks.map(([label]) => (
          <label className="tick" key={label}>
            <input
              type="checkbox"
              checked={checked.includes(label)}
              onChange={(e) =>
                change(e.target.checked ? [...checked, label] : checked.filter((t) => t !== label))
              }
            />
            {label}
          </label>
        ))}
        <small>Saving is optional. Anyone using this browser can see your saved checklist.</small>
        <div className="row">
          <button type="button" className="btn" onClick={() => saveProgress()}>
            Save progress
          </button>
          <button type="button" className="text-btn" onClick={() => saveProgress(true)}>
            Reset checklist and clear saved progress
          </button>
        </div>
        {note && <small role="status">{note}</small>}
      </section>
      <section className="sheet">
        <h2>Your practice breakdown</h2>
        <div className="readiness-areas">
          {groups.map((group) => (
            <div key={group.title}>
              <strong>{group.title}</strong>
              <small>
                {group.total - group.open.length} of {group.total} checked
              </small>
              <progress
                value={group.total - group.open.length}
                max={group.total}
                aria-label={group.title}
              />
            </div>
          ))}
        </div>
        <h2>Your next practice session</h2>
        <div aria-live="polite">
          {remaining.length ? (
            <>
              <p>
                <strong>Focus on {priority.title.toLowerCase()}.</strong> {priority.tip}
              </p>
              <ol>
                {[...priority.open, ...remaining.filter((item) => !priority.open.includes(item))]
                  .slice(0, 3)
                  .map(([, link, url]) => (
                    <li key={link}>
                      <a href={url} target="_blank" rel="noreferrer">
                        {link} ↗
                      </a>
                    </li>
                  ))}
              </ol>
            </>
          ) : (
            <p>
              All eight steps checked. <a href="/#practice">Try a new mock</a> and review the questions
              you found hardest.
            </p>
          )}
        </div>
        <div className="row">
          <a href="/daily-interview">Try five daily questions</a>
          <a href="/prep-coach">Build a seven-day plan</a>
        </div>
        <PracticeShare key={checked.length} kind="readiness" score={checked.length} />
      </section>
    </>
  )
}
function Writer({ slug }) {
  const star = slug === 'star-answer-builder'
  const fields = star ? starFields : letterFields
  const [values, set] = useState({})
  const [draft, edit] = useState(null)
  const [message, notify] = useState('')
  function submit(e) {
    e.preventDefault()
    const result = compose(slug, values)
    if (!result) {
      notify('Fill in every field.')
      return
    }
    edit(result)
    notify('Draft ready. Check the details and edit before using it.')
  }
  async function copy() {
    try {
      await navigator.clipboard.writeText(draft)
      notify('Copied.')
    } catch {
      notify('Select the draft text and copy it manually.')
    }
  }
  function download() {
    const url = URL.createObjectURL(new Blob([draft], { type: 'text/plain;charset=utf-8' }))
    const link = document.createElement('a')
    link.href = url
    link.download = star ? 'star-answer.txt' : 'cover-letter.txt'
    link.click()
    setTimeout(() => URL.revokeObjectURL(url), 1000)
  }
  return (
    <>
      <form className="sheet" onSubmit={submit}>
        <div className="row between">
          <h2>{star ? 'Tell one story' : 'Build your letter'}</h2>
          <button
            type="button"
            className="text-btn"
            onClick={() => {
              set(Object.fromEntries(fields))
              notify('Example loaded. Replace it with your own experience.')
              edit(null)
            }}
          >
            Load example
          </button>
        </div>
        <p>
          Use full sentences and real examples. Your entries stay on this page and clear when you leave.
        </p>
        {fields.map(([label, example], i) => {
          const props = {
            required: true,
            placeholder: example,
            value: values[label] || '',
            onChange: (e) => {
              set({ ...values, [label]: e.target.value })
              notify(draft !== null ? 'Inputs changed. Rebuilding will replace the draft below.' : '')
            },
          }
          return (
            <label key={label}>
              {label}
              {!star && i < 3 ? (
                <input maxLength={100} {...props} />
              ) : (
                <textarea rows={2} maxLength={700} {...props} />
              )}
            </label>
          )
        })}
        <div className="row">
          <button className="btn primary">{draft ? 'Rebuild draft' : 'Create draft'}</button>
          <button
            type="button"
            className="text-btn"
            onClick={() => {
              set({})
              edit(null)
              notify('')
            }}
          >
            Clear
          </button>
        </div>
      </form>
      <p role="status">{message}</p>
      {draft !== null && (
        <section className="sheet">
          <label>
            Editable draft
            <textarea
              rows={10}
              value={draft}
              onChange={(e) => {
                edit(e.target.value)
                notify('')
              }}
            />
          </label>
          <div className="row">
            <button className="btn" disabled={!draft?.trim()} onClick={copy}>
              {message === 'Copied.' ? <Check size={16} /> : <Copy size={16} />} Copy
            </button>
            <button className="btn" disabled={!draft?.trim()} onClick={download}>
              <Download size={16} /> Download text
            </button>
            <span>{draft.trim().split(/\s+/).filter(Boolean).length} words</span>
          </div>
        </section>
      )}
      {star ? (
        <a href="/behavioral-interview-questions">See a worked STAR example</a>
      ) : (
        <a href="/resume-checker">Check your resume against the job</a>
      )}
    </>
  )
}
export default function Workshop({ slug }) {
  return (
    <div className="workshop">
      {slug === 'interview-readiness' ? <Checklist /> : <Writer slug={slug} />}
    </div>
  )
}
