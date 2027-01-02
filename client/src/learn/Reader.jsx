import PrivacySettings from './PrivacySettings.jsx'
import { referenceFor } from './references'
import { track } from '../prep/tracking'
import { topicGuides, companyGuides } from './paths'
import { traces, practiceGuides } from './interviewPaths.mjs'
import './guide-paths.css'
import { drills } from './drills'
import { cases } from './cases.mjs'
import { guides, information } from './guides'
import { lazy, Suspense, useState } from 'react'
import { companyPath } from '../roadmaps/meta.mjs'
import AdSlot from '../AdSlot'
const Intro = lazy(() => import('../roadmaps/Intro.jsx'))

const degrees = {
  'bca-interview-questions': 'bca',
  'btech-interview-questions': 'btech',
  'bcom-excel-interview-questions': 'bcom',
  'mba-interview-questions': 'mba',
}
const categoryFor = (slug) =>
  Object.hasOwn(degrees, slug)
    ? 'By degree'
    : Object.values(companyGuides).includes(slug)
      ? 'Companies'
      : slug === 'interview-answers-in-hindi'
        ? 'Hindi & English'
        : 'By topic'

export default function Reader({ slug }) {
  const [search, set] = useState('')
  const [filter, select] = useState('All')
  const company = Object.keys(companyGuides).find((id) => companyGuides[id] === slug)
  if (slug === 'study-guides') {
    const list = Object.entries(guides).filter(
      ([key, items]) =>
        (filter === 'All' || filter === categoryFor(key)) &&
        items.slice(0, 2).join(' ').toLowerCase().includes(search.toLowerCase().trim()),
    )
    const matches = cases.filter(
      (c) =>
        (filter === 'All' || filter === 'Cases') &&
        [c.category, c.title, c.description]
          .join(' ')
          .toLowerCase()
          .includes(search.toLowerCase().trim()),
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
        <div className="guide-filters" role="group" aria-label="Filter study guides">
          {['All', 'By degree', 'Companies', 'Hindi & English', 'Cases', 'By topic'].map((name) => (
            <button type="button" key={name} aria-pressed={name === filter} onClick={() => select(name)}>
              {name}
            </button>
          ))}
        </div>
        <small role="status">
          {matches.length + list.length} matching{' '}
          {matches.length + list.length === 1 ? 'guide' : 'guides'}
        </small>
        {matches.length > 0 && (
          <>
            <h2>Worked interview cases</h2>
            <p>Try the prompt, compare your reasoning and practise a follow-up.</p>
            <div className="toolgrid">
              {matches.map((c) => (
                <a key={c.path} href={c.path}>
                  <span className="eyebrow">{c.category}</span>
                  <strong>{c.title}</strong>
                  <small>{c.description}</small>
                </a>
              ))}
            </div>
          </>
        )}
        {list.length > 0 && <h2>{filter === 'All' ? 'Study by topic' : filter}</h2>}
        <div className="toolgrid">
          {list.map(([id, [title, desc]]) => (
            <a key={id} href={'/' + id}>
              <span className="eyebrow">{categoryFor(id)}</span>
              <strong>{title}</strong>
              <small>{desc}</small>
            </a>
          ))}
        </div>
        {!matches.length && !list.length && (
          <p>
            No guides match.{' '}
            <button
              className="text-btn"
              onClick={() => {
                set('')
                select('All')
              }}
            >
              Clear search and filters
            </button>
          </p>
        )}
      </>
    )
  }
  const topic = Object.keys(topicGuides).find((key) => topicGuides[key].includes(slug))
  const info = referenceFor(slug)
  const guide = Object.hasOwn(guides, slug)
  const [title, desc, id, sections] = guide
    ? guides[slug]
    : [...information[slug].slice(0, 2), null, information[slug][2]]
  return (
    <div className="reader">
      <h1>{title}</h1>
      <p className="lede">{desc}</p>
      {slug==='privacy' && <PrivacySettings/>}
      {slug==='about' && <p><a href="/contact?topic=feedback">Suggest a correction →</a></p>}
      {slug === 'tcs-interview-questions' && (
        <a href="/tcs-nqt-mock-test">Try the timed TCS NQT mini-mock →</a>
      )}
      {guide && <small>{info.note}</small>}
      {Object.hasOwn(practiceGuides, slug) && (
        <small className="guide-source">
          By <a href="/about">Aamir Jamil</a>, InterviewPlanner.top · AI-assisted example · Published and updated{' '}
          <time dateTime="2026-12-16">16 Dec 2026</time>
        </small>
      )}
      {traces[slug] && (
        <ol className="guide-flow" aria-label="Worked example in three steps">
          {traces[slug].map((label, i) => (
            <li key={label}>
              <b aria-hidden="true">{i + 1}</b>
              {label}
            </li>
          ))}
        </ol>
      )}
      <div className="row">
        {company && (
          <a className="btn primary" href={info.next[0]}>
            {info.next[1]} →
          </a>
        )}
        {degrees[slug] && (
          <a className="btn primary" href={'/' + degrees[slug] + '-placement'}>
            Open placement practice →
          </a>
        )}
      </div>
      {companyPath(company) && (
        <p>
          <a href={companyPath(company)}>Follow the seven-day practice plan →</a>
        </p>
      )}
      {slug === 'self-introduction-for-interview' && (
        <Suspense fallback={<p role="status">Opening the introduction builder…</p>}>
          <Intro />
        </Suspense>
      )}
      <article>
        {sections.map(([h, p, links], i) => (
          <section key={h} lang={/^[\u0900-\u097f]/.test(h) ? 'hi' : undefined}>
            <h2>{h}</h2>
            {p.startsWith('SELECT ') ? (
              <pre className="reader-code">
                <code>{p}</code>
              </pre>
            ) : (
              <p>{p}</p>
            )}
            {links?.map(([label, href]) => (
              <p key={href}><a href={href} rel="noreferrer">{label}</a></p>
            ))}
            {guide && i === 1 && <AdSlot slug={slug} />}
          </section>
        ))}
      </article>
      {slug === 'terms' && (
        <p><a href="/contact?topic=feedback">Report a concern</a> · <a href="/privacy">Privacy and cookies</a></p>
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
          <a href="/contact?topic=feedback">Report a correction</a>
        </aside>
      )}
      {guide && !company && info.next && info.next[0] !== '/' + degrees[slug] + '-placement' && (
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
