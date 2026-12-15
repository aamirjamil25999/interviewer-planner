import test from 'node:test'
import assert from 'node:assert/strict'
import { randomUUID } from 'node:crypto'
import { createHandler } from '../netlify/adapter.mjs'

test('public experience pages need both permissions and disappear on withdrawal', async () => {
  delete process.env.PREVIEW_DATABASE_URL
  delete process.env.VERCEL_ENV
  process.env.DATABASE_URL = 'invalid-production-url'
  const handler = createHandler(false)
  async function call(path, cookie = '', data, status = 200) {
    const result = await handler(
      {
        path,
        httpMethod: data ? 'POST' : 'GET',
        headers: {
          host: 'preview.example',
          origin: 'https://preview.example',
          cookie,
          'content-type': 'application/json',
        },
        body: data && JSON.stringify(data),
      },
      {},
    )
    assert.equal(result.statusCode, status, path + ' ' + result.body.slice(0, 120))
    return result
  }
  async function user(email) {
    const result = await call(
      '/api/auth/signup',
      '',
      {
        email,
        name: 'Private Student',
        password: randomUUID(),
      },
      201,
    )
    return {
      cookie: (result.headers['set-cookie'] ?? result.multiValueHeaders['set-cookie'][0]).split(
        ';',
      )[0],
      id: JSON.parse(result.body).user.id,
    }
  }
  const admin = await user('moderator@example.test')
  const author = await user('contributor@example.test')
  process.env.ADMIN_USER_IDS = admin.id
  const db = await import('../server/db.js')
  assert(db.temporary)
  const form = {
    company: 'Example & Partners',
    role: 'Analyst',
    outcome: 'Waiting',
    body: 'I explained my spreadsheet using a drawing of the two tables. The next round covered communication. I talked through a mistake I made by using a name as a key and demonstrated why two orders joined twice. <tag>',
    lesson:
      'I would practise finding duplicate keys with a tiny sheet before trying any lookup formula.',
    difficulty: 'Moderate',
    rounds: 2,
    searchConsent: true,
  }
  const feed = async () => JSON.parse((await call('/api/stories')).body).stories
  const mine = async () =>
    JSON.parse((await call('/api/stories/mine', author.cookie)).body).submissions
  const submit = async (changes) =>
    JSON.parse((await call('/api/stories', author.cookie, { ...form, ...changes })).body)
  const moderate = async (id, searchPage) =>
    JSON.parse(
      (await call('/api/moderation/' + id, admin.cookie, { publish: true, searchPage })).body,
    )
  const path = (id) => '/library/experiences/' + id
  // Exercise production sitemap rendering only after preview DB boot. No external database.
  async function sitemap() {
    assert(db.temporary)
    process.env.PLANNER_NETLIFY = 'production'
    try {
      return (await call('/library/sitemap.xml')).body
    } finally {
      process.env.PLANNER_NETLIFY = 'preview'
    }
  }

  await call('/api/stories/mine', '', null, 401)
  await call('/api/moderation', author.cookie, null, 403)
  assert((await submit({ searchConsent: 'true' })).error)
  assert((await submit({ rounds: 0 })).error)
  assert((await submit({ lesson: form.lesson + ' student@example.test' })).error)
  assert((await submit({ company: 'Study forum' })).error)
  assert((await submit({ body: 'My interview happened yesterday.' })).error)
  assert.deepEqual(await mine(), [])

  assert(
    (await submit({ searchConsent: false, body: 'My first interview started with a diagram.' })).ok,
  )
  const feedOnly = (await mine())[0].id
  await call('/api/moderation/' + feedOnly, admin.cookie, { publish: true, searchPage: true }, 403)
  assert((await moderate(feedOnly, false)).ok)
  await call(path(feedOnly), '', null, 404)
  assert(!(await sitemap()).includes(feedOnly))

  assert((await submit({})).ok)
  const id = (await mine()).find((s) => s.status === 'pending').id
  const review = '/api/moderation/' + id
  await call(review, author.cookie, { publish: true, searchPage: true }, 403)
  await call(path(id), '', null, 404)
  assert(!(await sitemap()).includes(id))
  assert(!(await call('/library')).body.includes(id))
  assert(!(await feed()).some((x) => x.id === id))
  assert((await moderate(id, true)).ok)
  const live = await call(path(id))
  assert.match(live.headers['x-robots-tag'], /noindex/)
  assert(live.body.includes('rel="canonical" href="https://interviewplanner.top' + path(id) + '"'))
  assert(live.body.includes('Example &amp; Partners'))
  assert(live.body.includes('&lt;tag&gt;'))
  assert(live.body.includes(form.lesson))
  assert(!live.body.includes(author.id))
  assert.doesNotMatch(live.body, /@example|Private Student/)
  assert((await sitemap()).includes(path(id)))
  assert((await call('/library')).body.includes(path(id)))
  assert((await feed()).find((x) => x.id === id).searchable)
  await call('/library/sitemap.xml', '', null, 404)
  assert((await submit({ parent: id })).error)
  assert(
    (
      await submit({
        parent: id,
        searchConsent: false,
        body: 'Please add a small example of the table names.',
      })
    ).ok,
  )
  const reply = JSON.parse((await call('/api/moderation', admin.cookie)).body).items.find(
    (x) => x.parent === id,
  )
  assert((await moderate(reply.id, false)).ok)
  assert((await feed()).some((x) => x.id === reply.id))
  assert(!(await sitemap()).includes(reply.id))
  await call('/api/stories/' + id + '/withdraw', admin.cookie, {}, 403)
  await call('/api/stories/' + id + '/withdraw', author.cookie, {})
  assert((await moderate(id, true)).error)
  assert(!(await feed()).some((x) => x.id === id || x.id === reply.id))
  assert(!(await sitemap()).includes(path(id)))
  await call(path(id), '', null, 404)
  assert(!(await call('/library')).body.includes(path(id)))
  // Even an opted-in author can receive a feed-only moderation decision.
  assert((await submit({})).ok)
  const limited = (await mine()).find((s) => s.status === 'pending').id
  assert((await moderate(limited, false)).ok)
  await call(path(limited), '', null, 404)
  assert(!(await sitemap()).includes(limited))
  assert((await moderate(limited, true)).error)
  const feedItem = (await feed()).find((s) => s.id === limited)
  assert.equal(feedItem.searchable, false)
  assert(!feedItem.lesson)
  assert((await submit({})).ok)
  const pending = (await mine()).find((s) => s.status === 'pending').id
  assert.match((await moderate(pending, true)).error, /duplicate/)
  await call('/api/stories/' + pending + '/withdraw', author.cookie, {})
  assert((await moderate(pending, true)).error)
  await call(path(pending), '', null, 404)
  delete process.env.ADMIN_USER_IDS
})
