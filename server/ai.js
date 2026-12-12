import { hosted, isPreview } from './runtime.js'
import { studyLinks, SKILL_LIST } from './questions.js'

const DEVANAGARI = /[\u0900-\u097F]/

function localModel(){
  return !hosted && process.env.LOCAL_MODEL
}

function modelName() {
  if(localModel())return localModel()
  return process.env.GROQ_MODEL || 'openai/gpt-oss-120b'
}

export function aiEnabled() {
  if(isPreview())return false
  return Boolean(localModel()) || process.env.ENABLE_EXTERNAL_AI === 'true' && Boolean(process.env.GROQ_API_KEY)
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
  const local=localModel()
  const response = await fetch(local?'http://127.0.0.1:11434/v1/chat/completions':'https://api.groq.com/openai/v1/chat/completions', {
    method: 'POST',
    headers: {
      ...(!local && { Authorization: `Bearer ${process.env.GROQ_API_KEY}` }),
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
    const message = body?.error?.message || `Model returned ${response.status}`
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
  round = 'technical',
  company = '',
  jobDescription = '',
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
Round: ${round}
Company: ${company || 'Not specified'}
Experience: ${experienceYears} years
Goal: ${goal}
Product context: ${domain}
Skills: ${labels}
CV excerpt:
${String(cvText || '').slice(0, 4000) || 'No CV text.'}
Job description:
${String(jobDescription || '').slice(0, 2500) || 'None.'}
${focusTopics.length ? `Weak topics from the last mock. Ask new questions about these, with new wording:\n${focusTopics.map((topic) => `- ${topic}`).join('\n')}` : ''}

JSON shape:
{"questions":[{"skill":"react","topic":"short topic","prompt":"one English question","concepts":[{"label":"point name","aliases":["word","phrase"],"fix":"what a strong answer should say","weight":2}],"stretch":"one extra point to mention next time"}]}

Rules:
- Use only the skill ids given above.
- 3 concepts per question. Aliases are words a correct spoken answer would include.
- Mix the selected skills. Match the level.
- If the round is recruiter screen, ask about the introduction, one project, why this role, and working with people. Use skill id "screen".
- If the round is behavioral, ask for a real story with situation, action, and result. Use skill id "behavioral".
- If the round is coding, every prompt must ask them to write a short function. State the input, the output, and one example. Do not ask only for a definition. Aliases must be tokens a correct solution would contain, such as return, for, if, select, or def. Do not copy a published coding problem.
- If a company or job description is present, use that context. Do not copy a published interview question.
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
      templateId: `model-${clean.length + 1}-${skill}`,
      skill,
      topic: english(item.topic, 'topic').slice(0, 80),
      prompt: english(item.prompt, 'question'),
      concepts,
      stretch: english(item.stretch || 'Add one tradeoff or edge case.', 'stretch'),
      refs: studyLinks(skill),
    })
  }
  if (clean.length < Math.min(3, count)) {
    throw new Error('Model returned too few usable questions.')
  }
  return clean
}

export async function followUpWithGroq({ question, answer, feedback, mode, role, round, company }) {
  const gap = feedback?.gaps?.[0]
  const intent = mode === 'narrow'
    ? 'The answer was thin. Ask a smaller question on the same topic, asking for one example.'
    : mode === 'probe'
      ? 'The answer missed a point. Ask a follow-up about that missing point.'
      : 'The answer was strong. Ask one follow-up about a tradeoff or edge case.'
  const content = await complete(
    [
      {
        role: 'system',
        content: 'You ask one original English follow-up interview question. Return JSON only.',
      },
      {
        role: 'user',
        content: `Role: ${role}
Round: ${round}
Company: ${company || 'Not specified'}
Original question: ${question.prompt}
Candidate answer: ${String(answer || '').slice(0, 2000)}
Missing point: ${gap ? `${gap.topic}: ${gap.fix}` : 'none'}
${intent}

JSON shape:
{"topic":"short topic","prompt":"one follow-up question","concepts":[{"label":"point","aliases":["word"],"fix":"what to say","weight":1}]}
No Hindi and no Devanagari.`,
      },
    ],
    0.4
  )
  const parsed = parseJson(content)
  const concepts = (Array.isArray(parsed.concepts) ? parsed.concepts : [])
    .slice(0, 3)
    .map((concept) => ({
      label: english(concept.label, 'concept'),
      aliases: (Array.isArray(concept.aliases) ? concept.aliases : [])
        .map((alias) => String(alias))
        .filter((alias) => alias && !DEVANAGARI.test(alias))
        .slice(0, 6),
      fix: english(concept.fix, 'expected point'),
      weight: 1,
    }))
    .filter((concept) => concept.aliases.length)
  return {
    templateId: `follow-${String(question.id).slice(0, 8)}`,
    skill: question.skill,
    topic: `Follow-up: ${english(parsed.topic || question.topic, 'topic').slice(0, 70)}`,
    prompt: english(parsed.prompt, 'question'),
    concepts: concepts.length ? concepts : question.concepts,
    stretch: 'Add one concrete detail from your own work.',
    refs: question.refs || [],
    isFollowUp: true,
  }
}

