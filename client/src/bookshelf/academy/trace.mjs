// These are fixed, hand-instrumented JS function bodies. Input is parsed as
// integers only. Each frame records the state after executing its highlighted line.
export const programs = {
  'binary-search': {
    name: 'Binary search', values: [2, 5, 8, 12, 16, 23, 38], target: 16,
    hint: 'Use sorted values. Each comparison rules out half of the remaining range.',
    cost: 'O(log n)',
    code: [
      'let lo = 0, hi = a.length - 1',
      'while (lo <= hi) {',
      '  const mid = Math.floor((lo + hi) / 2)',
      '  if (a[mid] === target) return mid',
      '  if (a[mid] < target) lo = mid + 1',
      '  else hi = mid - 1',
      '}',
      'return -1',
    ],
  },
  'bubble-sort': {
    name: 'Bubble sort', values: [7, 3, 8, 1, 5],
    hint: 'Compare neighbours and move the largest remaining value to the right.',
    cost: 'O(n²)',
    code: [
      'for (let end = a.length - 1; end > 0; end--) {',
      '  for (let i = 0; i < end; i++) {',
      '    if (a[i] > a[i + 1]) {',
      '      const tmp = a[i]',
      '      a[i] = a[i + 1]',
      '      a[i + 1] = tmp',
      '    }',
      '  }',
      '}',
      'return a',
    ],
  },
  'linked-list': {
    name: 'Linked list', values: [3, 4, -1, 1, 2],
    hint: 'Each value points to the next index. Start at index 0. Use −1 to end the chain.',
    cost: 'O(n)',
    code: [
      'const path = [], seen = new Set()',
      'let i = 0',
      'while (i !== -1) {',
      '  if (seen.has(i)) return "cycle"',
      '  seen.add(i)',
      '  path.push(i)',
      '  i = a[i]',
      '}',
      'return path',
    ],
  },
  'running-sum': {
    name: 'Loop & variables', values: [4, 2, -1, 7, 3],
    hint: 'Watch the loop index, running total and output change one line at a time.',
    cost: 'O(n)',
    code: [
      'let sum = 0',
      'const out = []',
      'for (let i = 0; i < a.length; i++) {',
      '  sum += a[i]',
      '  out.push(sum)',
      '}',
      'return out',
    ],
  },
  'linear-search': {
    name: 'Linear search', values: [7, 4, 9, 2, 4, 1], target: 2,
    hint: 'Start at the left and return the first matching index. Values can be unsorted.',
    cost: 'O(n)',
    code: [
      'for (let i = 0; i < a.length; i++) {',
      '  if (a[i] === target) return i',
      '}',
      'return -1',
    ],
  },
}

const integer = /^-?\d{1,2}$/
export function parseInput(mode, text, targetText) {
  if (!Object.hasOwn(programs, mode)) throw new Error('Choose a walkthrough.')
  const tokens = text.split(',').map((item) => item.trim())
  if (tokens.length > 8 || !tokens.every((item) => integer.test(item)))
    throw new Error('Enter 1 to 8 whole numbers from −99 to 99, separated by commas.')
  const values = tokens.map(Number)
  if (mode === 'binary-search' && values.some((v, i) => i > 0 && v < values[i - 1]))
    throw new Error('Binary search needs values in ascending order. Try ' + values.slice().sort((a,b) => a-b).join(', ') + '.')
  if (mode === 'linked-list' && values.some((v) => v < -1 || v >= values.length))
    throw new Error('Each pointer must be −1 or an index from 0 to ' + (values.length - 1) + '.')
  if (programs[mode].target === undefined) return { values }
  if (!integer.test(String(targetText).trim())) throw new Error('Enter a target from −99 to 99.')
  return { values, target: Number(targetText) }
}

