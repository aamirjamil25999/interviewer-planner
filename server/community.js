import { withTx } from './db.js'
import { ensureExperiences, checkSearchSubmission, personalDetails } from './experiences.js'
import { randomUUID, randomBytes } from 'node:crypto'

export function community(app, { q, many, one, requireUser, publicUser, temporary }) {
  const route = (method, path, action) =>
    app[method]('/api/' + path, async (req, res) => {
      try {
        const session = await requireUser(req, res)
        if (!session) return
        const data = await action(session.row, req.body || {}, req.params)
        if (data === null) return res.status(403).json({ error: 'This action is unavailable.' })
        res.json(data)
      } catch {
        res.status(500).json({ error: 'Could not update community data. Please retry.' })
      }
    })
  const events = new Set([
    'active_browser','first_visit','study_saved','study_session_done','study_start','study_return7',
    'daily_interview_done','live_contest_done','job_match','revision_started','invite_shared','plus_done','plus_view','comparison_view',
    'studio_view','studio_referral','sprint_plan','simulation_finished','skill_track_done','interest_view','challenge_shared',
    'source_search','source_instagram','source_youtube','source_linkedin','source_whatsapp','source_telegram','source_college','source_reddit','source_quora','source_github',
    'practice_view',
    'answer_checked',
    'retry_checked',
    'resume_checked',
    'plan_created',
    'share_opened',
    'link_copied',
    'shared_visit',
    'guide_answered',
    'course_week_done',
    'pdf_clicked',
    'excel_pass',
    'sql_pass',
    'daily_pass',
    'contest_complete',
    'rehearsal_review',
    'rehearsal_retry',
  ])
  app.post('/api/activity', async (req, res) => {
    const event = req.body?.event
    if (!events.has(event) || Object.keys(req.body).length !== 1) return res.sendStatus(400)
    if (temporary) return res.sendStatus(204)
    try {
      await q(
        'INSERT INTO prep_events(event) VALUES(?) ON CONFLICT(day,event) DO UPDATE SET total=prep_events.total+1',
        [event],
      )
      res.sendStatus(204)
    } catch {
      res.sendStatus(503)
    }
  })
  route('get', 'invites', async (user) => {
    const row = await one(
      'INSERT INTO prep_invites(member,invite) VALUES(?,?) ON CONFLICT(member) DO UPDATE SET member=excluded.member RETURNING invite',
      [user.id, randomBytes(12).toString('hex')],
    )
    const totals = await one(
      `SELECT count(*)::int AS finished FROM prep_referrals r WHERE (sponsor=? OR invited=?)
   AND EXISTS(SELECT 1 FROM interviews i WHERE i.user_id=r.invited AND i.status='completed')`,
      [user.id, user.id],
    )
    const referrals = await one(`SELECT count(*)::int AS joined, count(*) FILTER (WHERE EXISTS (
      SELECT 1 FROM interviews i WHERE i.user_id=r.invited AND i.status='completed'))::int AS activated
      FROM prep_referrals r WHERE r.sponsor=?`, [user.id])
    return { ...row, ...totals,...referrals }
  })
  app.get('/api/stories', async (_, res) => {
    try {
      await ensureExperiences()
      const stories = await many(`SELECT s.id,s.parent,s.company,s.role,s.outcome,s.body,s.created,
        e.rounds,e.difficulty,e.published_at IS NOT NULL AS searchable,
        (SELECT count(*)::int FROM prep_votes v WHERE v.story=s.id) AS votes
        FROM prep_stories s
        LEFT JOIN prep_experience_pages e ON e.story=s.id AND e.published_at IS NOT NULL
        WHERE s.status='published' AND (s.parent IS NULL OR EXISTS(
          SELECT 1 FROM prep_stories root WHERE root.id=s.parent AND root.status='published'
        )) ORDER BY s.created DESC LIMIT 200`)
      res.json({ stories })
    } catch {
      res.status(500).json({ error: 'Stories unavailable.' })
    }
  })
  route('post', 'stories', async (user, b) => {
    const text = String(b.body || '').trim()
    const role = String(b.role || '').trim()
    const company = String(b.company || '').trim()
    const outcome = String(b.outcome || '')
    if (
      text.length < 15 ||
      text.length > 1800 ||
      personalDetails(text, role, company)
    )
      return { error: 'Write 15–1800 characters without contact details or links.' }
    if (b.searchConsent) {
      const error = checkSearchSubmission(b, text, company)
      if (error) return { error }
    }
    if (b.parent) {
      if (
        !(await one(
          "SELECT id FROM prep_stories WHERE id=? AND status='published' AND parent IS NULL",
          [b.parent],
        ))
      )
        return null
    } else if (
      !role ||
      role.length > 70 ||
      !company ||
      company.length > 60 ||
      !['Selected', 'Not selected', 'Waiting'].includes(outcome)
    )
      return null
    const count = await one(
      "SELECT count(*) AS n FROM prep_stories WHERE author=? AND created>now()-interval '1 day'",
      [user.id],
    )
    if (+count.n >= 10) return { error: 'Daily submission limit reached.' }
    const id = randomUUID()
    if (b.searchConsent) await ensureExperiences()
    return withTx(async query => {
      await query(
        'INSERT INTO prep_stories(id,author,parent,company,role,outcome,body) VALUES(?,?,?,?,?,?,?)',
        [id, user.id, b.parent || null, b.parent ? '' : company, b.parent ? '' : role,
          b.parent ? '' : outcome, text],
      )
      if (b.searchConsent) {
        await query(
          'INSERT INTO prep_experience_pages(story,rounds,difficulty,lesson) VALUES(?,?,?,?)',
          [id, b.rounds, b.difficulty, b.lesson.trim()],
        )
      }
      return { ok: true }
    })
  })
  route('get', 'stories/mine', async user => {
    await ensureExperiences()
    const submissions = await many(`SELECT s.id,s.company,s.role,s.status,e.published_at IS NOT NULL AS searchable
      FROM prep_stories s LEFT JOIN prep_experience_pages e ON e.story=s.id
      WHERE s.author=? AND s.company<>'Study forum' AND s.parent IS NULL AND s.status IN ('published','pending')
      ORDER BY s.created DESC`, [user.id])
    return { submissions }
  })
  route('post', 'stories/:id/withdraw', async (user, _, {id}) => {
    const removed = await one(`UPDATE prep_stories SET status='withdrawn'
      WHERE id=? AND author=? AND parent IS NULL AND company<>'Study forum'
      AND status IN ('published','pending') RETURNING id`, [id, user.id])
    return removed ? { ok: true } : null
  })
  route('post', 'stories/:id/vote', async (user, b, { id }) => {
    await q(
      "INSERT INTO prep_votes SELECT id,? FROM prep_stories WHERE id=? AND status='published' ON CONFLICT DO NOTHING",
      [user.id, id],
    )
    return { ok: true }
  })
  route('get', 'moderation', async user => {
    if (!publicUser(user).admin) return null
    await ensureExperiences()
    return {
      items: await many(`SELECT s.id,s.company,s.role,s.outcome,s.body,s.parent,s.status,
        e.rounds,e.difficulty,e.lesson,e.published_at IS NOT NULL AS searchable
        FROM prep_stories s LEFT JOIN prep_experience_pages e ON e.story=s.id
        WHERE s.status IN ('pending','published') AND (s.parent IS NULL OR EXISTS(
          SELECT 1 FROM prep_stories root WHERE root.id=s.parent AND root.status='published'
        )) ORDER BY s.status,s.created DESC LIMIT 200`),
    }
  })
  route('post', 'moderation/:id', async (user, b, { id }) => {
    if (!publicUser(user).admin || typeof b.publish !== 'boolean') return null
    if (!b.publish) {
      await q("DELETE FROM prep_stories WHERE id=? AND status IN ('pending','published')", [id])
      return { ok: true }
    }
    await ensureExperiences()
    return withTx(async query => {
      // A stale moderation tab must not revive withdrawn posts or promote feed-only reports.
      const { rows } = await query(`SELECT s.id, s.body, e.story
        FROM prep_stories s LEFT JOIN prep_experience_pages e ON e.story=s.id
        WHERE s.id=? AND s.status='pending' AND (s.parent IS NULL OR EXISTS(
          SELECT 1 FROM prep_stories root WHERE root.id=s.parent AND root.status='published'
        )) FOR UPDATE OF s`, [id])
      if (!rows.length) return { error: 'This submission is no longer pending. Refresh the list.' }
      if (b.searchPage === true) {
        if (!rows[0].story) return null
        const {rows: duplicate} = await query(`SELECT id FROM prep_stories
          WHERE status='published' AND lower(body)=lower(?) LIMIT 1`, [rows[0].body])
        if (duplicate.length) return { error: 'The same interview text is already in the feed. Check for a duplicate.' }
        await query('UPDATE prep_experience_pages SET published_at=now() WHERE story=?', [id])
      }
      await query("UPDATE prep_stories SET status='published' WHERE id=?", [id])
      return { ok: true }
    })
  })
  route('post', 'groups', async (user, b) => {
    if (b.leave) {
      await q('DELETE FROM prep_members WHERE member=?', [user.id])
      return { ok: true }
    }
    const code = b.create ? randomBytes(12).toString('hex') : String(b.code || '')
    if (!b.create && !(await one('SELECT member FROM prep_members WHERE code=? LIMIT 1', [code])))
      return { error: 'Check your invite code.' }
    const alias = 'Learner ' + randomBytes(3).toString('hex')
    await q(
      'INSERT INTO prep_members(member,code,alias) VALUES (?,?,?) ON CONFLICT(member) DO UPDATE SET code=EXCLUDED.code, alias=EXCLUDED.alias, joined=now() WHERE prep_members.code<>EXCLUDED.code',
      [user.id, code, alias],
    )
    return { ok: true }
  })
  async function board(user, body) {
    const me = await one(
      `SELECT alias, code,
      to_char(date_trunc('week',now() AT TIME ZONE 'Asia/Kolkata'),'YYYY-MM-DD') AS week
      FROM prep_members WHERE member=?`,
      [user.id],
    )
    if (!me) return body ? null : { rows: [] }
    if (body) {
      if (body.alias !== me.alias || body.week !== me.week)
        return { error: 'Your group or contest changed. Refresh and try again.' }
      if (body.action === 'remove') {
        await q('DELETE FROM prep_contest WHERE member=? AND alias=?', [user.id, me.alias])
      } else if (
        body.action === 'share' &&
        Number.isInteger(body.score) &&
        body.score >= 0 &&
        body.score <= 100
      ) {
        await q(
          `INSERT INTO prep_contest(member,alias,week_start,score)
          SELECT member,alias,?::text,?::smallint FROM prep_members WHERE member=? AND alias=?
          ON CONFLICT(member) DO UPDATE SET
          score=CASE WHEN prep_contest.week_start=excluded.week_start AND prep_contest.alias=excluded.alias
            THEN greatest(prep_contest.score,excluded.score) ELSE excluded.score END,
          alias=excluded.alias,week_start=excluded.week_start`,
          [me.week, body.score, user.id, me.alias],
        )
      } else return null
    }
    const rows = await many(
      `SELECT m.alias,c.score,rank() OVER(ORDER BY c.score DESC)::int AS position
      FROM prep_members self JOIN prep_members m ON m.code=self.code
      JOIN prep_contest c ON c.member=m.member AND c.alias=m.alias
      WHERE self.member=? AND self.alias=? AND c.week_start=? ORDER BY c.score DESC,m.alias`,
      [user.id, me.alias, me.week],
    )
    return { alias: me.alias, week: me.week, rows }
  }
  route('get', 'contest', (user) => board(user))
  route('post', 'contest', board)
  route('get', 'groups', async (user) => {
    const me = await one('SELECT code,alias FROM prep_members WHERE member=?', [user.id])
    if (!me) return { members: [] }
    const members = await many(
      `SELECT m.alias,count(i.id)::int AS completed,round(avg(i.overall_score)) AS score
  FROM prep_members m LEFT JOIN interviews i ON m.member=i.user_id AND i.status='completed'
   AND i.created_at::timestamptz>=greatest(m.joined,now()-interval '7 days')
  WHERE m.code=? GROUP BY m.alias ORDER BY completed DESC,score DESC`,
      [me.code],
    )
    return { ...me, members }
  })
}
