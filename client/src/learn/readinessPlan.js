import { tasks } from './workshops.js'

export const checklistKey = 'ip:interview-checklist:v1'

export function checkedLabels(raw) {
  if (!Array.isArray(raw)) return []
  return tasks.map(([label]) => label).filter((label) => raw.includes(label))
}

const areas = [
  [
    'Speaking clearly',
    [0, 7],
    'Time one introduction, play it back and cut a repeated phrase. Keep the detail that shows what you actually did.',
  ],
  [
    'Project ownership',
    [1, 3],
    'Choose one group project. Name a decision you made, who helped and how you verified the result.',
  ],
  [
    'Role fit',
    [2, 4],
    'Choose a responsibility from the job description. Match it to a skill you used and prepare one technical follow-up.',
  ],
  [
    'Interview practice',
    [5, 6],
    'Run a timed mock, then rewrite one weak answer. State the mistake and show how you checked the correction.',
  ],
]
export function checklistPlan(checked) {
  const groups = areas.map(([title, indexes, tip]) => {
    const open = indexes.map((i) => tasks[i]).filter(([label]) => !checked.includes(label))
    return { title, open, tip, total: indexes.length }
  })
  const priority = groups.reduce((weakest, item) =>
    item.open.length > weakest.open.length ? item : weakest,
  )
  return { groups, priority: priority.open.length ? priority : null }
}
