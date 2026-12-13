// A trace language deliberately smaller than JavaScript. No user text is executed.
export const events = {
  log: 'Log now',
  promise: 'Resolved promise',
  micro: 'Microtask',
  timer: 'Timer',
  nested: 'Timer → promise',
  chain: 'Promise → microtask',
}
export function eventCode({ type, label }) {
  const log = 'console.log(' + JSON.stringify(label) + ')'
  const promise = 'Promise.resolve().then(() => ' + log + ')'
  const micro = 'queueMicrotask(() => ' + log + ')'
  return {
    log,
    promise,
    micro,
    timer: 'setTimeout(() => ' + log + ', 0)',
    nested: 'setTimeout(() => ' + promise + ', 0)',
    chain: 'Promise.resolve().then(() => ' + micro + ')',
  }[type]
}
export function eventTrace(script) {
  if (!script.length || script.length > 10) throw Error('Use 1 to 10 lines.')
  const stack = ['Script'],
    micro = [],
    timers = [],
    output = [],
    frames = []
  function emit(line, why) {
    const tasks = (q) => q.map(({ label, type }) => events[type] + ' · ' + label)
    frames.push({
      line,
      why,
      stack: [...stack],
      micro: tasks(micro),
      timers: tasks(timers),
      output: [...output],
    })
  }
  function processCall(job) {
    const { line, label, type } = job
    if (type === 'log') {
      output.push(label)
      emit(line, 'Synchronous code prints ' + label + '.')
    } else if (type === 'timer' || type === 'nested') {
      timers.push(job)
      emit(line, 'Register a zero-delay timer. Its callback waits for a later task.')
    } else if (type === 'promise' || type === 'micro' || type === 'chain') {
      micro.push(job)
      emit(line, 'Queue a microtask for the next checkpoint.')
    } else throw Error('Unknown action.')
  }
  emit(0, 'The browser starts the script as one task.')
  script.forEach((task, i) => processCall({ ...task, line: i + 1 }))
  stack.pop()
  emit(0, 'The script finished. Check for waiting microtasks before the next timer.')
  while (micro.length || timers.length) {
    const isMicro = micro.length > 0
    const job = isMicro ? micro.shift() : timers.shift()
    const { type, label, line } = job
    stack.push(events[type] + ' callback')
    emit(
      line,
      isMicro
        ? 'Start the oldest waiting microtask.'
        : 'No microtasks remain. Start the next timer callback.',
    )
    if (type === 'chain' || type === 'nested')
      processCall({ ...job, type: type === 'chain' ? 'micro' : 'promise' })
    else {
      output.push(label)
      emit(line, 'The callback prints ' + label + '.')
    }
    stack.pop()
    emit(0, 'The callback finished. Check the microtask queue again.')
  }
  return frames
}

