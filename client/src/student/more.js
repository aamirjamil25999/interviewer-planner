import { additionalProblems } from './additionalProblems.js'
import { tasks } from './problems.js'
export const problems = [
  ...tasks.map((task, i) => [['Hashing', 'Strings', 'Dynamic programming'][i], ...task]),
  [
    'Arrays',
    'Rotate right',
    'Move the last element to the front.',
    [
      [
        [1, 2, 3],
        [3, 1, 2],
      ],
      [[9], [9]],
      [[], []],
      [
        [2, 2, 1],
        [1, 2, 2],
      ],
    ],
    'Split the array just before its last item.',
    'return input.slice(-1).concat(input.slice(0,-1))',
    'O(n) time and space',
  ],
  [
    'Arrays',
    'Zero sum pair',
    'Return true if the values at two distinct indices add up to zero. Otherwise return false.',
    [
      [[2, 4, -2], true],
      [[0], false],
      [[0, 0], true],
      [[], false],
    ],
    'Look for the opposite value before saving the current one. A single 0 cannot pair with itself, but two zeros can form a pair.',
    'const s=new Set()\nfor(const v of input){if(s.has(-v))return true;s.add(v)}\nreturn false',
    'O(n) expected time and space',
  ],
  [
    'Strings',
    'Palindrome',
    'Is the lowercase English string the same backwards?',
    [
      ['level', true],
      ['tea', false],
      ['', true],
      ['abca', false],
    ],
    'Move inwards from both ends.',
    'for(let i=0,j=input.length-1;i<j;i++,j--)if(input[i]!==input[j])return false\nreturn true',
    'O(n) time, O(1) space',
  ],
  [
    'Searching',
    'First nonnegative',
    'In an array sorted from smallest to largest, return the first zero-based index whose value is at least 0. Return -1 if all values are negative or the array is empty.',
    [
      [[-3, 0, 0], 1],
      [[-3, -2], -1],
      [[], -1],
      [[1, 2], 0],
    ],
    'Keep the upper bound exclusive. If the middle value is zero, search to its left for an earlier zero while keeping this index as a possible answer.',
    'let left = 0, right = input.length\nwhile (left < right) {\n  const mid = Math.floor((left + right) / 2)\n  if (input[mid] < 0) left = mid + 1\n  else right = mid\n}\nreturn left === input.length ? -1 : left',
    'O(log n) time, O(1) space',
  ],
  [
    'Stack',
    'Balanced parentheses',
    'Return true if every closing parenthesis matches an earlier opening parenthesis and no opening parentheses remain unmatched. The input contains only ( and ). An empty string is balanced.',
    [
      ['(())', true],
      [')(', false],
      ['', true],
      ['(()', false],
    ],
    'A counter is enough for one bracket type.',
    'let n=0\nfor(const c of input){n+=c==="("?1:-1;if(n<0)return false}\nreturn n===0',
    'O(n) time, O(1) space',
  ],
  [
    'Stack',
    'Cancel twins',
    'Repeatedly remove adjacent equal letters. Return the remaining English letters.',
    [
      ['abbaca', 'ca'],
      ['abba', ''],
      ['a', 'a'],
      ['aaa', 'a'],
    ],
    'Keep unmatched characters on a stack.',
    'const s=[]\nfor(const c of input){if(s.at(-1)===c)s.pop();else s.push(c)}\nreturn s.join("")',
    'O(n) time and space',
  ],
  [
    'Dynamic programming',
    'Climb stairs',
    'Count ways to reach step n using steps of size 1 or 2. Count one way to stay at 0. Assume n ≤ 40.',
    [
      [2, 2],
      [4, 5],
      [0, 1],
      [8, 34],
    ],
    'Consider which step you came from.',
    'let a=1,b=1\nfor(let i=0;i<input;i++) [a,b]=[b,a+b]\nreturn a',
    'O(n) time, O(1) extra space',
  ],
  [
    'Hashing',
    'Common values',
    'Return distinct numbers found in both lists, in first-list order.',
    [
      [
        [
          [1, 1, 3],
          [3, 1],
        ],
        [1, 3],
      ],
      [[[], [1]], []],
      [[[1, 2], [3]], []],
      [
        [
          [0, 1],
          [0, 0],
        ],
        [0],
      ],
    ],
    'Use one Set per input.',
    'const s=new Set(input[1])\nreturn [...new Set(input[0])].filter(x=>s.has(x))',
    'O(n + m) expected time and space',
  ],
  [
    'Arrays',
    'Best single trade',
    'From daily prices, return the largest profit for buying once and selling later. Return 0 if no gain.',
    [
      [[8, 2, 4, 6], 4],
      [[5, 4], 0],
      [[], 0],
      [[3, 6, 1, 4], 3],
    ],
    'Track the cheapest earlier price.',
    'let low=Infinity,p=0\nfor(const x of input){low=Math.min(x,low);p=Math.max(p,x-low)}\nreturn p',
    'O(n) time, O(1) space',
  ],
  ...additionalProblems,
]

export const rounds = [
  ['Quantitative', 20],
  ['Logical', 20],
  ['Verbal', 15],
  ['Coding', 45],
  ['Technical', 20],
  ['HR', 10],
]
export const tests = [
  [
    ['What is 15% of 640?', ['96', '86', '106'], 0, '10% is 64 and 5% is 32.'],
    ['A 4 km walk takes 48 minutes. Speed in km/h?', ['4', '5', '6'], 1, 'Divide 4 by 0.8 hours.'],
    [
      'Split 420 in the ratio 2 to 5. Larger part?',
      ['210', '280', '300'],
      2,
      'Multiply 420 by 5/7.',
    ],
  ],
  [
    ['Double each step. 6, 12, 24, …', ['36', '48', '54'], 1, 'Twice 24 is 48.'],
    [
      'All lids are blue. No blue thing is red. Can a lid be red?',
      ['Yes', 'No', 'Unknown'],
      1,
      'The two sets cannot overlap.',
    ],
    [
      'Ria is before Jo. Kai follows Jo. Who is first?',
      ['Ria', 'Kai', 'Jo'],
      0,
      'Order them as Ria, Jo, Kai.',
    ],
  ],
  [
    [
      'Which reads correctly?',
      ['We discussed about it.', 'We discussed it.', 'We discuss it yesterday.'],
      1,
      'Discuss takes a direct object.',
    ],
    [
      'Opposite of scarce?',
      ['Rare', 'Limited', 'Abundant'],
      2,
      'Abundant means available in large amounts.',
    ],
    [
      'Complete “Each student ___ a copy.”',
      ['has', 'have', 'having'],
      0,
      'Each takes a singular verb.',
    ],
  ],
]
