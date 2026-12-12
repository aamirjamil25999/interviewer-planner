export const tasks = [
  [
    'Remove duplicates',
    'Return unique numbers in their original order.',
    [
      [
        [1, 1, 2],
        [1, 2],
      ],
      [
        [3, 2, 3],
        [3, 2],
      ],
      [[], []],
      [
        [-1, 0, -1],
        [-1, 0],
      ],
      [[0, 0], [0]],
    ],
    'A Set preserves insertion order. Try a loop with a separate output array too.',
    'return [...new Set(input)]',
    'O(n) expected time and O(n) space',
  ],
  [
    'First unique character',
    'Return the first non-repeating character in a lowercase English string, or an empty string.',
    [
      ['hello', 'h'],
      ['aabbc', 'c'],
      ['', ''],
      ['abab', ''],
      ['abac', 'b'],
    ],
    'Count the characters, then walk the string again.',
    'const freq = {}\nfor (const c of input) freq[c] = (freq[c] || 0) + 1\nreturn [...input].find(c => freq[c] === 1) || ""',
    'O(n) time and O(n) space including the spread',
  ],
  [
    'Best running total',
    'Return the largest sum of a contiguous subarray. Return zero for an empty array only.',
    [
      [[1, -5, 3, 2], 5],
      [[3, 4], 7],
      [[], 0],
      [[-7, -1], -1],
      [[0, -3, 5], 5],
    ],
    'Track the best total ending at each position and the largest so far.',
    'if (!input.length) return 0\nlet sum = 0, best = -Infinity\nfor (const x of input) { sum = Math.max(x, sum + x); best = Math.max(best, sum) }\nreturn best',
    'O(n) time and O(1) extra space',
  ],
]
