import { useState, useEffect, useRef } from 'react'
import { profiles } from './tracks.mjs'
import { Mic, Video, Square, Timer, Trash2 } from 'lucide-react'
const standard = [
  'Tell me about yourself in one minute.',
  'Tell me about a decision you changed after testing.',
  'How would you explain your project to a non-technical colleague?',
  'Why do you want this role?',
]
export default function Room() {
  const route = new URLSearchParams(location.search).get('track')
  const prompts = Object.hasOwn(profiles, route) ? [profiles[route].challenge, ...standard] : standard
  const [seconds, duration] = useState(60),
    [question, choose] = useState(prompts[0]),
    [left, set] = useState(60),
    [mode, change] = useState(''),
    [takes, save] = useState([]),
    [error, warn] = useState('')
  const video = useRef(),
    current = useRef(),
    clips = useRef([]),
    seq = useRef(0)
  function stop(t = current.current) {
    if (!t) return
    clearInterval(t.interval)
    if (t.recorder?.state === 'recording') t.recorder.stop()
    t.stream?.getTracks().forEach((track) => track.stop())
    if (current.current === t) {
      current.current = null
      if (video.current) video.current.srcObject = null
      change('')
    }
  }
  useEffect(
    () => () => {
      if (current.current) {
        current.current.cancelled = true
        stop()
      }
      seq.current++
      clips.current.forEach((c) => URL.revokeObjectURL(c.url))
    },
    [],
  )
  async function start(kind) {
    if (current.current) return
    const ticket = { key: ++seq.current },
      chunks = []
    current.current = ticket
    change('requesting')
    warn('')
    set(seconds)
    try {
      if (kind !== 'timer') {
        if (!navigator.mediaDevices?.getUserMedia || !window.MediaRecorder) throw Error()
        const stream = await navigator.mediaDevices.getUserMedia({
          audio: true,
          video: kind === 'video' ? { width: { ideal: 640 }, height: { ideal: 360 } } : false,
        })
        if (current.current !== ticket) {
          stream.getTracks().forEach((t) => t.stop())
          return
        }
        ticket.stream = stream
        if (kind === 'video') video.current.srcObject = stream
        const rec = (ticket.recorder = new MediaRecorder(stream))
        rec.ondataavailable = (e) => {
          if (e.data.size) chunks.push(e.data)
        }
        rec.onstop = () => {
          if (ticket.cancelled || seq.current !== ticket.key) return
          if (!chunks.length) {
            warn('No recording was captured. Try the timer or audio only.')
            return
          }
          const type = rec.mimeType || chunks[0].type
          const url = URL.createObjectURL(new Blob(chunks, { type }))
          const clip = { url, kind, question, ext: type.includes('mp4') ? 'mp4' : 'webm' }
          if (clips.current.length === 2) URL.revokeObjectURL(clips.current.shift().url)
          clips.current = [...clips.current, clip]
          save(clips.current)
        }
        rec.onerror = () => {
          if (current.current === ticket) {
            warn('Recording interrupted. Try the timer.')
            stop(ticket)
          }
        }
        stream.getTracks().forEach(
          (tr) =>
            (tr.onended = () => {
              if (current.current === ticket) stop(ticket)
            }),
        )
        rec.start(1000)
      }
      change(kind)
      const end = Date.now() + seconds * 1000
      ticket.interval = setInterval(() => {
        const next = Math.max(0, Math.ceil((end - Date.now()) / 1000))
        set(next)
        if (!next) stop(ticket)
      }, 250)
    } catch {
      if (current.current === ticket) {
        stop(ticket)
        warn('Unable to use the camera or microphone. Allow access in your browser or choose timer only.')
      }
    }
  }
  useEffect(() => {
    const pause = () => {
      if (document.hidden && current.current) stop()
    }
    const leave = () => {
      seq.current++
      stop()
      clips.current.forEach((clip) => URL.revokeObjectURL(clip.url))
      clips.current = []
      save([])
    }
    document.addEventListener('visibilitychange', pause)
    window.addEventListener('pagehide', leave)
    return () => {
      document.removeEventListener('visibilitychange', pause)
      window.removeEventListener('pagehide', leave)
    }
  }, [])
  function discard(url) {
    URL.revokeObjectURL(url)
    clips.current = clips.current.filter((c) => c.url !== url)
    save(clips.current)
  }
  return (
    <>
      <section className="la-card">
        <div className="la-split">
          <label>
            Practice prompt
            <select value={question} disabled={!!mode} onChange={(e) => choose(e.target.value)}>
              {prompts.map((q) => (
                <option key={q}>{q}</option>
              ))}
            </select>
          </label>
          <label>
            Time limit
            <select
              value={seconds}
              disabled={!!mode}
              onChange={(e) => {
                duration(+e.target.value)
                set(+e.target.value)
              }}
            >
              {[30, 60, 90, 120].map((s) => (
                <option key={s} value={s}>
                  {s} seconds
                </option>
              ))}
            </select>
          </label>
        </div>
        <h2>{question}</h2>
        <video
          hidden={mode !== 'video'}
          style={{ maxWidth: '100%', borderRadius: 14 }}
          ref={video}
          muted
          playsInline
          autoPlay
        />
        <div role="timer" className="la-value">
          {mode === 'requesting' ? 'Waiting for browser…' : left + 's'}{' '}
          {mode === 'audio' || mode === 'video' ? ' · Recording' : ''}
        </div>
        <p>
          Only the last two takes stay in memory. A new take replaces the oldest one. Switching tabs stops the
          session. Leaving this page clears the takes.
        </p>
        <div className="la-row">
          {mode ? (
            <button className="la-btn" onClick={() => stop()}>
              <Square size={16} />
              {mode === 'requesting' ? 'Cancel' : 'Stop'}
            </button>
          ) : (
            <>
              <button className="la-btn" onClick={() => start('video')}>
                <Video size={17} />
                Record video & audio
              </button>
              <button onClick={() => start('audio')}>
                <Mic size={16} />
                Audio only
              </button>
              <button onClick={() => start('timer')}>
                <Timer size={16} />
                Timer only
              </button>
            </>
          )}
        </div>
        {error && <p role="alert">{error}</p>}
      </section>
      <div className="la-grid">
        {takes.map(({ url, question, kind, ext }, n) => {
          const Player = kind === 'audio' ? 'audio' : 'video'
          return (
            <section className="la-card" key={url}>
              <h3>Take {n + 1}</h3>
              <p>{question}</p>
              <Player src={url} controls playsInline style={{ maxWidth: '100%' }} />
              {['My role is clear', 'I gave an example', 'I checked the outcome'].map((s) => (
                <label key={s}>
                  <input type="checkbox" />
                  {s}
                </label>
              ))}
              <div className="la-row">
                <a href={url} download={'practice-' + (n + 1) + '.' + ext}>
                  Download
                </a>
                <button onClick={() => discard(url)}>
                  <Trash2 size={15} />
                  Discard
                </button>
              </div>
            </section>
          )
        })}
      </div>
    </>
  )
}