export function buildTrace(mode, values, target) {
  const a = [...values], frames = []
  const n = a.length
  const indices = a.map((_, i) => i)
  let vars = {}, active = [], settled = []
  const frame = (line, message, result) => {
    frames.push({ line, message, values: a.slice(), vars: { ...vars }, active: [...active],
      settled: [...settled], result: Array.isArray(result) ? result.slice() : result })
  }
  switch (mode) {
    case 'binary-search': {
      let lo = 0, hi = n - 1
      vars = { lo, hi, target }
      frame(1, 'Include both endpoints in the search range.')
      while (lo <= hi) {
        vars = { lo, hi, target }
        active = []
        frame(2, 'The range still contains ' + (hi - lo + 1) + ' candidate(s).')
        const mid = Math.floor((lo + hi) / 2)
        active = [mid]
        vars = { lo, mid, hi, target }
        frame(3, 'Index ' + mid + ' is the midpoint. Its value is ' + a[mid] + '.')
        if (a[mid] === target) {
          frame(4, 'Found ' + target + ' at index ' + mid + '.', mid)
          return frames
        }
        frame(4, a[mid] + ' does not match ' + target + '.')
        const smaller = a[mid] < target
        if (smaller) lo = mid + 1
        else hi = mid - 1
        vars = { lo, mid, hi, target }
        active = []
        settled = indices.filter((i) => i < lo || i > hi)
        frame(smaller ? 5 : 6, smaller ? 'Discard the midpoint and everything to its left.' : 'Discard the midpoint and everything to its right.')
      }
      vars = { lo, hi, target }
      frame(2, 'The lower bound has crossed the upper bound.')
      frame(8, 'No matching index. Return −1.', -1)
      break
    }
    case 'linear-search': {
      for (let i = 0; i < n; i++) {
        vars = { i, target }
        active = [i]
        frame(1, 'Visit index ' + i + ' and read ' + a[i] + '.')
        if (a[i] === target) {
          frame(2, 'The first match is at index ' + i + '.', i)
          return frames
        }
        settled.push(i)
        active = []
        frame(2, a[i] + ' does not match ' + target + '.')
      }
      vars = { target }
      frame(1, 'All values have been checked.')
      frame(4, 'No matching index. Return −1.', -1)
      break
    }
    case 'bubble-sort': {
      for (let end = n - 1; end > 0; end--) {
        vars = { end }
        active = []
        frame(1, 'This pass puts the largest remaining value at index ' + end + '.')
        for (let i = 0; i < end; i++) {
          vars = { end, i }
          active = [i, i + 1]
          frame(2, 'Visit neighbouring indices ' + i + ' and ' + (i + 1) + '.')
          if (a[i] > a[i + 1]) {
            frame(3, a[i] + ' is larger than ' + a[i + 1] + '. Swap the pair.')
            const tmp = a[i]
            vars.tmp = tmp
            frame(4, 'Save ' + tmp + ' before overwriting the left value.')
            a[i] = a[i + 1]
            frame(5, 'Copy the smaller value into the left position.')
            a[i + 1] = tmp
            frame(6, 'Move ' + tmp + ' to the right. The swap is complete.')
          } else frame(3, 'The pair is already in order.')
        }
        settled.push(end)
        active = []
        vars = { end }
        frame(2, 'Index ' + end + ' now holds its final value.')
      }
      vars = {}
      settled = indices
      frame(1, 'No unsorted pairs remain.')
      frame(10, 'Return the sorted array.', a)
      break
    }
    case 'linked-list': {
      const seen = new Set(), path = []
      vars = { path: '[]', seen: '{}' }
      frame(1, 'Track the visited nodes so a cycle cannot run forever.')
      let i = 0
      active = [i]
      vars.i = i
      frame(2, 'Begin at the head, index 0.')
      while (i !== -1) {
        frame(3, 'Index ' + i + ' is a valid node.')
        if (seen.has(i)) {
          frame(4, 'Index ' + i + ' appears twice. Stop at the cycle.', 'cycle')
          return frames
        }
        frame(4, 'This is the first visit to index ' + i + '.')
        seen.add(i)
        vars.seen = '{' + Array.from(seen).join(', ') + '}'
        frame(5, 'Mark this node as seen.')
        path.push(i)
        vars.path = '[' + path.join(', ') + ']'
        frame(6, 'Append the node index to the path.')
        i = a[i]
        vars.i = i
        settled = [...path]
        active = i === -1 ? [] : [i]
        frame(7, i === -1 ? 'The next pointer is −1.' : 'Follow the pointer to index ' + i + '.')
      }
      frame(3, 'The list has ended.')
      frame(9, 'Return just the indices reachable from the head.', path)
      break
    }
    case 'running-sum': {
      const out = []
      let sum = 0
      vars = { sum }
      frame(1, 'Initialise the accumulator at zero.')
      vars.out = '[]'
      frame(2, 'Create an empty array for the running totals.')
      for (let i = 0; i < n; i++) {
        active = [i]
        vars.i = i
        frame(3, 'Read the value at index ' + i + '.')
        const before = sum
        sum += a[i]
        vars.sum = sum
        frame(4, before + ' + (' + a[i] + ') = ' + sum + '.')
        out.push(sum)
        vars.out = '[' + out.join(', ') + ']'
        frame(5, 'Append ' + sum + ' to the output.')
        settled.push(i)
      }
      active = []
      delete vars.i
      frame(3, 'The loop has reached the end of the array.')
      frame(7, 'Return all running totals.', out)
      break
    }
    default: throw new Error('Choose a walkthrough.')
  }
  return frames
}
