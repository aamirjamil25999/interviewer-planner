import { useState, useEffect } from 'react'
import { request } from '../api'
import { companies, questions, practice } from './catalog'
import { Share, BookmarkButton } from './Practice'
import { read } from './logic'
import './community.css'

function useFeed(path) {
  const [feed, set] = useState({}),
    [message, setMessage] = useState('')
  async function refresh() {
    if (path)
      try {
        set(await request('/api/' + path))
      } catch (e) {
        setMessage(e.message)
      }
  }
  useEffect(() => {
    refresh()
  }, [path])
  async function post(endpoint, body, success = '') {
    try {
      await request('/api/' + endpoint, { method: 'POST', body: JSON.stringify(body) })
      setMessage(success)
      await refresh()
      return true
    } catch (e) {
      setMessage(e.message)
      return false
    }
  }
  return [feed, post, message, refresh]
}
function Form({ post, parent, discussion }) {
  const [searchConsent, consent] = useState(false)
  const [pending, wait] = useState(false)
  async function send(e) {
    e.preventDefault()
    const form = e.currentTarget
    if (pending) return
    const body = { ...Object.fromEntries(new FormData(form)), parent, searchConsent }
    if (searchConsent) body.rounds = Number(body.rounds)
    wait(true)
    try {
      if (
        await post(
          'stories',
          body,
          'Submitted for review. Your post stays private until a moderator approves it.',
        )
      ) {
        form.reset()
        consent(false)
      }
    } finally {
      wait(false)
    }
  }
  return (
    <form className="sheet" onSubmit={send}>
      {!parent && discussion && (
        <>
          <input type="hidden" name="company" value="Study forum" />
          <input type="hidden" name="outcome" value="Waiting" />
          <label>
            Question title
            <input name="role" required maxLength={70} />
          </label>
        </>
      )}
      {!parent && !discussion && (
        <>
          <label>
            Company
            <input name="company" required maxLength={60} />
          </label>
          <label>
            Role
            <input name="role" required maxLength={70} />
          </label>
          <label>
            Outcome
            <select name="outcome">
              <option>Waiting</option>
              <option>Selected</option>
              <option>Not selected</option>
            </select>
          </label>
        </>
      )}
      <label>
        {parent ? 'Comment' : discussion ? 'What have you tried?' : 'Rounds, topics and tips'}
        <textarea
          name="body"
          required
          minLength={searchConsent ? 180 : 15}
          maxLength={1800}
          rows={5}
        />
      </label>
      <small>
        Published without your username. Use your own words. Do not post copied tests, leaked
        questions or identifying details. Submissions remain linked to your account internally.
      </small>
      {!parent && !discussion && __NETLIFY__ && (
        <>
          <label className="experience-permission">
            <input
              type="checkbox"
              checked={searchConsent}
              onChange={(e) => consent(e.target.checked)}
            />
            <span>
              Also allow a public page for my own experience that can appear in search results
              (optional).
            </span>
          </label>
          {searchConsent && (
            <>
              <small>
                Describe the interview in at least 180 characters above. Moderators can publish the
                feed post alone. You can withdraw it later, though cached copies may remain.
              </small>
              <label>
                Number of rounds
                <input name="rounds" type="number" min="1" max="20" required />
              </label>
              <label>
                Difficulty
                <select name="difficulty" required defaultValue="">
                  <option disabled value="">
                    Choose difficulty
                  </option>
                  <option>Easy</option>
                  <option>Moderate</option>
                  <option>Challenging</option>
                </select>
              </label>
              <label>
                What would you practise next?
                <textarea
                  name="lesson"
                  minLength={60}
                  maxLength={600}
                  rows={4}
                  required
                  placeholder="Give a specific practice tip in 60–600 characters."
                />
              </label>
            </>
          )}
        </>
      )}
      <button className="btn primary" disabled={pending}>
        {pending ? 'Submitting…' : 'Submit for review'}
      </button>
    </form>
  )
}
function Contribute({ post, refresh }) {
  const [{ submissions = [] }, withdraw, message, reload] = useFeed('stories/mine')
  async function submit(...args) {
    const ok = await post(...args)
    if (ok) await reload()
    return ok
  }
  return (
    <>
      <details className="sheet">
        <summary>My submissions ({submissions.length})</summary>
        <p role="status">{message}</p>
        {!submissions.length && <p>No pending or published experiences.</p>}
        {submissions.map((s) => (
          <div key={s.id}>
            <strong>
              {s.company} · {s.role}
            </strong>
            <small>
              {s.status}
              {s.searchable && __NETLIFY__ && (
                <>
                  {' '}
                  · <a href={'/library/experiences/' + s.id}>Read page</a>
                </>
              )}
            </small>
            <button
              className="text-btn"
              onClick={async () => {
                if (
                  confirm(
                    'Withdraw this submission and hide replies from public view? Search engine copies may remain.',
                  ) &&
                  (await withdraw('stories/' + s.id + '/withdraw', {}, 'Withdrawn.'))
                )
                  await refresh()
              }}
            >
              Withdraw
            </button>
          </div>
        ))}
      </details>
      <Form post={submit} />
    </>
  )
}

