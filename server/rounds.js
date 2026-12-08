export const ROUNDS = [
  {
    id: 'screen',
    label: 'Recruiter screen',
    hint: 'Intro, a project, and why this role',
  },
  {
    id: 'technical',
    label: 'Technical',
    hint: 'Skills, tradeoffs, and how you build',
  },
  {
    id: 'coding',
    label: 'Coding',
    hint: 'Write a short function. It is scored, not run',
  },
  {
    id: 'behavioral',
    label: 'Behavioral',
    hint: 'Stories with situation, action, and result',
  },
]

const COUNTS = { beginner: 5, intermediate: 6, advanced: 7 }

const SCREEN = [
  {
    topic: 'Introduction',
    prompts: [
      'Walk me through your background and the kind of {role} work you want next.',
      'Give me the two-minute version of who you are and what you have shipped.',
    ],
  },
  {
    topic: 'A project',
    prompts: [
      'Pick one project from your background. What was your part, and what changed because of it?',
      'Tell me about a project you are proud of. What did you personally do?',
    ],
  },
  {
    topic: 'Why this role',
    prompts: [
      'Why this {role} role{company}? What do you want to learn in the first six months?',
      'What kind of team and problems are you looking for, and why does that fit this role?',
    ],
  },
  {
    topic: 'Working with others',
    prompts: [
      'Tell me about a time you disagreed with a teammate. What did you do next?',
      'Describe a time you had to explain a technical choice to someone who does not write code.',
    ],
  },
  {
    topic: 'Ownership',
    prompts: [
      'Tell me about a time something you owned slipped. How did you handle it?',
      'When did you notice a problem before someone asked you to? What did you do?',
    ],
  },
]

const BEHAVIORAL = [
  {
    topic: 'A slipped deadline',
    prompts: [
      'Tell me about a time a release or deadline slipped. What was the situation, what did you do, and what was the result?',
      'Describe a plan that broke. What did you change, and how did it end?',
    ],
  },
  {
    topic: 'An incident you owned',
    prompts: [
      'Tell me about a bug or incident you owned. What did you do, and what was the outcome?',
      'Walk me through a production problem. What was your action, and what changed after it?',
    ],
  },
  {
    topic: 'Hard feedback',
    prompts: [
      'Tell me about feedback that changed how you work. What was the situation and the result?',
      'Describe a review or a mistake that taught you something you still use.',
    ],
  },
  {
    topic: 'A tradeoff',
    prompts: [
      'Tell me about a tradeoff between speed and quality. What did you choose, and what happened?',
      'Describe a time you had to cut scope. Who agreed, and what was the result?',
    ],
  },
  {
    topic: 'Helping someone else',
    prompts: [
      'Tell me about a time you unblocked someone else. What did you do, and what changed for the team?',
      'Describe a time you helped a teammate who was stuck. What was the result?',
    ],
  },
]

function fill(prompt, { role, company }) {
  const companyBit = company ? ` at ${company}` : ''
  return prompt.replaceAll('{role}', role || 'this').replaceAll('{company}', companyBit)
}

function conceptsFor(round) {
  if (round === 'behavioral') {
    return [
      { label: 'Situation', aliases: ['when', 'while', 'during', 'project', 'team'], fix: 'Name the situation in one sentence.', weight: 1 },
      { label: 'Action', aliases: ['i ', 'i built', 'i fixed', 'i decided', 'i talked', 'i wrote'], fix: 'Say what you personally did.', weight: 2 },
      { label: 'Result', aliases: ['result', 'reduced', 'increased', 'saved', 'shipped', 'so'], fix: 'End with the outcome, and a number if you have one.', weight: 2 },
    ]
  }
  return [
    { label: 'Your part', aliases: ['i ', 'i built', 'i worked', 'my role', 'i owned'], fix: 'Say what you personally did, not only what the team did.', weight: 2 },
    { label: 'A concrete project', aliases: ['project', 'built', 'feature', 'api', 'page', 'app'], fix: 'Name a real project or task.', weight: 1 },
    { label: 'Why it mattered', aliases: ['because', 'so that', 'result', 'learned', 'users'], fix: 'Say why it mattered or what you want next.', weight: 1 },
  ]
}

export function buildRoundQuestions({ round, role, level, company, cvText }) {
  const bank = round === 'behavioral' ? BEHAVIORAL : SCREEN
  const count = COUNTS[level] || 5
  const domain = String(cvText || '').slice(0, 80)
  const picked = []
  const pool = [...bank]
  while (picked.length < count) {
    if (!pool.length) break
    const index = Math.floor(Math.random() * pool.length)
    const item = pool.splice(index, 1)[0]
    const prompt = fill(item.prompts[Math.floor(Math.random() * item.prompts.length)], { role, company })
    picked.push({
      templateId: `${round}-${item.topic.toLowerCase().replace(/\s+/g, '-')}`,
      skill: round === 'behavioral' ? 'behavioral' : 'screen',
      topic: item.topic,
      prompt,
      concepts: conceptsFor(round),
      stretch: round === 'behavioral'
        ? 'Add the result, with a number if you have one.'
        : 'Add one detail only you would know from the work.',
      refs: [],
    })
  }
  return {
    domain: domain ? 'your background' : 'your background',
    skills: [round === 'behavioral' ? 'behavioral' : 'screen'],
    questions: picked,
  }
}

export function localFollowUp({ question, feedback, mode }) {
  const gap = feedback?.gaps?.[0]
  const topic = question.topic || 'this'
  let prompt
  if (mode === 'narrow') {
    prompt = gap
      ? `Stay on ${topic}. In one concrete example, what does "${gap.topic}" mean here?`
      : `Stay on ${topic}. Give one example from a project, in two sentences.`
  } else if (mode === 'probe') {
    prompt = gap
      ? `You covered part of ${topic}. What about ${gap.topic}? Say what you would do and why.`
      : `You mentioned ${topic}. Which detail would you add if the interviewer asked you to be more specific?`
  } else {
    prompt = `That answer on ${topic} is solid. What tradeoff or edge case would you mention if the interviewer pushed once more?`
  }
  return {
    templateId: `follow-${String(question.id || 'q').slice(0, 8)}`,
    skill: question.skill,
    topic: `Follow-up: ${topic}`,
    prompt,
    concepts: question.concepts?.length ? question.concepts : conceptsFor('screen'),
    stretch: question.stretch || 'Add one tradeoff.',
    refs: question.refs || [],
    isFollowUp: true,
  }
}
