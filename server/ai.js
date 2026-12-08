import { studyLinks, SKILL_LIST } from './questions.js'

const DEVANAGARI = /[\u0900-\u097F]/

function modelName() {
  return process.env.GROQ_MODEL || 'openai/gpt-oss-120b'
}

export function aiEnabled() {
  return Boolean(process.env.GROQ_API_KEY)
}

function parseJson(text) {
  const fenced = String(text || '').match(/```(?:json)?\s*([\s\S]*?)```/)
  const raw = fenced ? fenced[1] : String(text || '')
  const start = raw.indexOf('{')
  const end = raw.lastIndexOf('}')
  if (start < 0 || end <= start) throw new Error('The model did not return JSON.')
  return JSON.parse(raw.slice(start, end + 1))
}

async function complete(messages, temperature) {
  const response = await fetch('https://api.groq.com/openai/v1/chat/completions', {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${process.env.GROQ_API_KEY}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      model: modelName(),
      temperature,
      messages,
    }),
    signal: AbortSignal.timeout(35000),
  })
  const body = await response.json().catch(() => ({}))
  if (!response.ok) {
    const message = body?.error?.message || `Groq returned ${response.status}`
    throw new Error(message)
  }
  return body?.choices?.[0]?.message?.content || ''
}

function english(value, label) {
  const text = String(value || '').trim()
  if (!text || DEVANAGARI.test(text)) {
    throw new Error(`${label} must be English.`)
  }
  return text
}

export async function generateWithGroq({
  role,
  level,
  experienceYears,
  skills,
  cvText,
  goal,
  domain,
  count,
  focusTopics = [],
}) {
  const labels = SKILL_LIST.filter((skill) => skills.includes(skill.id))
    .map((skill) => `${skill.id}: ${skill.label}`)
    .join(', ')
  const content = await complete(
    [
      {
        role: 'system',
        content:
          'You write original interview questions in English only. Never copy questions from GeeksforGeeks, W3Schools, Javatpoint, or any other site. Return JSON only.',
      },
      {
        role: 'user',
        content: `Create ${count} interview questions.
Role: ${role}
Level: ${level}
Experience: ${experienceYears} years
Goal: ${goal}
Product context: ${domain}
Skills: ${labels}
CV excerpt:
${String(cvText || '').slice(0, 5000) || 'No CV text.'}
${focusTopics.length ? `Weak topics from the last mock. Ask new questions about these, with new wording:\n${focusTopics.map((topic) => `- ${topic}`).join('\n')}` : ''}

JSON shape:
{"questions":[{"skill":"react","topic":"short topic","prompt":"one English question","concepts":[{"label":"point name","aliases":["word","phrase"],"fix":"what a strong answer should say","weight":2}],"stretch":"one extra point to mention next time"}]}

Rules:
- Use only the skill ids given above.
- 3 concepts per question. Aliases are words a correct spoken answer would include.
- Mix the selected skills. Match the level.
- No Hindi and no Devanagari.`,
      },
    ],
    0.7
  )

  const parsed = parseJson(content)
  const questions = Array.isArray(parsed.questions) ? parsed.questions : []
  const known = new Set(skills)
  const clean = []
  for (const item of questions) {
    if (clean.length === count) break
    const skill = known.has(item.skill) ? item.skill : skills[0]
    const concepts = (Array.isArray(item.concepts) ? item.concepts : [])
      .slice(0, 4)
      .map((concept) => ({
        label: english(concept.label, 'concept'),
        aliases: (Array.isArray(concept.aliases) ? concept.aliases : [])
          .map((alias) => String(alias))
          .filter((alias) => alias && !DEVANAGARI.test(alias))
          .slice(0, 6),
        fix: english(concept.fix, 'expected point'),
        weight: Number(concept.weight) > 0 ? Number(concept.weight) : 1,
      }))
      .filter((concept) => concept.aliases.length)
    if (concepts.length < 2) continue
    clean.push({
      templateId: `groq-${clean.length + 1}-${skill}`,
      skill,
      topic: english(item.topic, 'topic').slice(0, 80),
      prompt: english(item.prompt, 'question'),
      concepts,
      stretch: english(item.stretch || 'Add one tradeoff or edge case.', 'stretch'),
      refs: studyLinks(skill),
    })
  }
  if (clean.length < Math.min(3, count)) {
    throw new Error('Groq returned too few usable questions.')
  }
  return clean
}

export async function reviewWithGroq({ question, answer, level, role, goal }) {
  const points = question.concepts
    .map((concept, index) => `${index + 1}. ${concept.label}: ${concept.fix}`)
    .join('\n')
  const content = await complete(
    [
      {
        role: 'system',
        content:
          'You score a spoken interview answer in English only. Compare it with the expected points. Do not give a high score for a short or off-topic answer. Return JSON only.',
      },
      {
        role: 'user',
        content: `Role: ${role}
Level: ${level}
Goal: ${goal}
Question: ${question.prompt}
Expected points:
${points}
Candidate answer:
${answer}

JSON shape:
{"score":7,"strengths":["point names that were covered"],"gaps":[{"topic":"missing point","fix":"what to say next time"}],"note":"one English sentence","nextStep":"one English sentence"}
score is an integer from 0 to 10.
No Hindi and no Devanagari.`,
      },
    ],
    0.2
  )
  const parsed = parseJson(content)
  const score = Math.max(0, Math.min(10, Math.round(Number(parsed.score))))
  if (!Number.isFinite(score)) throw new Error('Groq did not return a score.')
  const strengths = (Array.isArray(parsed.strengths) ? parsed.strengths : [])
    .map((item) => english(item, 'strength'))
    .slice(0, 5)
  const gaps = (Array.isArray(parsed.gaps) ? parsed.gaps : [])
    .slice(0, 5)
    .map((gap) => ({
      topic: english(gap.topic, 'gap'),
      fix: english(gap.fix, 'fix'),
    }))
  return {
    score,
    band: score >= 8 ? 'Strong' : score >= 6 ? 'Decent' : score >= 4 ? 'Shaky' : 'Weak',
    strengths,
    gaps,
    note: english(parsed.note, 'note'),
    nextStep: english(parsed.nextStep || question.stretch, 'next step'),
    source: 'Groq',
  }
}