export const programs = {
  'Running total': 'total = 0\nfor x in [3, 0, 5]:\n    total += x\n    print(total)',
  'Count down': 'for i in range(5, 0, -1):\n    print(i)\nprint(0)',
  Multiply: 'product = 1\nfor i in range(1, 6):\n    product *= i\nprint(product)',
}
const keywords = new Set(
  'False None True and as assert async await break class continue def del elif else except finally for from global if import in is lambda nonlocal not or pass raise return try while with yield range print'.split(
    ' ',
  ),
)
const numberPattern = /^(?:0|[1-9][0-9]*)$/
const identifier = /^[A-Za-z_][A-Za-z_0-9]*$/
const requireName = (name) => {
  if (!identifier.test(name) || keywords.has(name)) throw Error('Use a simple variable name.')
}
function integer(n) {
  if (!Number.isSafeInteger(n) || Math.abs(n) > 1000000000) throw Error('Stay within ±1 billion.')
  return n
}
function calculate(text, vars) {
  let i = 0
  const tokens = text.match(/[A-Za-z_][A-Za-z_0-9]*|\d+|\/\/|\S/g) || []
  if (tokens.length > 50) throw Error('Use a shorter expression.')
  function atom() {
    const name = tokens[i++]
    if (name === '-') return -atom()
    if (name === '+') return atom()
    if (name === '(') {
      const x = expression()
      if (tokens[i++] !== ')') throw Error('Missing closing parenthesis.')
      return x
    }
    if (name && numberPattern.test(name)) return integer(Number(name))
    if (name && identifier.test(name)) {
      if (!Object.hasOwn(vars, name)) throw Error('Assign ' + name + ' first.')
      return vars[name]
    }
    throw Error('Expected an integer or a variable.')
  }
  function term() {
    let n = atom()
    while (['*', '//', '%'].includes(tokens[i])) {
      const op = tokens[i++],
        m = atom()
      if (!m && op !== '*') throw Error('Cannot divide by zero.')
      n = integer(op === '*' ? n * m : op === '//' ? Math.floor(n / m) : n - Math.floor(n / m) * m)
    }
    return n
  }
  function expression() {
    let n = term()
    while (['+', '-'].includes(tokens[i])) {
      const op = tokens[i++],
        m = term()
      n = integer(op === '+' ? n + m : n - m)
    }
    return n
  }
  const result = expression()
  if (i !== tokens.length) throw Error('Use +, -, *, //, % and parentheses with integers.')
  return result
}
function sequence(source, vars) {
  const [match, values, list] = source.match(/^(?:range\s*\((.*)\)|\[(.*)\])$/) || []
  if (!match) throw Error('Use range(...) or an inline list of integers.')
  const args = (values ?? list).trim().replace(/,$/, '')
  const entries = args ? args.split(',').map((t) => calculate(t, vars)) : []
  if (list !== undefined) {
    if (entries.length > 30) throw Error('Use at most 30 items.')
    return entries
  }
  if (!entries.length || entries.length > 3) throw Error('Use one to three numbers in range().')
  const [start, stop, step = 1] = entries.length === 1 ? [0, entries[0]] : entries
  if (!step) throw Error('A range needs a nonzero step.')
  const n = Math.max(0, Math.ceil((stop - start) / step))
  if (n > 30) throw Error('Use a range with at most 30 values.')
  return Array.from({ length: n }, (_, i) => start + i * step)
}
export function pythonTrace(source) {
  if (source.length > 1800 || source.split('\n').length > 28) throw Error('Use at most 28 short lines.')
  const rows = source
    .split('\n')
    .map((line, i) => {
      const text = line.split('#')[0].trimEnd()
      return { line: i + 1, indent: text.length - text.trimStart().length, code: text.trim() }
    })
    .filter((x) => x.code)
  if (!rows.length) throw Error('Enter statements before tracing.')
  const vars = Object.create(null),
    output = [],
    frames = []
  let line = 1
  function record(why) {
    if (frames.length >= 180) throw Error('Shorten the loops to stay below 180 steps.')
    frames.push({ line, why, vars: { ...vars }, output: [...output] })
  }
  function statement(row) {
    line = row.line
    const print = row.code.match(/^print\s*\((.+)\)$/)
    if (print) {
      const n = calculate(print[1], vars)
      output.push(String(n))
      record('Print ' + n + ' without changing variables.')
      return
    }
    const assign = row.code.match(/^(\w+)\s*(\+=|-=|\*=|=)\s*(.+)$/)
    if (!assign) throw Error('Use an assignment, print or a single-level for loop.')
    const [, key, op, right] = assign
    requireName(key)
    const expr = op === '=' ? right : key + ' ' + op[0] + ' (' + right + ')'
    vars[key] = calculate(expr, vars)
    record('Set ' + key + ' to ' + vars[key] + '.')
  }
  try {
    for (let i = 0; i < rows.length; i++) {
      const row = rows[i]
      line = row.line
      if (row.indent) throw Error('Unexpected indentation.')
      const loop = row.code.match(/^for\s+(\w+)\s+in\s+(.+?)\s*:$/)
      if (!loop) {
        statement(row)
        continue
      }
      requireName(loop[1])
      const entries = sequence(loop[2], vars),
        body = []
      while (rows[i + 1]?.indent) {
        const next = rows[++i]
        if (body.length && next.indent !== body[0].indent)
          throw Error('Use one indentation level inside a loop.')
        body.push(next)
      }
      if (!body.length) throw Error('Indent the next line to create a loop body.')
      for (const [idx, n] of entries.entries()) {
        line = row.line
        vars[loop[1]] = n
        record('Iteration ' + (idx + 1) + ' of ' + entries.length + '. Set ' + loop[1] + ' to ' + n + '.')
        body.forEach(statement)
      }
      line = row.line
      record(entries.length ? 'The loop is complete.' : 'Empty sequence. Skip the body.')
    }
  } catch (error) {
    throw Error('Line ' + line + ' · ' + error.message)
  }
  return frames
}
