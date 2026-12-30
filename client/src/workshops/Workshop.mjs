import { createElement as h } from 'react'

// The static reading view and hydrated tools share this exact markup. Use
// native disclosure so the answer is operable even when scripts are disabled.
export default function Workshop({ example, route }) {
  if (!example) return null
  const { title, scenario, code, expected, walkthrough, pitfall, task, solution } = example
  const related = {
    '/resume-builder': ['/cgpa-calculator', 'Check the credit-weighted CGPA on your resume'],
    '/career-roadmap': ['/salary-calculator', 'Compare the monthly pay in two offers'],
    '/aptitude': ['/quiz-battle', 'Try a quiz with a friend'],
    '/placement-test': ['/placement-papers', 'Practise with a placement paper'],
    '/review-code': ['/learn/debugging/regression-tests', 'Write a regression test'],
    '/coding-practice': ['/learn/debugging/minimal-reproduction', 'Isolate a failing input'],
    '/javascript-event-loop': ['/learn/debugging/tracing-errors', 'Trace an error'],
    '/python-visualizer': ['/learn/python/numbers', 'Practise division and remainders in Python'],
    '/sql-visualizer': ['/learn/sql/left-joins', 'Keep unmatched rows with a LEFT JOIN'],
    '/git-simulator': ['/learn/git/branches', 'Trace a branch merge in Git'],
    '/dsa-sheet': ['/learn/dsa/sliding-window', 'Practise a sliding window'],
    '/weekly-coding-contest': ['/learn/javascript/sets', 'Check for duplicates with a JavaScript Set'],
  }[route]
  return h('article', { className: 'ip-case', 'aria-labelledby': 'case-heading', id: 'worked-case', tabIndex: -1 },
    h('div', { className: 'ip-case-tag' }, 'Interview practice'),
    h('h2', { id: 'case-heading' }, title),
    h('p', null, scenario),
    code && h('pre', { tabIndex: 0, 'aria-label': 'Example code' }, h('code', null, code)),
    expected != null && h('div', { className: 'ip-result' }, 'Output ', h('code', null, expected)),
    h('h3', null, 'How to work it out'),
    h('p', null, walkthrough),
    h('p', { className: 'ip-caution' }, h('strong', null, 'Watch for this. '), pitfall),
    h('div', { className: 'ip-question' },
      h('h3', null, 'Your turn'),
      h('p', null, task),
      h('details', null,
        h('summary', null, 'Compare your answer'),
        h('p', null, solution),
      ),
    ),
    related && h('a', { className: 'ip-next', href: related[0] }, related[1], ' →'),
    h('small', null, 'AI-assisted practice example · ', h('a', { href: '/contact?topic=feedback' }, 'Suggest a correction')),
  )
}
