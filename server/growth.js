import { many, one } from './db.js'
import { init as pilotsReady } from './pilots.js'
import { sandboxRoutes } from './sandboxLinks.js'

export function growthRoutes(api, { requireUser, publicUser }) {
  sandboxRoutes(api, { requireUser, publicUser })
  api.get('/api/comparison', async (req, res) => {
    const session = await requireUser(req, res)
    if (!session) return
    // Account history contains only summary scores. Answers, prompts and CV fields stay out.
    const rows = await many(
      `WITH recent AS (
      SELECT id,created_at,role,level,round_type,overall_score FROM interviews
      WHERE user_id=? AND status='completed' AND overall_score IS NOT NULL
      ORDER BY created_at DESC LIMIT 20)
      SELECT i.id,i.created_at AS at,i.role,i.level,i.round_type AS round,i.overall_score AS score,
      q.skill,q.score AS mark FROM recent i LEFT JOIN questions q ON i.id=q.interview_id AND q.score IS NOT NULL
      ORDER BY i.created_at DESC, i.id, q.position`,
      [session.row.id],
    )
    const reports = new Map()
    for (const { skill, mark, ...row } of rows) {
      if (!reports.has(row.id)) reports.set(row.id, { ...row, skills: Object.create(null) })
      if (skill) (reports.get(row.id).skills[skill] ??= []).push(mark)
    }
    res.json({ interviews: [...reports.values()] })
  })
  api.get('/api/admin/growth', async (req, res) => {
    const s = await requireUser(req, res)
    if (!s) return
    if (!publicUser(s.row).admin) return res.status(403).json({ error: 'Admin access required.' })
    await pilotsReady()
    const period = String(req.query.days) === '28' ? 28 : 7
    const [daily, accounts, products] = await Promise.all([
      many(
        `SELECT day::text AS day, event,total::int AS n FROM prep_events
      WHERE day BETWEEN CURRENT_DATE - ?::int AND CURRENT_DATE
      AND event IN ('source_search','source_instagram','source_youtube','source_linkedin','source_whatsapp','source_telegram','source_college','source_reddit','source_quora','source_github','active_browser','first_visit','study_saved','study_session_done','study_start','study_return7','daily_interview_done','live_contest_done','job_match','revision_started','shared_visit','invite_shared','plus_done','plus_view','comparison_view','interest_view')
      ORDER BY day`,
        [period + 7],
      ),
      one(
        `WITH joined AS (
        SELECT id FROM users WHERE created_at::timestamptz >= CURRENT_DATE - ?::int AND created_at::timestamptz < CURRENT_DATE
      ) SELECT count(*)::int AS signups,
      count(*) FILTER (WHERE EXISTS (SELECT 1 FROM interviews i WHERE i.user_id=j.id AND i.status='completed'))::int AS converted,
      count(*) FILTER (WHERE EXISTS (SELECT 1 FROM prep_referrals r WHERE r.invited=j.id))::int AS referred,
      count(*) FILTER (WHERE EXISTS (SELECT 1 FROM placement_interest p WHERE p.member=j.id))::int AS interested,
      CURRENT_DATE::text AS today FROM joined j`,
        [period],
      ),
      many(`SELECT offer,count(*)::int AS total, count(*) FILTER(WHERE reviewed=false)::int AS pending
        FROM placement_interest GROUP BY offer ORDER BY 2 DESC`),
    ])
    res.json({ period, daily, accounts, products })
  })
}
