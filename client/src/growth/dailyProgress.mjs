// The five slots have stable topics. Save only the missed topics, never a learner's answers.
export const strands = [
  [
    'Development tools',
    '/review-code',
    'Predict one line of output, run the example, then change a single input.',
  ],
  [
    'Aptitude',
    '/aptitude',
    'Write the units next to each number before calculating. Check the result backwards.',
  ],
  [
    'Problem solving',
    '/dsa-patterns',
    'Trace the smallest input by hand, then explain why your approach still works for duplicates.',
  ],
  [
    'CS fundamentals',
    '/quiz-battle',
    'Define the term in one sentence. Give an example and a counterexample before your next quiz.',
  ],
  [
    'Workplace English',
    '/english-interview-practice',
    'Use the phrase in a one-minute project update. Repeat it in simpler words.',
  ],
]
export const journalKey = 'ip:daily-round:v1'
export function matchFromLink(hash, today) {
  const match = /^#round=(\d{5})&score=([0-5])$/.exec(hash)
  if (!match || +match[1] > today || today - +match[1] >= 30) return null
  return { day: +match[1], score: +match[2] }
}

export function loadRounds(today) {
  try {
    const raw = JSON.parse(localStorage.getItem(journalKey))
    if (!Array.isArray(raw)) return null
    const clean = new Map()
    for (const row of raw.slice(-365)) {
      if (!Number.isInteger(row?.day) || row.day > today || row.day < today - 364) continue
      if (
        !Array.isArray(row.misses) ||
        !row.misses.every((n) => Number.isInteger(n) && n >= 0 && n < strands.length)
      )
        continue
      clean.set(row.day, { day: row.day, misses: [...new Set(row.misses)] })
    }
    return [...clean.values()].sort((a, b) => a.day - b.day)
  } catch {
    return null
  }
}

export function updateJournal(today, result) {
  const rows = loadRounds(today) ?? []
  if (result && !rows.some((r) => r.day === today)) {
    const misses = result.review.flatMap((item, i) => (item.ok ? [] : [i]))
    rows.push({ day: today, misses })
  }
  localStorage.setItem(journalKey, JSON.stringify(rows))
  return rows
}

export function weekSummary(rows, today) {
  const scores = new Map(rows.map((r) => [r.day, strands.length - r.misses.length]))
  let cursor = scores.has(today) ? today : today - 1
  let streak = 0
  while (scores.has(cursor--)) streak++
  const week = Array.from({ length: 7 }, (_, i) => ({
    day: today - 6 + i,
    score: scores.get(today - 6 + i),
  }))
  return { week, streak, todayScore: scores.get(today) }
}

export function nextDrill(result, rows, day) {
  const recent = rows.filter((r) => r.day >= day - 6 && r.day < day)
  const missed = result.review.flatMap((r, i) =>
    r.ok
      ? []
      : [
          {
            index: i,
            count: 1 + recent.filter((row) => row.misses.includes(i)).length,
          },
        ],
  )
  return missed.sort((a, b) => b.count - a.count)[0] ?? null
}
