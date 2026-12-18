import { responses } from './guided-interviews.mjs'
import { web } from './guided-web.mjs'
import { compiled } from './guided-compiled.mjs'
import { tooling } from './guided-tooling.mjs'
import { debugging, debuggingPitfalls } from './guided-debugging.mjs'

// Each case has a design decision and a separate little program to reason about.
// The final two examples deliberately contain mistakes. Never execute snippets.
const readCase = (text) => {
  const [tool, need, snippet, result, reason, quizReason = reason] = text.split('~')
  return { tool, need, snippet, result, reason, quizReason }
}

function choices(options, seed) {
  const shuffled = [...options]
  for (let n = shuffled.length; n > 1; n--) {
    seed = (Math.imul(1664525, seed) + 1013904223) >>> 0
    const j = seed % n
    const tmp = shuffled[n - 1]
    shuffled[n - 1] = shuffled[j]
    shuffled[j] = tmp
  }
  return shuffled
}

function chapter(track, [slug, title, concept, hi, interview, anchors, ...cases], index) {
  const rows = cases.map(readCase)
  const seed = Array.from(track + slug).reduce((n, c) => (n * 31 + c.charCodeAt(0)) >>> 0, index)
  const pick = rows.map(({ tool, need, quizReason }, i) => ({
    kind: 'quiz',
    prompt: need,
    options: choices(
      rows.map((r) => r.tool),
      seed + i,
    ),
    answer: tool,
    explain: quizReason,
  }))
  const prompts = [
    'What is the observable effect?',
    'Which result matches this example?',
    'Trace the example. What happens?',
    'Which diagnosis fits this example?',
    'What would you flag in a code review?',
  ]
  const trace = rows.map(({ snippet, result, reason }, i) => ({
    kind: i < 3 ? 'predict' : 'bug',
    prompt: title + ' · ' + prompts[i],
    snippet,
    options: choices(
      rows.map((r) => r.result),
      seed + i + 7,
    ),
    answer: result,
    explain: reason,
  }))
  return {
    track,
    slug,
    title,
    concept,
    hi,
    example: rows[0].snippet,
    output: rows[0].result,
    pitfall: debuggingPitfalls[track + '/' + slug] ?? rows[4].reason,
    interview,
    model: responses[track + '/' + slug],
    keywords: anchors.split(','),
    questions: [
      pick[1],
      trace[2],
      pick[0],
      trace[4],
      pick[3],
      trace[1],
      pick[4],
      trace[0],
      pick[2],
      trace[3],
    ],
  }
}

export const guided = Object.entries({ ...web, ...compiled, ...tooling, ...debugging }).flatMap(([track, chapters]) =>
  chapters.map((lesson, index) => chapter(track, lesson, index)),
)
