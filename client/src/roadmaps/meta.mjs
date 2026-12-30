export const topicMeta = {
  git: [
    'Git Interview Questions & Answers — Commands & Merge Scenarios',
    'Prepare for Git interviews with rebase, branch, reset and merge conflict scenarios. Practice step-by-step answers in English and Hinglish.',
  ],
  react: [
    'React Interview Questions & Answers — Code Output & Hooks',
    'Predict React code output for state batching, hooks, keys and controlled inputs. Practise with interactive examples in English & Hinglish.',
  ],
  javascript: [
    'JavaScript Interview Questions & Output — Closures & Promises',
    'Predict JavaScript output for promises, closures, hoisting and the event loop. Compare your answers with English and Hinglish explanations.',
  ],
  express: [
    'Express.js Interview Questions & Answers — Middleware & Routing',
    'Practise Express.js interview questions on middleware order, error handling, async routes and REST API design with clear checklists and follow-ups.',
  ],
}

export const introMeta = [
  'How to Introduce Yourself in an Interview — Sample Answers',
  'Build a confident 30–60 second self-introduction for freshers and developers. Compare English and Hinglish sample answers and rehearse live.',
]

export const employers = { tcs: 'TCS', infosys: 'Infosys', amazon: 'Amazon', accenture: 'Accenture' }
export const companyPath = (id) => (Object.hasOwn(employers, id) ? '/' + id + '-preparation-plan' : null)