export async function reviewWithGroq({ question, answer, level, role, goal, round, company, cvText }) {
  const points = question.concepts
    .map((concept, index) => `${index + 1}. ${concept.label}: ${concept.fix}`)
    .join('\n')
  const content = await complete(
    [
      {
        role: 'system',
        content:
          'You score an interview answer in English only. Compare it with the expected points. For a coding round, score the code they wrote, not a speech. Do not give a high score for a short or off-topic answer. Return JSON only.',
      },
      {
        role: 'user',
        content: `Role: ${role}
Level: ${level}
Round: ${round || 'technical'}
Company: ${company || 'Not specified'}
CV excerpt: ${String(cvText || '').slice(0, 800) || 'None.'}
Question: ${question.prompt}
Expected points:
${points}
Candidate answer:
${answer}

JSON shape:
{"score":7,"strengths":["point names that were covered"],"gaps":[{"topic":"missing point","fix":"what to say next time"}],"note":"one English sentence","nextStep":"one English sentence","modelAnswer":"four short sentences using the candidate CV if present","star":{"situation":true,"task":true,"action":true,"result":false,"hasNumber":false}}
score is an integer from 0 to 10.
For a behavioral round, score the story on situation, task, action, and result. A missing result cannot score above 6.
modelAnswer must sound like the candidate and may use only facts from the CV excerpt or the answer. Do not invent an employer, a metric, or a result that is not written there. If a number is missing, tell them to add the real one.
If the round is coding, modelAnswer must be a short correct function for this question. Do not turn it into a story.
No Hindi and no Devanagari.`,
      },
    ],
    0.2
  )
  const parsed = parseJson(content)
  const score = Math.max(0, Math.min(10, Math.round(Number(parsed.score))))
  if (!Number.isFinite(score)) throw new Error('Model did not return a score.')
  const strengths = (Array.isArray(parsed.strengths) ? parsed.strengths : [])
    .map((item) => english(item, 'strength'))
    .slice(0, 5)
  const gaps = (Array.isArray(parsed.gaps) ? parsed.gaps : [])
    .slice(0, 5)
    .map((gap) => ({
      topic: english(gap.topic, 'gap'),
      fix: english(gap.fix, 'fix'),
    }))
  const star = parsed.star && typeof parsed.star === 'object'
  ? {
      situation: Boolean(parsed.star.situation),
      task: Boolean(parsed.star.task),
      action: Boolean(parsed.star.action),
      result: Boolean(parsed.star.result),
      hasNumber: Boolean(parsed.star.hasNumber),
    }
  : null
  let modelAnswer = ''
  try {
    modelAnswer = english(parsed.modelAnswer, 'model answer')
  } catch {
    modelAnswer = ''
  }
  return {
    score,
    band: score >= 8 ? 'Strong' : score >= 6 ? 'Decent' : score >= 4 ? 'Shaky' : 'Weak',
    strengths,
    gaps,
    note: english(parsed.note, 'note'),
    nextStep: english(parsed.nextStep || question.stretch, 'next step'),
    star: round === 'behavioral' ? star : null,
    modelAnswer,
    source: 'Expected points',
  }
}
