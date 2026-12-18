import { useState, useEffect, useRef } from 'react'
import {
  Phone,
  Mail,
  Copy,
  Check,
  ArrowUpRight,
  ArrowRight,
  ChevronDown,
  Send,
  LockKeyhole,
  CircleCheck,
} from 'lucide-react'
import { request } from '../api'
import { topics, supportContext, readablePhone, emailLink } from './topics.mjs'
import { reporting } from './reporting.mjs'
import './contact.css'

const help = [
  ...reporting,
  [
    'Where should I start my interview preparation?',
    'Choose your role and how much time you can practise each day. Save a seven-day plan and return to your next task from the homepage.',
    '/prep-coach',
    'Create my plan',
  ],
  [
    'How do I recover my account?',
    'Use your account email to check recovery options. If you still need help, choose the account topic in the form. Keep passwords and verification codes private.',
    '/account-security',
    'Account security',
  ],
  [
    'Where can I see my practice results?',
    'Open My preparation in the same browser you used for practice. Sign in for saved interview results. Some guest activity stays on your device.',
    '/my-prep',
    'View my progress',
  ],
  [
    'Can my college run a practice challenge?',
    'Choose a track, set a start date and share the schedule with your group. For help organising the event, select the college enquiry topic above.',
    '/ambassadors',
    'Plan a campus challenge',
  ],
]

function Channels() {
  const [channels, set] = useState(null)
  const [copied, say] = useState('')
  const [retry, refresh] = useState(0)
  useEffect(() => {
    const controller = new AbortController()
    request('/api/contact/details', { signal: controller.signal, credentials: 'omit' })
      .then((data) => {
        if (!controller.signal.aborted) set(data)
      })
      .catch(() => {
        if (!controller.signal.aborted) set(false)
      })
    return () => controller.abort()
  }, [retry])
  useEffect(() => {
    if (!copied) return
    const timer = setTimeout(() => say(''), 2400)
    return () => clearTimeout(timer)
  }, [copied])
  async function copy(label, value) {
    try {
      await navigator.clipboard.writeText(value)
      say(label + ' copied')
    } catch {
      say('Select the ' + label.toLowerCase() + ' to copy it manually.')
    }
  }
  if (channels === null) return <p role="status">Loading contact details…</p>
  if (!channels)
    return (
      <p>
        Contact details unavailable.{' '}
        <button
          type="button"
          className="text-btn"
          onClick={() => {
            set(null)
            refresh((n) => n + 1)
          }}
        >
          Try again
        </button>
      </p>
    )
  const { phone, email } = channels
  const options = [
    email && [Mail, 'Email', email, email, emailLink(email)],
    phone && [Phone, 'Phone number', phone, readablePhone(phone), 'tel:' + phone],
  ].filter(Boolean)
  if (!options.length) return null
  return (
    <div className="support-channels">
      {options.map(([Icon, label, value, text, href]) => (
        <div className="support-channel" key={label}>
          <a href={href}>
            <span className="support-symbol">
              <Icon aria-hidden size={21} />
            </span>
            <span>
              <small>{label}</small>
              <strong>{text}</strong>
            </span>
          </a>
          <button
            aria-label={'Copy ' + label.toLowerCase()}
            title={'Copy ' + label.toLowerCase()}
            type="button"
            onClick={() => copy(label, value)}
          >
            {copied === label + ' copied' ? <Check aria-hidden size={18} /> : <Copy aria-hidden size={17} />}
          </button>
        </div>
      ))}
      <small role="status">{copied}</small>
    </div>
  )
}

