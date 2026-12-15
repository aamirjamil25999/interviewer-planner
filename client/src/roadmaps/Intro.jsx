import { useState } from 'react'
import { buildIntro, fields, sample, sampleMix } from './intro.mjs'
import './exercises.css'
const blank = () => ['', '', '', '']
export default function Intro() {
  const [lang, choose] = useState('English')
  const [drafts, update] = useState(() => ({ English: blank(), Hinglish: blank() }))
  const [note, say] = useState('')
  const mix = lang === 'Hinglish'
  const text = buildIntro(drafts[lang], mix)
  const example = mix ? sampleMix : sample
  const words = text.split(/\s+/).length
  function save(parts) {
    update({ ...drafts, [lang]: parts })
    say('')
  }
  async function copy() {
    try {
      await navigator.clipboard.writeText(text)
      say('Introduction copied.')
    } catch {
      say('Select the draft above and copy it manually.')
    }
  }
  return (
    <div className="sheet rapid-case" role="region" aria-label="Introduction builder">
      <h2>Build your introduction</h2>
      <p>
        Choose a language and fill in four details. Use your own experience. Your drafts stay in this tab
        until you leave.
      </p>
      <div className="row">
        {['English', 'Hinglish'].map((label) => (
          <button
            className="btn"
            key={label}
            aria-pressed={label === lang}
            onClick={() => {
              choose(label)
              say('')
            }}
          >
            {label}
          </button>
        ))}
        <button className="text-btn" onClick={() => save(example)} disabled={drafts[lang].some(Boolean)}>
          Try a fictional example
        </button>
      </div>
      <div className="rapid-fields">
        {fields.map((field, i) => (
          <label key={field}>
            {field}
            <textarea
              rows={3}
              lang={mix ? 'hi-Latn' : 'en'}
              placeholder={example[i]}
              value={drafts[lang][i]}
              maxLength={220}
              onChange={(e) => save(drafts[lang].map((v, n) => (n === i ? e.target.value : v)))}
            />
          </label>
        ))}
      </div>
      {text ? (
        <div className="rapid-answer">
          <strong>Your {lang} draft</strong>
          <p lang={mix ? 'hi-Latn' : 'en'}>{text}</p>
          <small>
            {words} words · About {Math.round(words / 2)} seconds at 120 words per minute.{' '}
            {words > 65 ? 'Cut one detail and rehearse again.' : 'Read aloud to check your actual pace.'}
          </small>
          <button className="btn primary" onClick={copy}>
            Copy draft
          </button>
          {note && <small role="status">{note}</small>}
        </div>
      ) : (
        <small>
          Enter the middle two details as complete sentences. English and Hinglish have separate drafts.
        </small>
      )}
      <div className="row between">
        <a href="/self-introduction-practice">Rehearse with a timer →</a>
        <button className="text-btn" onClick={() => save(blank())}>
          Clear {lang} draft
        </button>
      </div>
    </div>
  )
}
