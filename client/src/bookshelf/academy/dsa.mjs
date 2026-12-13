import { cppShape } from '../../prep/languages.js'
import { cppSolution } from './cpp-references.mjs'
import { transfer } from './transfer.mjs'
// Each lab combines a worked example, boundary traces, a source-level repair
// and an independent implementation. Only the author's functions run here.
const units = [
  [
    'linear-search',
    'First match',
    'Return the first zero-based index of 7 or -1 if absent.',
    'Scan stops on the first match. Earlier positions have already been ruled out.',
    'Left se dekho, pehla 7 milte hi uski position do.',
    'Scan to the end and keep the last match',
    'first match',
    'O(n)',
    function solve(a) {
      for (let i = 0; i < a.length; i++) if (a[i] === 7) return i
      return -1
    },
    'i < a.length',
    'i < a.length - 1',
    'The last item must also be tested.',
    [[4, 7], [7, 7, 2], [], [9, 8, 7], [1, 4]],
  ],
  [
    'binary-search',
    'Binary search',
    'Find the index of 9 in a sorted array of distinct numbers. Return -1 if missing.',
    'A sorted range lets each comparison discard half of the remaining candidates. The endpoints here are inclusive.',
    'Sorted list ka middle check karo. Har baar aadhi range hat jaati hai.',
    'Discard the larger half whenever the middle is smaller than 9',
    'sorted half',
    'O(log n)',
    function solve(a) {
      let l = 0,
        r = a.length - 1
      while (l <= r) {
        const m = Math.floor((l + r) / 2)
        if (a[m] === 9) return m
        if (a[m] < 9) l = m + 1
        else r = m - 1
      }
      return -1
    },
    'l <= r',
    'l < r',
    'With inclusive bounds the final single item still needs checking.',
    [[1, 5, 9, 12], [9, 13], [], [9], [1, 3, 10]],
  ],
  [
    'lower-bound',
    'Lower bound',
    'For sorted numbers return the first index whose value is at least 5, or the array length.',
    'Keep a half-open interval. Equality moves the right boundary left, so earlier duplicates remain candidates.',
    '5 milne par bhi left side dekho, pehla 5 aur pehle ho sakta hai.',
    'Stop at any matching value',
    'first duplicate',
    'O(log n)',
    function solve(a) {
      let l = 0,
        r = a.length
      while (l < r) {
        const m = Math.floor((l + r) / 2)
        if (a[m] < 5) l = m + 1
        else r = m
      }
      return l
    },
    'a[m] < 5',
    'a[m] <= 5',
    'Moving past 5 changes a lower bound into an upper bound.',
    [[1, 5, 8], [5, 5, 5], [], [2, 3], [4, 7]],
  ],
  [
    'two-pointers',
    'Two pointers',
    'Return true if two distinct positions in the sorted array sum to 10.',
    'Move the left pointer right to increase a small sum. Decrease a large sum from the right.',
    'Sum kam ho to left aage, zyada ho to right peeche. Ek number ko do baar mat lo.',
    'Always move both ends at once',
    'sorted sum',
    'O(n)',
    function solve(a) {
      let l = 0,
        r = a.length - 1
      while (l < r) {
        const s = a[l] + a[r]
        if (s === 10) return true
        if (s < 10) l++
        else r--
      }
      return false
    },
    'l < r',
    'l <= r',
    'Two different positions are required. A lone 5 cannot be paired with itself.',
    [[1, 3, 7, 11], [5, 5], [5], [-1, 4, 11], []],
  ],
  [
    'running-sum',
    'Prefix sums',
    'Return the running totals as an array.',
    'Each prefix extends the previous total by one item. Negative values can make later totals smaller.',
    'Ab tak ka total sambhalo aur current value jodo.',
    'Reset the total after every item',
    'previous total',
    'O(n)',
    function solve(a) {
      let sum = 0
      const out = []
      for (const v of a) {
        sum += v
        out.push(sum)
      }
      return out
    },
    'sum += v',
    'sum = v',
    'Assignment drops the earlier prefix.',
    [[3, 8, 1], [4, -7, 2], [], [0, 0], [5]],
  ],
  [
    'sliding-window',
    'Sliding window',
    'Return the largest sum of three consecutive elements, or null for fewer than three.',
    'A fixed window drops the outgoing number and adds the incoming number. Start the best value from an actual window.',
    'Naya element jodo, teen positions pehle wala hatao. Negative sums bhi valid hain.',
    'Initialise the highest valid sum to zero',
    'window outgoing',
    'O(n)',
    function solve(a) {
      if (a.length < 3) return null
      let s = a[0] + a[1] + a[2],
        best = s
      for (let i = 3; i < a.length; i++) {
        s += a[i] - a[i - 3]
        best = Math.max(best, s)
      }
      return best
    },
    'best = s',
    'best = 0',
    'Zero would beat every all-negative window without being a valid result.',
    [
      [1, 2, 3, 6],
      [-9, -1, -3, -2],
      [1, 2],
      [1, 2, 3],
      [10, -5, 0, 2],
    ],
  ],
  [
    'frequency-map',
    'Frequency maps',
    'Return the first number that appears exactly once or null.',
    'Count with a map, then scan the input in order to preserve the first eligible position.',
    'Pehle har value ko count karo. Phir original order mein count 1 wali value lo.',
    'Return the first item as soon as its running count is one',
    'count order',
    'O(n)',
    function solve(a) {
      const f = new Map()
      for (const x of a) f.set(x, (f.get(x) || 0) + 1)
      for (const x of a) if (f.get(x) === 1) return x
      return null
    },
    '=== 1',
    '> 1',
    'Repeated numbers are ineligible even if they appear first.',
    [[2, 2, 7], [3, 1, 3, 4], [], [6, 6], [0]],
  ],
  [
    'stack',
    'Bracket stack',
    'Check whether a string of parentheses is balanced. Return a boolean.',
    'A closing bracket must consume a previous opening bracket. The stack must be empty at the end.',
    'Close bracket ko ek purana open bracket milna chahiye. End par stack khali ho.',
    'Compare only the final counts of both bracket types',
    'stack empty',
    'O(n)',
    function solve(s) {
      const stack = []
      for (const c of s) {
        if (c === '(') stack.push(c)
        else if (stack.length) stack.pop()
        else return false
      }
      return stack.length === 0
    },
    'return stack.length === 0',
    'return true',
    'A leftover opening bracket needs a closing partner.',
    ['(())', '()()', '', ')(', '(()'],
  ],
  [
    'queue',
    'Service queue',
    'Read arrival IDs. A zero serves the oldest waiting positive ID if one exists. Return served IDs in order.',
    'A queue serves in arrival order. A head index advances without shifting the entire array.',
    'Jo pehle aaya usko pehle service milti hai. Head ko aage badhao.',
    'Serve the most recent arrival first',
    'queue head',
    'O(n)',
    function solve(a) {
      let head = 0
      const q = [],
        out = []
      for (const x of a) {
        if (x > 0) q.push(x)
        else if (head < q.length) out.push(q[head++])
      }
      return out
    },
    'q[head++]',
    'q[head]',
    'Without advancing the head, the same person can be served twice.',
    [
      [1, 2, 0],
      [4, 7, 0, 0],
      [0, 0],
      [12, 0, 0],
      [3, 8, 0, 6, 0],
    ],
  ],
  [
    'linked-list',
    'Linked lists',
    'Each array slot contains the next node index or -1. Starting at node 0, return visited indices for a non-empty acyclic chain.',
    'Reachability follows next pointers. The physical order of nodes in memory need not match the chain.',
    'Index ko ek se mat badhao. Har node se next address lo, -1 par ruko.',
    'Visit every array position consecutively',
    'next pointer',
    'O(n)',
    function solve(next) {
      const path = []
      let i = 0
      while (i !== -1) {
        path.push(i)
        i = next[i]
      }
      return path
    },
    'path.push(i)',
    'path.push(next[i])',
    'Record the visited node itself, excluding the end sentinel.',
    [[2, -1, 1], [3, -1, -1, 2], [-1], [1, -1], [2, 2, -1]],
  ],
  [
    'bubble-sort',
    'Bubble sort',
    'Sort numbers in ascending order by swapping neighbours. Return the sorted list.',
    'Each pass moves its maximum to the right. A completed suffix never needs another comparison.',
    'Padosi numbers compare karo. Har pass mein sabse bada bacha number right par jaata hai.',
    'Compare the first and last item once per pass',
    'pass maximum',
    'O(n²)',
    function solve(a) {
      for (let r = a.length - 1; r > 0; r--) {
        for (let j = 0; j < r; j++) {
          if (a[j] > a[j + 1]) [a[j], a[j + 1]] = [a[j + 1], a[j]]
        }
      }
      return a
    },
    'a[j] > a[j + 1]',
    'a[j] < a[j + 1]',
    'Reversing the comparison sorts in descending order.',
    [[5, 2, 1], [4, 1, 4], [], [-1, -7, 0], [2]],
  ],
  [
    'insertion-sort',
    'Insertion sort',
    'Insert each value into its sorted prefix. Return the final ascending array.',
    'Save the key before shifting larger items. Its insertion position is the first gap after a smaller or equal number.',
    'Key ko alag rakho. Bade numbers ko right shift karke key ko gap mein rakho.',
    'Overwrite the key before remembering its value',
    'key shift',
    'O(n²)',
    function solve(a) {
      for (let i = 1; i < a.length; i++) {
        const k = a[i]
        let j = i
        while (j > 0 && a[j - 1] > k) {
          a[j] = a[j - 1]
          j--
        }
        a[j] = k
      }
      return a
    },
    'j > 0',
    'j > 1',
    'An item may need to travel all the way to position zero.',
    [[9, 5, 8], [4, 4, 1], [], [1, 2, 3], [-2, -3]],
  ],
  [
    'merge',
    'Merge sorted lists',
    'Given two sorted arrays inside an array, return a sorted merged list retaining duplicates.',
    'Consume the smaller front value. Once a list ends, the remaining tail of the other is already sorted.',
    'Dono lists ke front dekho. Chhota lo aur bacha hua tail bhi jodo.',
    'Stop when either list ends and discard the other tail',
    'smaller tail',
    'O(n)',
    function solve([a, b]) {
      let i = 0,
        j = 0
      const out = []
      while (i < a.length && j < b.length) out.push(a[i] <= b[j] ? a[i++] : b[j++])
      return out.concat(a.slice(i), b.slice(j))
    },
    'a.slice(i)',
    'a.slice(i + 1)',
    'Skipping the first unused value loses the start of the remaining tail.',
    [
      [
        [1, 8],
        [2, 3],
      ],
      [[2, 2], [2]],
      [[3], []],
      [[], [-1, 0]],
      [[1], [2]],
    ],
  ],
  [
    'matrix',
    'Matrix diagonals',
    'Return the main diagonal sum of a square numeric matrix.',
    'The main diagonal uses matching row and column indices. Access one cell from each row.',
    'Row aur column ka index barabar rakho. Har row se ek value lo.',
    'Always take column zero',
    'diagonal index',
    'O(n)',
    function solve(a) {
      let sum = 0
      for (let i = 0; i < a.length; i++) sum += a[i][i]
      return sum
    },
    'a[i][i]',
    'a[i][0]',
    'Column zero only overlaps the diagonal in row zero.',
    [
      [
        [1, 2],
        [4, 5],
      ],
      [
        [0, 4],
        [5, -2],
      ],
      [],
      [[7]],
      [
        [1, 0, 1],
        [4, 8, 9],
        [3, 5, 6],
      ],
    ],
  ],
  [
    'recursion',
    'Recursive sums',
    'Sum the integers from 1 to n for a small non-negative integer n using recursion.',
    'The recursive call reduces n by one. At zero the empty sum returns zero and the stack unwinds.',
    'Har call n ko ek se ghatata hai. Zero par ruko aur answers jodo.',
    'Recurse again on the same input',
    'base zero',
    'O(n)',
    function solve(n) {
      if (n === 0) return 0
      return n + solve(n - 1)
    },
    'return 0',
    'return 1',
    'An empty sum contributes zero, otherwise every result is one too high.',
    [4, 2, 0, 1, 6],
  ],
  [
    'dynamic-programming',
    'Staircase paths',
    'Count ordered ways to climb n steps using single or double steps. Count one empty route to zero. Use n up to 40.',
    'Every path ends in a one-step or two-step move. Add the counts of those two disjoint groups and retain only the previous two totals.',
    'Last jump ek ya do steps ka hoga. Pichhle do totals jod kar naya total nikalo.',
    'Multiply the counts for the two possible last steps',
    'last two',
    'O(n)',
    function solve(n) {
      let p = 1,
        q = 1
      for (let i = 2; i <= n; i++) [p, q] = [q, p + q]
      return q
    },
    'p + q',
    'p * q',
    'Each route ends with just one of the two moves, so the groups add.',
    [4, 3, 0, 1, 7],
  ],
  [
    'greedy',
    'Interval scheduling',
    'Choose the maximum count of non-overlapping [start,end] events with start < end. Touching endpoints are allowed.',
    'Sorting by earliest finish leaves the most room for later events. Select when the start reaches the previous finish.',
    'Sabse jaldi khatam hone wala valid event lo. End par hi agla event shuru ho sakta hai.',
    'Always choose the earliest starting event even if it runs all day',
    'finish start',
    'O(n log n)',
    function solve(a) {
      let end = -Infinity,
        count = 0
      for (const [l, r] of a.sort((x, y) => x[1] - y[1]))
        if (l >= end) {
          count++
          end = r
        }
      return count
    },
    'l >= end',
    'l > end',
    'Strict comparison rejects two legal events sharing an endpoint.',
    [
      [
        [0, 5],
        [0, 2],
        [2, 3],
      ],
      [
        [3, 4],
        [1, 3],
      ],
      [],
      [
        [-3, -1],
        [-1, 0],
      ],
      [
        [2, 4],
        [2, 4],
      ],
    ],
  ],
  [
    'binary-tree',
    'Tree traversal',
    'Return preorder values of a complete binary tree stored in level order. Children of i are 2i+1 and 2i+2.',
    'Preorder records the parent, then explores the left subtree before the right subtree.',
    'Pehle parent, phir poora left subtree aur uske baad right subtree.',
    'Read the array directly as preorder for every tree',
    'left right',
    'O(n)',
    function solve(a) {
      const out = []
      function visit(i) {
        if (i >= a.length) return
        out.push(a[i])
        visit(2 * i + 1)
        visit(2 * i + 2)
      }
      visit(0)
      return out
    },
    'visit(2 * i + 2)',
    'visit(2 * i + 1)',
    'Calling the left child twice loses the right subtree.',
    [[1, 2, 3, 4], [8, 5, 6, 7, 9], [], [5], [2, 2, 3]],
  ],
  [
    'breadth-first-search',
    'Breadth-first search',
    'Given nonempty adjacency lists indexed from 0, return shortest edge distances from 0. Use -1 for unreachable nodes.',
    'In an unweighted graph the queue processes one distance layer at a time. Mark neighbours on discovery so cycles cannot enqueue them twice.',
    'Queue se layer by layer chalo. Nayi node ko queue mein daalte hi distance mark karo.',
    'Use the order of node IDs as distances',
    'queue distance',
    'O(V + E)',
    function solve(a) {
      const d = a.map(() => -1),
        q = [0]
      d[0] = 0
      for (let i = 0; i < q.length; i++) {
        const u = q[i]
        for (const v of a[u])
          if (d[v] === -1) {
            d[v] = d[u] + 1
            q.push(v)
          }
      }
      return d
    },
    'd[u] + 1',
    'd[u]',
    'An edge to a new neighbour adds one step.',
    [[[1], [2], []], [[1, 2], [2], [0]], [[]], [[], [0]], [[0, 1], [0], []]],
  ],
  [
    'bitwise',
    'Bit flags',
    'Return the number of set bits in a non-negative integer below 2³¹.',
    'Subtracting one flips the lowest set bit and its trailing zeros. Bitwise AND with the original clears that single bit.',
    'n aur n-1 ka AND karne se lowest set bit hat jaati hai. Zero tak count karo.',
    'Count the number of decimal digits',
    'bit clear',
    'O(log n)',
    function solve(n) {
      let k = 0
      while (n) {
        n = n & (n - 1)
        k++
      }
      return k
    },
    'n = n & (n - 1)',
    'n = n - 1',
    'Simple subtraction counts all integers down to zero instead of the set bits.',
    [13, 8, 0, 15, 10],
  ],
]

