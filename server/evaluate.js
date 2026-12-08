const CUES = [
  'because',
  'so that',
  'for example',
  'example',
  'however',
  'instead',
  'difference',
  'compared',
  'tradeoff',
  'trade-off',
  'reason',
  'which means',
  'suppose',
  'lets say',
  "let's say",
  'first',
  'then',
]

const WORD_FLOOR = {
  beginner: 28,
  intermediate: 42,
  advanced: 58,
}

export function fold(value) {
  return String(value || '')
    .toLowerCase()
    .replace(/[^a-z0-9+#=]+/g, ' ')
    .replace(/\s+/g, ' ')
    .trim()
}

function hasAlias(text, alias) {
  const needle = fold(alias)
  if (!needle) return false
  const escaped = needle.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')
  return new RegExp(`(?:^| )${escaped}(?: |$)`).test(` ${text} `)
}

function cueScore(text) {
  const hits = CUES.filter((cue) => text.includes(cue)).length
  return Math.min(1, hits / 3)
}

export function evaluateAnswer(question, answer, level) {
  const raw = String(answer || '').trim()
  const text = fold(raw)
  const words = text ? text.split(' ') : []
  const safeLevel = WORD_FLOOR[level] ? level : 'intermediate'

  if (words.length < 8) {
    return {
      score: words.length === 0 ? 0 : 1,
      band: 'Weak',
      strengths: [],
      gaps: question.concepts.slice(0, 3).map(toGap),
      note: 'The answer is too short. Give a definition, then an example, then one real use.',
      nextStep: question.stretch,
    }
  }

  const strengths = []
  const gaps = []
  let earned = 0
  let total = 0

  for (const concept of question.concepts) {
    const weight = concept.weight || 1
    total += weight
    const matched = concept.aliases.some((alias) => hasAlias(text, alias))
    if (matched) {
      earned += weight
      strengths.push(concept.label)
    } else {
      gaps.push(toGap(concept))
    }
  }

  const coverage = total ? earned / total : 0
  const lengthScore = Math.min(1, words.length / WORD_FLOOR[safeLevel])
  let score10 = (coverage * 0.72 + cueScore(text) * 0.16 + lengthScore * 0.12) * 10

  if (words.length < 15) score10 = Math.min(score10, 3.4)
  else if (lengthScore < 0.45) score10 = Math.min(score10, 6.2)

  const promptWords = new Set(fold(question.prompt).split(' ').filter((w) => w.length > 3))
  const overlap = words.filter((word) => promptWords.has(word)).length / words.length
  if (overlap > 0.72 && coverage < 0.5) {
    score10 = Math.min(score10, 3)
  }

  const score = Math.max(0, Math.min(10, Math.round(score10)))

  let note
  const matched = strengths.length
  const expected = question.concepts.length
  if (coverage === 0) {
    note = `Matched 0 of ${expected} expected points. Say the missing points below in your own words.`
  } else if (score >= 8) {
    note = `Matched ${matched} of ${expected} expected points. Next time, add one edge case or tradeoff.`
  } else if (score >= 6) {
    note = `Matched ${matched} of ${expected} expected points. Add an example for each gap and this answer is interview-ready.`
  } else {
    note = `Matched ${matched} of ${expected} expected points. The idea is thin. Give one sentence for each missing point.`
  }

  return {
    score,
    band: bandFor(score),
    strengths,
    gaps,
    note,
    nextStep: question.stretch,
  }
}

function toGap(concept) {
  return {
    topic: concept.label,
    fix: concept.fix,
  }
}

export function bandFor(score) {
  if (score >= 8) return 'Strong'
  if (score >= 6) return 'Decent'
  if (score >= 4) return 'Shaky'
  return 'Weak'
}

export function summarize(overall) {
  if (overall >= 80) {
    return 'Strong round. Your answers already include examples. Add one tradeoff or production bug to each answer.'
  }
  if (overall >= 60) {
    return 'Solid round. The foundation is there. Cover the gaps below with one example each and the score moves past 75.'
  }
  if (overall >= 40) {
    return 'Some ideas are right, but the answers are incomplete. For every question, say what it means, give an example, and say when you would use it.'
  }
  return 'The answers are short or off topic. Learn one clear explanation per skill, then take the mock again and name the concepts out loud.'
}
