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

export function starCheck(answer) {
  const text = ` ${fold(answer)} `
  return {
    situation: /\b(when|while|during|project|team|release|bug)\b/.test(text),
    task: /\b(had to|needed|goal|responsible|asked|my job)\b/.test(text),
    action: /\bi\b/.test(text),
    result: /\b(result|reduced|increased|saved|shipped|fixed|resolved|improved|dropped|fell|grew|cut|delivered|outcome|so that)\b/.test(text),
    hasNumber: /\d/.test(String(answer || '')),
  }
}

export function buildModelAnswer(question, cvText) {
  const project = String(cvText || '')
    .split(/[.\n]/)
    .map((part) => part.trim())
    .find((part) => part.length > 40 && !/[\u0900-\u097F]/.test(part))
  const points = (question.concepts || []).slice(0, 3).map((concept) => concept.fix).filter(Boolean)
  const opener = project ? `On this work, ${project.slice(0, 140)}. ` : ''
  const body = points.length
    ? points.join(' ')
    : 'I would name what I did, why I chose it, and what changed.'
  return `${opener}${body} I would close with the tradeoff or the result.`.replace(/\s+/g, ' ').trim()
}

export function unknownAnswer(question, context = {}) {
  return {
    score: 2,
    band: 'Gap',
    strengths: [],
    gaps: (question.concepts || []).slice(0, 3).map(toGap),
    note: 'You marked this as unknown. The points below are what to say next time.',
    nextStep: question.stretch || 'Name one point, then one example.',
    star: context.round === 'behavioral' ? starCheck('') : null,
    modelAnswer: buildModelAnswer(question, context.cvText),
    source: 'Expected points',
  }
}

export function evaluateAnswer(question, answer, level, context = {}) {
  const raw = String(answer || '').trim()
  const text = fold(raw)
  const words = text ? text.split(' ') : []
  const coding = Boolean(context.coding)
  const safeLevel = WORD_FLOOR[level] ? level : 'intermediate'

  if (words.length < (coding ? 4 : 8)) {
    return {
      score: words.length === 0 ? 0 : 1,
      band: 'Weak',
      strengths: [],
      gaps: context.round === 'behavioral' ? [] : question.concepts.slice(0, 3).map(toGap),
      note: coding
        ? 'The code is too short. Write the function, including what it returns.'
        : context.round === 'behavioral'
          ? 'Tell a longer story about the task, your action and the outcome.'
          : 'The answer is too short. Give a definition, then an example, then one real use.',
      nextStep: question.stretch,
      star: context.round === 'behavioral' ? starCheck(raw) : null,
      modelAnswer: buildModelAnswer(question, context.cvText),
    }
  }

  const star = context.round === 'behavioral' ? starCheck(raw) : null
  const strengths = []
  const gaps = []
  let earned = 0
  let total = 0

  for (const concept of question.concepts) {
    const weight = concept.weight || 1
    total += weight
    const part = concept.label.toLowerCase()
    // The built-in STAR concepts and the STAR checklist must agree on what was covered.
    const matched = star && ['situation', 'task', 'action', 'result'].includes(part)
      ? star[part]
      : concept.aliases.some((alias) => hasAlias(text, alias))
    if (matched) {
      earned += weight
      strengths.push(concept.label)
    } else {
      gaps.push(toGap(concept))
    }
  }

  const coverage = total ? earned / total : 0
  const lengthScore = Math.min(1, words.length / (coding ? Math.max(12, WORD_FLOOR[safeLevel] / 2) : WORD_FLOOR[safeLevel]))
  let score10 = coding
    ? (coverage * 0.88 + lengthScore * 0.12) * 10
    : (coverage * 0.72 + cueScore(text) * 0.16 + lengthScore * 0.12) * 10

  if (!coding && words.length < 15) score10 = Math.min(score10, 3.4)
  else if (!coding && lengthScore < 0.45) score10 = Math.min(score10, 6.2)

  const promptWords = new Set(fold(question.prompt).split(' ').filter((w) => w.length > 3))
  const overlap = words.filter((word) => promptWords.has(word)).length / (words.length || 1)
  if (!coding && overlap > 0.72 && coverage < 0.5) {
    score10 = Math.min(score10, 3)
  }

  let score = Math.max(0, Math.min(10, Math.round(score10)))
  if (star && !star.result) {
    score = Math.min(score, 6)
  }

  let note
  const matched = strengths.length
  const expected = question.concepts.length
  if (expected === 0) {
    note = 'No expected points were supplied for this question.'
  } else if (matched === expected) {
    note = fullMatchNote(matched, score, coding, Boolean(star))
  } else if (coverage === 0) {
    note = `Matched 0 of ${expected} expected points. Say the missing points below in your own words.`
  } else if (score >= 8) {
    note = `Matched ${matched} of ${expected} expected points. Next time, add one edge case or tradeoff.`
  } else if (score >= 6) {
    note = `Matched ${matched} of ${expected} expected points. Use a brief example to explain each remaining point.`
  } else {
    note = `Matched ${matched} of ${expected} expected points. The idea is thin. Give one sentence for each missing point.`
  }
  if (star) {
    const missing = ['situation', 'task', 'action', 'result'].filter((part) => !star[part])
    if (missing.length) note = `${note} For a clearer STAR story, describe your ${missing.join(', ')}.`
  }

  return {
    score,
    band: bandFor(score),
    strengths,
    gaps,
    note,
    nextStep: star?.result ? 'Explain how you knew your action helped.' : question.stretch,
    star,
    modelAnswer: buildModelAnswer(question, context.cvText),
  }
}

function fullMatchNote(count, score, coding, behavioral) {
  const intro = `Matched ${count} of ${count} expected ${count === 1 ? 'point' : 'points'}.`
  if (coding) return `${intro} Check your code on an edge case to verify what it returns.`
  if (behavioral) return `${intro} Practise telling the story in the order it happened.`
  return score >= 8
    ? `${intro} Try explaining one tradeoff or edge case.`
    : `${intro} The score also reflects how fully you explain the answer. Expand on one point with a concrete example and explain why it matters.`
}

// Keep stored reports intact. Replace only the two contradictory notes generated by older versions.
export function displayFeedback(question, round) {
  const feedback = question.feedback
  const old = feedback?.note?.match(
    /^Matched ([1-9]\d*) of \1 expected points\. (?:The idea is thin\. Give one sentence for each missing point\.|Add an example for each gap and this answer is interview-ready\.)(.*)$/,
  )
  if (!old) return feedback
  const coding = round === 'coding' && !question.isFollowUp
  return {
    ...feedback,
    note: fullMatchNote(Number(old[1]), question.score, coding, round === 'behavioral') + old[2],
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
    return 'Strong round. Practise explaining one tradeoff or edge case.'
  }
  if (overall >= 60) {
    return 'Solid round. Revisit your lowest-scoring answer and explain one example in more detail.'
  }
  if (overall >= 40) {
    return 'Some ideas are right, but the answers are incomplete. For every question, say what it means, give an example, and say when you would use it.'
  }
  return 'The answers are short or off topic. Learn one clear explanation per skill, then take the mock again and name the concepts out loud.'
}