const pretty = JSON.stringify
function choices(kind, prompt, answer, others, explain, snippet) {
  return { kind, prompt, answer, options: [...new Set([answer, ...others])], explain, snippet }
}
const costs = ['O(1)', 'O(log n)', 'O(n)', 'O(n log n)', 'O(n²)', 'O(V + E)']
export const dsa = units.map(
  ([slug, title, task, concept, hi, wrong, terms, cost, fn, good, bad, pitfall, inputs], index) => {
    const keywords = terms.split(' ')
    const lines = fn.toString().split('\n')
    const indent = lines.at(-1).search(/\S/)
    const example = [lines[0], ...lines.slice(1).map((s) => s.slice(indent))].join('\n')
    const cases = inputs.map((input) => ({ input, expected: fn(JSON.parse(pretty(input))) }))
    const output = pretty(cases[0].expected)
    const interview = 'How would you solve this and justify your approach? ' + task
    const scope =
      slug === 'matrix'
        ? 'n is the side length.'
        : slug === 'merge'
          ? 'n is the combined length.'
          : slug === 'frequency-map'
            ? 'Assume constant map operations.'
            : slug === 'greedy'
              ? 'Assume comparison sorting in O(n log n).'
              : slug === 'bitwise'
                ? 'Count steps in the bit length model as the positive value n grows.'
                : slug === 'breadth-first-search'
                  ? 'V counts vertices and E counts edges.'
                  : 'n is the input length or integer argument.'
    const model =
      concept +
      ' For ' +
      pretty(inputs[0]) +
      ', the answer is ' +
      output +
      '. ' +
      pitfall +
      ' Worst-case time is ' +
      cost +
      '. ' +
      scope
    const snippet = example.replace(good, bad)
    if (snippet === example) throw new Error('Missing bug in ' + slug)
    const questions = [
      choices('quiz', task + ' Which approach respects the problem constraints?', concept, [wrong], concept),
      ...cases.slice(1, 3).map(({ input, expected }, i) => ({
        kind: 'predict',
        prompt:
          (i ? 'Test the boundary. ' : 'Trace the algorithm. ') +
          'What does solve(' +
          pretty(input) +
          ') return? Enter JSON.',
        answer: pretty(expected),
        snippet: example,
        explain: concept,
      })),
      choices(
        'bug',
        task + ' Repair the incorrect expression in this implementation.',
        good,
        [bad, 'throw new Error()'],
        pitfall,
        snippet,
      ),
      choices(
        'quiz',
        'Which running time describes this implementation most tightly? ' + scope,
        cost,
        costs.filter((c) => c !== cost && (c !== 'O(V + E)' || slug === 'breadth-first-search')).slice(0, 3),
        model,
        example,
      ),
      {
        kind: 'predict',
        prompt: 'A teammate runs solve(' + pretty(inputs[3]) + '). What should the test assert? Enter JSON.',
        snippet: example,
        answer: pretty(cases[3].expected),
        explain: concept,
      },
      choices(
        'bug',
        task + ' What should the reviewer point out?',
        pitfall,
        [
          'The implementation is correct for every valid input.',
          'The name of the function prevents JavaScript from parsing it.',
        ],
        pitfall,
        snippet,
      ),
      {
        kind: 'predict',
        prompt: 'Write the exact JSON result for this additional test. ' + task,
        answer: pretty(cases[4].expected),
        snippet: 'solve(' + pretty(inputs[4]) + ')',
        explain: concept,
      },
      choices(
        'quiz',
        'Where would you apply ' + title.toLowerCase() + ' most directly?',
        transfer[slug],
        [3, 7, 15].map((n) => transfer[units[(index + n) % units.length][0]]),
        concept,
      ),
      {
        kind: 'code',
        prompt: task,
        starter: 'function solve(input) {\n  // Add your algorithm here\n}',
        solution: example,
        cppSolution: cppSolution(slug, cppShape([inputs[0], cases[0].expected]).args),
        cases,
        explain: concept,
      },
    ]
    for (const [i, q] of questions.entries()) {
      if (!q.options) continue
      const offset = (index * 7 + i + 1) % q.options.length
      q.options = [...q.options.slice(offset), ...q.options.slice(0, offset)]
    }
    return {
      track: 'dsa',
      slug,
      title,
      concept: task + ' ' + concept,
      hi,
      example: example + '\nsolve(' + pretty(inputs[0]) + ')',
      output,
      pitfall,
      interview,
      model,
      keywords,
      questions,
    }
  },
)
