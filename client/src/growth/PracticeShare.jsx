import { useState } from 'react'
import { Copy, Download, Share2 } from 'lucide-react'
import { publicResult, downloadResult } from './practiceShare.mjs'
import { track } from '../prep/tracking'

export default function PracticeShare({ kind, score, day }) {
  const [note, set] = useState('')
  const [fallback, manual] = useState('')
  const result = publicResult(kind, score, day, location.origin)
  const daily = kind === 'daily'
  const text = result.label + ' ' + result.url
  async function copy(value, success) {
    manual('')
    try {
      await navigator.clipboard.writeText(value)
      set(success)
      track('link_copied')
    } catch {
      set('Select the text below to copy it manually.')
      manual(value)
    }
  }
  async function share() {
    manual('')
    set('')
    try {
      await navigator.share({ text: result.label, url: result.url })
      track('share_opened')
    } catch (e) {
      if (e.name !== 'AbortError') set('Use Copy link instead.')
    }
  }
  function download() {
    manual('')
    try {
      downloadResult(result)
      set('Scorecard download requested.')
    } catch {
      set('Image export is unavailable in this browser. You can still copy the post.')
    }
  }
  return (
    <details className="practice-share">
      <summary>{daily ? 'Challenge a friend or save your score' : 'Share checklist progress'}</summary>
      <p>
        {daily
          ? 'The invitation includes the date and your score. Friends can try the same set for 30 days.'
          : 'Your post includes only the checklist total and a link to the blank tool.'}{' '}
        No name or answers are included.
      </p>
      <div className={daily ? 'la-row' : 'row'}>
        <button className="btn" type="button" onClick={() => copy(result.url, 'Link copied.')}>
          <Copy size={16} /> Copy link
        </button>
        <button className="btn" type="button" onClick={download}>
          <Download size={16} /> Save scorecard
        </button>
        <button
          className="btn"
          type="button"
          onClick={() => copy(result.caption, 'LinkedIn draft copied. Edit it before posting.')}
        >
          Copy LinkedIn post
        </button>
        {typeof navigator.share === 'function' && (
          <button type="button" className="btn" onClick={share}>
            <Share2 size={16} /> Share
          </button>
        )}
        <a href={'https://wa.me/?text=' + encodeURIComponent(text)} target="_blank" rel="noreferrer">
          Share on WhatsApp ↗
        </a>
      </div>
      {note && <p role="status">{note}</p>}
      {fallback && (
        <textarea
          readOnly
          rows={5}
          aria-label="Text to copy"
          value={fallback}
          onFocus={(event) => event.target.select()}
        />
      )}
    </details>
  )
}