function Message({ topicSelect }) {
  const [{ topic, reference }] = useState(() => supportContext(location.search))
  const [busy, wait] = useState(false)
  const [error, warn] = useState('')
  const [sent, done] = useState(false)
  const [length, measure] = useState(0)
  const result = useRef(null)
  const formTitle = useRef(null)
  const wrote = useRef(false)
  useEffect(() => {
    if (sent) result.current?.focus()
    else if (wrote.current) formTitle.current?.focus()
  }, [sent])
  async function submit(e) {
    e.preventDefault()
    if (busy) return
    const data = Object.fromEntries(new FormData(e.currentTarget))
    if (reference) data.reference = reference
    warn('')
    wait(true)
    try {
      const receipt = await request('/api/contact', {
        method: 'POST',
        credentials: 'omit',
        body: JSON.stringify(data),
      })
      if (!receipt.ok) throw Error('We could not confirm delivery. Please try again.')
      wrote.current = true
      done(true)
    } catch (err) {
      warn(
        err instanceof TypeError
          ? 'Could not connect. Check your connection and try again. Your message is still here.'
          : err.message,
      )
    } finally {
      wait(false)
    }
  }
  if (sent)
    return (
      <section className="support-card support-success">
        <span className="support-symbol">
          <CircleCheck size={26} aria-hidden />
        </span>
        <h2 ref={result} tabIndex={-1}>
          Message received
        </h2>
        <p>Your message is in the private support inbox. Look for a reply at the email you provided.</p>
        <a href="/my-prep" className="btn primary">
          Go to my preparation <ArrowRight size={17} aria-hidden />
        </a>
        <button
          type="button"
          className="text-btn"
          onClick={() => {
            measure(0)
            done(false)
          }}
        >
          Write another message
        </button>
      </section>
    )
  return (
    <form className="support-card" method="post" onSubmit={submit} aria-labelledby="support-form-title">
      <h2 id="support-form-title" tabIndex={-1} ref={formTitle}>
        Send a message
      </h2>
      <fieldset disabled={busy}>
        <div className="support-pair">
          <label>
            Your name
            <input
              name="name"
              autoComplete="name"
              minLength={2}
              maxLength={80}
              placeholder="Full name"
              required
            />
          </label>
          <label>
            Email address
            <input
              name="email"
              type="email"
              autoComplete="email"
              maxLength={254}
              placeholder="you@example.com"
              required
            />
          </label>
        </div>
        <label>
          What do you need help with?
          <select ref={topicSelect} name="topic" defaultValue={topic} required>
            <option value="" disabled>
              Select a topic
            </option>
            {Object.entries(topics).map(([key, name]) => (
              <option value={key} key={key}>
                {name}
              </option>
            ))}
          </select>
        </label>
        {reference && (
          <small>We’ll include the post ID with your report. You can leave out the author’s details.</small>
        )}
        <input type="text" hidden name="website" tabIndex={-1} autoComplete="off" aria-hidden="true" />
        <div>
          <label htmlFor="contact-body">Message</label>
          <textarea
            id="contact-body"
            name="message"
            rows={4}
            required
            minLength={10}
            maxLength={3000}
            placeholder="Describe your question or what happened. You can write in English or Hinglish."
            onChange={(e) => measure(e.target.value.length)}
            aria-describedby="support-hint"
          />
          <div className="support-helper">
            <small id="support-hint">Leave out passwords, OTPs and CVs.</small>
            <small>{length} / 3000</small>
          </div>
        </div>
      </fieldset>
      {error && (
        <p className="error" role="alert">
          {error}
        </p>
      )}
      <div className="support-submit">
        <span>
          <LockKeyhole size={15} aria-hidden />
          Private message ·{' '}
          <a href="/privacy" target="_blank" rel="noreferrer">
            Privacy
          </a>
        </span>
        <button className="btn primary" type="submit" disabled={busy}>
          {busy ? 'Sending…' : 'Send message'}
          <Send size={17} aria-hidden />
        </button>
      </div>
    </form>
  )
}

export default function Contact() {
  const topicSelect = useRef(null)
  function chooseTopic(event) {
    const link = event.currentTarget
    const select = topicSelect.current
    if (link.pathname !== '/contact' || !select || event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return
    event.preventDefault()
    // Keep any draft in the form, including the context of a reported post.
    select.value = supportContext(location.search).reference ? 'bug' : supportContext(link.search).topic
    select.focus()
  }
  return (
    <main className="wrap support-page">
      <div className="support-top">
        <div className="support-intro">
          <p className="eyebrow">Contact us</p>
          <h1>How can we help?</h1>
          <p>
            Ask about interview prep, report a problem or plan a college event. Get in touch directly or send
            a private message.
          </p>
          <Channels />
        </div>
        <Message topicSelect={topicSelect} />
      </div>
      <section className="support-faq">
        <h2>Common questions</h2>
        <div>
          {help.map(([title, text, href, label]) => (
            <details key={title}>
              <summary>
                {title}
                <ChevronDown size={19} aria-hidden />
              </summary>
              <p>{text}</p>
              <a href={href} onClick={chooseTopic}>
                {label}
                <ArrowUpRight size={16} aria-hidden />
              </a>
            </details>
          ))}
        </div>
      </section>
    </main>
  )
}