export function Stories({ user, login, discussion = false }) {
  const [{ stories = [] }, post, message, refresh] = useFeed('stories')
  const [filter, set] = useState(() =>
      discussion ? '' : new URLSearchParams(location.search).get('company') || '',
    ),
    [saved, setSavedOnly] = useState(false)
  const rows = stories.filter(
    (s) =>
      !s.parent &&
      (s.company === 'Study forum') === discussion &&
      (!saved || read('saved').includes(s.id)) &&
      [s.company, s.role, s.outcome, s.difficulty, s.body]
        .join(' ')
        .toLowerCase()
        .includes(filter.trim().toLowerCase()),
  )
  return (
    <>
      <p role="status">{message}</p>
      <div className="split">
        <section>
          <input
            aria-label={discussion ? 'Search topics' : 'Search experiences'}
            placeholder={discussion ? 'Search topics' : 'Company, role or outcome'}
            value={filter}
            onChange={(e) => set(e.target.value)}
          />
          <button className="text-btn" onClick={() => setSavedOnly(!saved)}>
            {saved ? 'Show all' : 'Saved only'}
          </button>
          {!rows.length && (
            <p>
              {saved || filter ? 'No posts match these filters.' : 'No published posts here yet.'}{' '}
              <a href="/company">Try a company practice pack</a>
            </p>
          )}
          {rows.map((s) => {
            const company = companies.find((c) => c.name.toLowerCase() === s.company.toLowerCase())
            return (
              <article className="sheet" key={s.id}>
                <h2>
                  {s.company} · {s.role}
                </h2>
                <small>
                  {discussion ? 'Community discussion' : s.outcome + ' · Community report'}
                </small>
                {s.searchable && __NETLIFY__ && (
                  <>
                    <small>
                      {s.rounds} {s.rounds === 1 ? 'round' : 'rounds'} · {s.difficulty}
                    </small>
                    <a href={'/library/experiences/' + s.id}>Read experience and practice tip →</a>
                  </>
                )}
                <p>{s.body}</p>
                <small>
                  <a href={'/contact?post=' + encodeURIComponent(s.id)}>Report a concern</a>
                </small>
                <div className="row">
                  <button
                    className="text-btn"
                    onClick={() =>
                      user ? post('stories/' + s.id + '/vote', {}, 'Vote recorded.') : login()
                    }
                  >
                    Helpful · {s.votes}
                  </button>
                  <BookmarkButton id={s.id} />
                  <a
                    href={
                      discussion
                        ? '/interview-questions'
                        : company
                          ? '/company/' + company.id
                          : '/?company=' + encodeURIComponent(s.company) + '#practice'
                    }
                  >
                    Practise
                  </a>
                </div>
                {stories
                  .filter((item) => item.parent === s.id)
                  .map((c) => (
                    <p key={c.id}>↳ {c.body}</p>
                  ))}
                {user && (
                  <details>
                    <summary>Add comment</summary>
                    <Form parent={s.id} post={post} />
                  </details>
                )}
              </article>
            )
          })}
        </section>
        <aside>
          <h2>{discussion ? 'Ask the community' : 'Share your experience'}</h2>
          {user ? (
            discussion ? (
              <Form post={post} discussion />
            ) : (
              <Contribute key={user.id} post={post} refresh={refresh} />
            )
          ) : (
            <button className="btn primary" onClick={login}>
              Log in to contribute
            </button>
          )}
        </aside>
      </div>
    </>
  )
}
export function Moderation() {
  const [{ items = [] }, post, message] = useFeed('moderation')
  return (
    <section className="panel">
      <h2>Community moderation</h2>
      <p>
        Reject personal details, links, copied exam material, confidential hiring questions,
        misleading claims and spam. Publish only original, constructive contributions.
      </p>
      <p role="status">{message}</p>
      {items.map((i) => (
        <article key={i.id}>
          <strong>
            {i.status} · {i.parent ? 'Comment' : i.company + ' · ' + i.role + ' · ' + i.outcome}
          </strong>
          <p>{i.body}</p>
          {i.rounds && (
            <div>
              <small>
                {i.rounds} rounds · {i.difficulty} · Contributor opted in to a search page
              </small>
              <p>{i.lesson}</p>
              {i.searchable && __NETLIFY__ && (
                <a href={'/library/experiences/' + i.id}>View search page</a>
              )}
              {i.status === 'pending' && __NETLIFY__ && (
                <button
                  className="btn"
                  onClick={() =>
                    confirm(
                      'Confirm this experience and tip are original, useful and free of personal or restricted material. Publish to the feed and a searchable public page?',
                    ) &&
                    post(
                      'moderation/' + i.id,
                      { publish: true, searchPage: true },
                      'Published with a public page.',
                    )
                  }
                >
                  Publish with search page
                </button>
              )}
            </div>
          )}
          {i.status === 'pending' && (
            <button
              className="btn primary"
              onClick={() => post('moderation/' + i.id, { publish: true })}
            >
              {i.rounds ? 'Publish feed only' : 'Publish'}
            </button>
          )}
          <button
            className="btn"
            onClick={() =>
              confirm('Delete submission and its replies?') &&
              post('moderation/' + i.id, { publish: false })
            }
          >
            Remove
          </button>
        </article>
      ))}
    </section>
  )
}
export function Campus({ user, login }) {
  const [invites] = useFeed(user ? 'invites' : null)

  const [group, post, message, refresh] = useFeed(user ? 'groups' : null)
  const [code, setCode] = useState(location.hash.slice(1, 25))
  const [prompt, setPrompt] = useState(0)
  const q = questions[prompt]
  return (
    <div className="split">
      <section className="sheet">
        <h2>Weekly mock leaderboard</h2>
        <p>
          <a href="/college-league">Assignments & league</a> ·{' '}
          <a href="/code-battle">Code battle</a> · <a href="/peer-review">Peer review</a>
        </p>
        <a href="/weekly-coding-contest">Open the campus coding contest leaderboard →</a>
        <small>
          Join one group at a time. Anyone with its code can see your random alias, completed mock
          count and average score for the last seven days since joining. Only signed-in full mocks
          count.
        </small>
        {message && <p role="alert">{message}</p>}
        {!user ? (
          <button className="btn primary" onClick={login}>
            Log in to join
          </button>
        ) : group.code ? (
          <>
            <strong>Your alias · {group.alias}</strong>
            <code>{group.code}</code>
            <Share path={'/campus#' + group.code} label="Invite classmates" />
            {group.members.map((m, i) => (
              <div className="row between" key={m.alias}>
                <strong>
                  {i + 1}. {m.alias}
                </strong>
                <span>
                  {m.completed} mocks · {m.score ?? '—'}/100
                </span>
              </div>
            ))}
            <div className="row">
              <button className="text-btn" onClick={refresh}>
                Refresh
              </button>
              <button
                className="text-btn"
                onClick={() => confirm('Leave this group?') && post('groups', { leave: true })}
              >
                Leave group
              </button>
            </div>
          </>
        ) : (
          <>
            <label>
              Invite code
              <input value={code} maxLength={24} onChange={(e) => setCode(e.target.value.trim())} />
            </label>
            <button
              className="btn primary"
              disabled={!code}
              onClick={() => post('groups', { code })}
            >
              Join group
            </button>
            <button className="btn" onClick={() => post('groups', { create: true })}>
              Create placement group
            </button>
          </>
        )}
      </section>
      {invites.invite && (
        <section style={{ order: 1 }} className="sheet wide">
          <h2>Invite a friend</h2>
          <p>
            Both accounts earn 30 bonus XP when a new member signs up using this link and completes
            a mock. All practice stays free.
          </p>
          <strong>{invites.finished * 30} bonus XP earned</strong>
          <Share path={'/?invite=' + invites.invite} label="Share invite" whatsapp />
        </section>
      )}
      <aside className="sheet">
        <h2>Partner practice</h2>
        <p>
          Pair up in person or on a call. Take turns asking and answering, then compare notes
          against the guide.
        </p>
        <select
          aria-label="Partner question"
          value={prompt}
          onChange={(e) => setPrompt(+e.target.value)}
        >
          {questions.map((q, i) => (
            <option value={i} key={q.id}>
              {q.topic}
            </option>
          ))}
        </select>
        <p>{q.prompt}</p>
        <Share path={practice(q.id)} label="Send question" />
        <details>
          <summary>Interviewer checklist</summary>
          {q.concepts.map((c) => (
            <p key={c.label}>{c.fix}</p>
          ))}
        </details>
        <label>
          Private notes
          <textarea key={q.id} placeholder="One strength and one follow-up" />
        </label>
        <button className="btn" onClick={() => setPrompt((prompt + 1) % questions.length)}>
          Swap roles · next question
        </button>
      </aside>
    </div>
  )
}
