import { lazy, Suspense, useState } from 'react'
import {
  ArrowUpRight,
  ArrowRight,
  Map,
  CodeXml,
  UsersRound,
  GraduationCap,
  FileCheck2,
  Timer,
  Compass,
  BookOpen,
} from 'lucide-react'
import { groups, launchSlug } from './routes.mjs'
import { launchPages } from './content.mjs'
import { track } from '../prep/tracking'
import './launch.css'

const load = (fn) => lazy(fn)
const Passport = load(() => import('./passport/Passport'))
const Campus = load(() => import('./campus/Campus'))
const Labs = load(() => import('./labs/Labs'))
const Practice = load(() => import('./Practice'))
const Partners = load(() => import('./Partners'))
const Room = load(() => import('./Room'))
const slug = launchSlug(location.pathname.replace(/\/+$/, ''))
const hub = slug === 'placement-studio'
const section = Object.keys(groups).find((group) => groups[group].includes(slug))
const page = launchPages[slug]
const entries = Object.entries(groups)
const topics = [Map, CodeXml, GraduationCap, BookOpen, UsersRound]
const Growth = load(() => import('../growth/Growth'))
const Contests = load(() => import('../growth/Contests'))
const Roadmap = load(() => import('../roadmaps/Roadmap'))
const chosen = ['skill-assessment', 'placement-passport', 'public-passport'].includes(slug)
  ? Passport
  : ['college-league', 'code-battle', 'peer-review'].includes(slug)
    ? Campus
    : groups['Practice labs'].includes(slug)
      ? Labs
      : slug === 'virtual-interview'
        ? Room
        : ['plans', 'ambassadors'].includes(slug)
          ? Partners
          : Practice
const Tool = ['daily-interview', 'live-contest'].includes(slug)
  ? Contests
  : groups['Company roadmaps'].includes(slug)
    ? Roadmap
    : ['my-prep', 'invite-friends', 'smart-revision', 'mock-comparison', 'practice-plus'].includes(slug)
      ? Growth
      : chosen
if (hub) track('studio_view')
if (slug === 'plans') track('interest_view')
if (new URLSearchParams(location.search).get('from') === 'campus') track('studio_referral')

function Studio() {
  const [filter, choose] = useState('')
  const groupsShown = entries
    .map(([name, keys], i) => [
      name,
      keys.filter((k) =>
        (launchPages[k].title + ' ' + launchPages[k].intro + ' ' + k)
          .toLowerCase()
          .includes(filter.trim().toLowerCase()),
      ),
      topics[i],
    ])
    .filter(([, keys]) => keys.length)
  return (
    <>
      <section className="la-banner">
        <div>
          <h1>
            Placement <em>studio</em>
          </h1>
          <p>{page.intro}</p>
          <div className="la-row">
            <a className="la-btn" href="/skill-assessment">
              <Timer size={18} />
              Take the 10-minute test
            </a>
            <a href="/my-prep" className="la-btn secondary">
              <FileCheck2 size={18} />
              My dashboard
            </a>
          </div>
        </div>
      </section>
      <div className="la-index">
        <h2>Explore the studio</h2>
        <input
          type="search"
          placeholder="Find a skill or activity"
          aria-label="Find a skill or activity"
          value={filter}
          onChange={(e) => choose(e.target.value)}
        />
      </div>
      {groupsShown.length === 0 && (
        <p>
          No matches found. <button onClick={() => choose('')}>Show all tools</button>
        </p>
      )}
      <div className="la-directory">
        {groupsShown.map(([name, keys, Icon]) => (
          <section key={name}>
            <h3>
              <Icon size={21} />
              {name}
            </h3>
            {keys.map((k) => (
              <a className="la-entry" key={k} href={'/' + k}>
                {launchPages[k].title}
                <ArrowUpRight size={16} />
              </a>
            ))}
          </section>
        ))}
      </div>
    </>
  )
}

export default function Launch(props) {
  return (
    <main className={'wrap launch ' + (hub ? 'la-home' : 'la-tool')}>
      <nav className="la-nav" aria-label="Placement tools">
        <a href="/placement-studio" aria-current={hub ? 'page' : undefined}>
          <Compass size={17} />
          Placement studio
        </a>
        <a href="/my-prep">My prep</a>
        <a href="/prep-coach">Study plan</a>
        <a href="/placement-passport">Passport</a>
        <a href="/college-league">League</a>
        <a href="/learn#/courses">
          <BookOpen size={16} />
          Courses
        </a>
      </nav>
      {hub ? (
        <Studio />
      ) : (
        <>
          <header className="la-intro">
            <h1>{page.title}</h1>
            <p>{page.intro}</p>
          </header>
          <Suspense fallback={<p role="status">Loading practice…</p>}>
            <Tool {...props} slug={slug} />
          </Suspense>
          {section && (
            <aside className="la-related">
              <h2>Keep practising</h2>
              <div className="la-row">
                {groups[section]
                  .filter((k) => k !== slug)
                  .slice(0, 3)
                  .map((k) => (
                    <a href={'/' + k} key={k}>
                      {launchPages[k].title} <ArrowRight size={15} />
                    </a>
                  ))}
              </div>
            </aside>
          )}
        </>
      )}
      <nav className="la-row la-ways" aria-label="More placement resources">
        <a href="/placement-studio">All placement tools</a>
        <a href="/ambassadors">Organise a challenge</a>
        <a href="/plans">Plans & partnerships</a>
      </nav>
    </main>
  )
}
