import { referenceFor } from './references'
import { track } from '../prep/tracking'
import { topicGuides, companyGuides } from './paths'
import { drills } from './drills'
import { guides, information } from './guides'
import { lazy, Suspense, useState } from 'react'
import { companyPath } from '../roadmaps/meta.mjs'
import AdSlot from '../AdSlot'
const Intro = lazy(() => import('../roadmaps/Intro.jsx'))

export default function Reader({ slug }) {
  const [search, set] = useState('')
  const company = Object.keys(companyGuides).find((id) => companyGuides[id] === slug)
  if (slug === 'study-guides') {
    const list = Object.entries(guides).filter(([, items]) =>
      items.slice(0, 2).join(' ').toLowerCase().includes(search.toLowerCase().trim()),
    )
    return (
      <>
        {__NETLIFY__ && <a href="/library">Browse the interview library →</a>}
        <label>
          Search study guides
          <input
            type="search"
            placeholder="React, MBA, interview…"
            value={search}
            onChange={(e) => set(e.target.value)}
          />
        </label>
        <div className="toolgrid">
          {list.map(([id, [title, desc]], i) => (
            <a key={id} href={'/' + id}>
              <span className="eyebrow">Guide {String(i + 1).padStart(2, '0')}</span>
              <strong>{title}</strong>
              <small>{desc}</small>
            </a>
          ))}
        </div>
        {!list.length && <p>No guides match. Try another topic.</p>}
      </>
    )
  }
  const topic = Object.keys(topicGuides).find((key) => topicGuides[key].includes(slug))
  const info = referenceFor(slug)
  const support = import.meta.env.VITE_CONTACT_EMAIL || ''
  const report = new URLSearchParams(location.search).get('post') || ''
  const guide = Object.hasOwn(guides, slug)
  const [title, desc, id, sections] = guide
    ? guides[slug]
    : [...information[slug].slice(0, 2), null, information[slug][2]]
  return (
    <div className="reader">
      <h1>{title}</h1>
      <p className="lede">{desc}</p>
      {slug === 'tcs-interview-questions' && (
        <a href="/tcs-nqt-mock-test">Try the timed TCS NQT mini-mock →</a>
      )}
      {guide && <small>{info.note}</small>}
      {companyPath(company) && (
        <p><a href={companyPath(company)}>Follow the seven-day practice plan →</a></p>
      )}
      {slug === 'self-introduction-for-interview' && (
        <Suspense fallback={<p role="status">Opening the introduction builder…</p>}>
          <Intro />
        </Suspense>
      )}
      <article>
        {sections.map(([h, p], i) => (
          <section key={h}>
            <h2>{h}</h2>
            {p.startsWith('SELECT ') ? (
              <pre className="reader-code">
                <code>{p}</code>
              </pre>
            ) : (
              <p>{p}</p>
            )}
            {guide && i === 1 && <AdSlot slug={slug} />}
          </section>
        ))}
      </article>
      {slug === 'contact' && /^[a-f0-9-]{36}$/.test(report) && (
        <p>Include this post reference without quoting private details · {report}</p>
      )}
      {slug === 'contact' && /^[a-zA-Z0-9._+-]+@[a-zA-Z0-9.-]+[.][a-zA-Z]{2,}$/.test(support) && (
        <p>
          <a href={'mailto:' + support}>Contact support privately · {support}</a>
        </p>
      )}
      {slug === 'contact' && (
        <a
          href="https://github.com/aamirjamil25999/interviewer-planner/issues/new"
          rel="noreferrer"
        >
          Report a public issue on GitHub ↗
        </a>
      )}
      {guide && info.links.length > 0 && (
        <aside className="sheet">
          <h2>Check the sources</h2>
          <small>{info.date}</small>
          {info.links.map(([label, url]) => (
            <p key={url}>
              <a href={url} rel="noreferrer" target="_blank">
                {label} ↗
              </a>
            </p>
          ))}
          <a href="/contact">Report a correction</a>
        </aside>
      )}
      {guide && info.next && (
        <p>
          <a className="btn" href={info.next[0]}>
            {info.next[1]} →
          </a>
        </p>
      )}
      {guide && <SelfCheck drill={drills[slug]} />}
      <div className="row">
        {id && (
          <a className="btn primary" href={'/practice/' + id}>
            Practise an answer
          </a>
        )}
        {topic && <a href={'/interview-questions/' + topic}>More questions on this topic</a>}
        {guide && <a href="/interview-planner">Open the interview planner</a>}
        <a href="/study-guides">All study guides</a>
        {company && <a href={'/company/' + company}>Open company practice pack</a>}
        {guide && (
          <button className="text-btn" onClick={() => window.print()}>
            Print guide
          </button>
        )}
      </div>
    </div>
  )
}

function SelfCheck({ drill: [title, scenario, prompt, options, correct, reason] }) {
  const [choice, pick] = useState(null)
  return (
    <section className="sheet">
      <small>Check your reasoning</small>
      <h2>{title}</h2>
      <p>{scenario}</p>
      <strong>{prompt}</strong>
      {options.map((text, i) => (
        <label className="tick" key={text}>
          <input
            type="radio"
            name="case"
            checked={choice === i}
            onChange={() => {
              if (choice === null) track('guide_answered')
              pick(i)
            }}
          />
          {text}
        </label>
      ))}
      {choice !== null && (
        <p role="status">
          <b>{choice === correct ? 'Correct.' : 'Consider this. '}</b> {reason}
        </p>
      )}
    </section>
  )
}
