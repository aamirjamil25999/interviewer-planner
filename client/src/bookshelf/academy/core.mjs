import { javascript } from './core-js.mjs'
import { python } from './core-py.mjs'
import { sql } from './core-sql.mjs'

// Keep each exercise's test oracles explicit. Do not evaluate snippets, starter
// code or solutions when importing course content in the browser or build.
function chapter(track, [slug, title, concept, hi, template, output, wrong, pitfall, interview, model, keys, drills, task, repair]) {
  const js = track === 'javascript'
  const db = track === 'sql'
  const example = template.replaceAll('~', '')
  const questions = []
  function choice(kind, prompt, snippet, choices, explain) {
    const answer = choices[0]
    const pivot = (slug.length + questions.length * 2) % choices.length
    const options = [...choices.slice(pivot), ...choices.slice(0, pivot)]
    questions.push({ kind, prompt, snippet, options, answer, explain })
  }
  function drill(line) {
    const [label, answer, a, b, explain] = line.split('~')
    const predict = label.startsWith('>')
    const kind = predict ? 'predict' : label.startsWith('!') ? 'bug' : 'quiz'
    choice(kind, predict ? 'Predict the output.' : label.replace(/^!/, ''), predict ? label.slice(1) : '', [answer, a, b], explain)
  }
  function wrap(expr) {
    if (db) return expr
    const body = expr.startsWith('@') ? expr.slice(1) : 'return ' + expr
    return js ? 'function solve(input) {\n  ' + body.replaceAll('\n','\n  ') + '\n}' :
      'def solve(input):\n    ' + body.replaceAll('\n','\n    ')
  }
  function code([prompt, expression, explain, pairs, broken]) {
    const cases = pairs.map(([input,expected]) => ({ input, expected }))
    if (broken) {
      // Two passing inputs and one counterexample, tested against this starter.
      const inputs = cases.map(c => db ? c.input || 'Original data' : JSON.stringify(c.input))
      choice('bug', prompt + (db ? ' Which fixture breaks this query?' : ' Which input exposes the bug?'), wrap(broken), inputs, explain)
    }
    const starter = broken ? wrap(broken) : db ? 'SELECT 0;' : wrap(js ? 'null' : 'None')
    questions.push({kind:'code', prompt: broken ? 'Repair the code. ' + prompt : prompt, starter, solution:wrap(expression), cases, explain})
  }
  const [before, answer, after] = template.split('~')
  choice('quiz', 'Complete the example to produce ' + output + '.', before + '____' + after, [answer, ...wrong], concept)
  drills.slice(0, 3).forEach(drill)
  code(task)
  drills.slice(3).forEach(drill)
  code(repair)
  return {track, slug, title, concept, hi, example, output, pitfall, interview, model, keywords: keys.split(' '), questions}
}

export const core = [
  ...javascript.map(course => chapter('javascript', course)),
  ...python.map(course => chapter('python', course)),
  ...sql.map(course => chapter('sql', course)),
]
