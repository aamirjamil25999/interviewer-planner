import { many, one, withTx } from './db.js'

// A row exists only for a new, explicitly opted-in interview account. Never
// backfill this table from feed posts. A second decision belongs to a moderator.
let installing
export function ensureExperiences() {
  installing ??= withTx(async (query) => {
    await query('SELECT pg_advisory_xact_lock(7572491)')
    await query(`CREATE TABLE IF NOT EXISTS prep_experience_pages (
      story TEXT PRIMARY KEY REFERENCES prep_stories(id) ON DELETE CASCADE,
      rounds SMALLINT NOT NULL CHECK (rounds BETWEEN 1 AND 20),
      difficulty TEXT NOT NULL CHECK (difficulty IN ('Easy','Moderate','Challenging')),
      lesson TEXT NOT NULL,
      opted_in_at TIMESTAMPTZ NOT NULL DEFAULT now(),
      published_at TIMESTAMPTZ
    )`)
  }).catch((error) => {
    installing = null
    throw error
  })
  return installing
}

export const experiencePath = (id) => '/library/experiences/' + id

export function personalDetails(...values) {
  return values.some((value) =>
    /@|https?:|www\.|(?:\d[\s().+-]*){8}|\b[\w-]+(?:\.[\w-]+)*\.(?:com|net|org|in|io|co|me|dev|app|top|edu|xyz)\b/i.test(
      value,
    ),
  )
}

export function checkSearchSubmission(b, text, company) {
  if (b.parent || company.toLowerCase() === 'study forum' || b.searchConsent !== true)
    return 'Only an interview experience can have a search page. Choose whether to allow one.'
  if (
    !Number.isInteger(b.rounds) ||
    b.rounds < 1 ||
    b.rounds > 20 ||
    !['Easy', 'Moderate', 'Challenging'].includes(b.difficulty)
  )
    return 'Choose a difficulty and enter 1–20 rounds.'
  if (
    typeof b.lesson !== 'string' ||
    b.lesson.trim().length < 60 ||
    b.lesson.trim().length > 600 ||
    text.length < 180 ||
    b.lesson.trim() === text
  )
    return 'For a separate page, describe the interview in at least 180 characters and add a distinct lesson of 60–600 characters.'
  if (personalDetails(b.lesson))
    return 'Remove contact details and links from your preparation tip.'
}

const publicFrom = `FROM prep_experience_pages e JOIN prep_stories s ON s.id=e.story
  WHERE e.published_at IS NOT NULL AND s.status='published' AND s.parent IS NULL
  AND s.company<>'Study forum'`

export async function publishedExperiences() {
  await ensureExperiences()
  return many(`SELECT s.id, s.company, s.role, e.difficulty, e.rounds ${publicFrom}
    ORDER BY e.published_at DESC, s.id`)
}

export async function experienceById(id) {
  if (!/^[a-f0-9]{8}-(?:[a-f0-9]{4}-){3}[a-f0-9]{12}$/.test(id)) return null
  await ensureExperiences()
  return one(
    `SELECT s.id,s.company,s.role,s.outcome,s.body,e.difficulty,e.rounds,e.lesson,
    to_char(e.published_at AT TIME ZONE 'Asia/Kolkata', 'YYYY-MM-DD') AS published
    ${publicFrom} AND s.id=?`,
    [id],
  )
}
