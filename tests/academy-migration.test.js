import test from 'node:test'
import assert from 'node:assert/strict'
import { PGlite } from '@electric-sql/pglite'

test('startup widens both legacy academy score checks without changing saved records', async (t) => {
  process.env.PLANNER_NETLIFY = 'preview'
  delete process.env.PREVIEW_DATABASE_URL
  process.env.DATABASE_URL = 'invalid-production-url'

  // Use a disposable database with the original unnamed CHECK constraints.
  // Only the presence of account_links and prep_contest matters to startup.
  const db = await PGlite.create()
  t.after(() => db.close())
  await db.exec(`
    CREATE TABLE account_links(member TEXT);
    CREATE TABLE prep_contest(member TEXT);
    CREATE TABLE users(id TEXT PRIMARY KEY);
    CREATE TABLE prep_members(member TEXT PRIMARY KEY REFERENCES users(id));
    CREATE TABLE academy_progress (
      member TEXT PRIMARY KEY REFERENCES users(id) ON DELETE CASCADE,
      history JSONB NOT NULL DEFAULT '{}',
      score SMALLINT NOT NULL DEFAULT 0 CHECK(score BETWEEN 0 AND 1055)
    );
    CREATE TABLE academy_scores (
      member TEXT PRIMARY KEY REFERENCES prep_members(member) ON DELETE CASCADE,
      alias TEXT NOT NULL,
      score SMALLINT NOT NULL CHECK(score BETWEEN 1 AND 1055)
    );
    INSERT INTO users VALUES ('learner');
    INSERT INTO prep_members VALUES ('learner');
    INSERT INTO academy_progress VALUES ('learner', '{"solved":{"python/variables/1":123}}', 1055);
    INSERT INTO academy_scores VALUES ('learner', 'Blue', 1055);
  `)
  const read = async () => (await db.query(`
    SELECT p.member, p.history, p.score, s.alias, s.score AS shared
    FROM academy_progress p JOIN academy_scores s USING (member)
  `)).rows
  const setScore = (table, value) =>
    db.query(`UPDATE ${table} SET score=$1 WHERE member='learner' RETURNING score`, [value])
  const before = await read()
  assert.equal(before.length, 1)
  for (const table of ['academy_progress', 'academy_scores'])
    await assert.rejects(setScore(table, 1056), { code: '23514', constraint: table + '_score_check' })

  // Reuse the fixture when the real preview startup asks for a database.
  t.mock.method(PGlite, 'create', async () => db)
  const server = await import('../server/db.js')
  assert.equal(server.temporary, true)
  await server.ready()
  assert.deepEqual(await read(), before)

  for (const [table, min] of [['academy_progress', 0], ['academy_scores', 1]]) {
    assert.deepEqual((await setScore(table, min)).rows, [{ score: min }])
    await assert.rejects(setScore(table, min - 1), { code: '23514' })
    assert.deepEqual((await setScore(table, 1085)).rows, [{ score: 1085 }])
    await assert.rejects(setScore(table, 1086), { code: '23514' })
  }
  // A second cold start must leave scores above the old cap intact.
  const restart = await import('../server/db.js?academy-restart')
  assert.equal(restart.temporary, true)
  await restart.ready()
  assert.deepEqual(await read(), [{ ...before[0], score: 1085, shared: 1085 }])
})
