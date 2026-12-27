export const topicMeta = {
  git: [
    'Git Interview Questions & Answers (2026) — Commands & Merge Scenarios',
    'Prepare for Git interviews with real rebase, branch, reset and merge conflict scenarios. Practice step-by-step answers in English and Hinglish.',
  ],
  react: [
    'React Interview Questions & Answers (2026) — Code Output & Hooks',
    'Master React interview code output questions on state batching, hooks, keys and controlled inputs. Practise with interactive examples in English & Hinglish.',
  ],
  javascript: [
    'JavaScript Interview Questions & Output (2026) — Closures & Promises',
    'Solve real JavaScript output questions on promises, closures, hoisting and event loop. Compare your answers with English and Hinglish explanations.',
  ],
  express: [
    'Express.js Interview Questions & Answers (2026) — Middleware & Routing',
    'Practise Express.js interview questions on middleware order, error handling, async routes and REST API design with clear checklists and follow-ups.',
  ],
}

export const introMeta = [
  'How to Introduce Yourself in an Interview (2026) — Sample Answers',
  'Build a confident 30–60 second self-introduction for freshers and developers. Compare real English and Hinglish sample answers and rehearse live.',
]

export const employers = { tcs: 'TCS', infosys: 'Infosys', amazon: 'Amazon', accenture: 'Accenture' }
export const companyPath = (id) => (Object.hasOwn(employers, id) ? '/' + id + '-preparation-plan' : null)
