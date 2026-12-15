export const topicMeta = {
  git: [
    'Git interview questions and answers with practice scenarios',
    'Predict what Git commits, trace a branch and resolve a merge conflict. Try three short scenarios with explanations in English and Hinglish.',
  ],
  react: [
    'React interview questions and answers with code examples',
    'Predict React interview code output with an interactive state queue. Practise list keys and controlled inputs with answers in English and Hinglish.',
  ],
  javascript: [
    'JavaScript interview questions with output and answers',
    'Predict output for promises, closures and array methods. Compare your reasoning with English and Hinglish explanations and try the event loop visualizer.',
  ],
}

export const introMeta = [
  'Self-introduction for a job interview with sample answers',
  'Build a 30-second self-introduction from your own project or college experience. Try English and Hinglish examples, then rehearse a longer answer.',
]

export const employers = { tcs: 'TCS', infosys: 'Infosys', amazon: 'Amazon', accenture: 'Accenture' }
export const companyPath = (id) => (Object.hasOwn(employers, id) ? '/' + id + '-preparation-plan' : null)
