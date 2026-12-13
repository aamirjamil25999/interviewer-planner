export const machines = [
  {
    name: 'Course picker',
    spec: 'Implement solve([query, titles]). Return the original titles that contain the search text, ignoring case and surrounding whitespace in the query. Preserve order and duplicates. A blank search returns the whole list.',
    hint: 'Trim and lowercase the query once, before filtering. An empty string occurs in every string.',
    seed: 'function solve([query, titles]) {\n  // Return an array of matching titles\n  return []\n}',
    answer:
      'function solve([query, titles]) {\n  const term = query.trim().toLowerCase()\n  return titles.filter(t => t.toLowerCase().includes(term))\n}',
    tests: [
      [
        [' sql ', ['SQL joins', 'Python', 'Advanced SQL']],
        ['SQL joins', 'Advanced SQL'],
      ],
      [
        ['  ', ['React', 'Java']],
        ['React', 'Java'],
      ],
      [['RUST', ['Java', 'React']], []],
      [
        ['a', ['A', 'A', 'React', 'C']],
        ['A', 'A', 'React'],
      ],
      [['SQL', []], []],
    ],
  },
  {
    name: 'Save for later',
    spec: 'Implement solve(clicks). Each positive integer is a lesson ID. Clicking a saved lesson removes it. Clicking any other lesson adds it to the end. Return the saved IDs from oldest to newest.',
    hint: 'Start with an empty Set. Removing and adding an ID again places it at the end.',
    seed: 'function solve(clicks) {\n  // Toggle the saved state for each ID\n  return []\n}',
    answer:
      'function solve(clicks) {\n  const saved = new Set()\n  for (const id of clicks) {\n    if (saved.has(id)) saved.delete(id)\n    else saved.add(id)\n  }\n  return [...saved]\n}',
    tests: [
      [
        [7, 3, 7, 2],
        [3, 2],
      ],
      [[4, 4], []],
      [
        [3, 1, 3, 3],
        [1, 3],
      ],
      [[9], [9]],
      [[], []],
    ],
  },
  {
    name: 'Recently viewed',
    spec: 'Implement solve(history). Given course visits from oldest to newest, return at most three distinct course titles with the most recently visited first. Treat each title as case-sensitive.',
    hint: 'Walk backward through the visits and stop when you have collected three distinct titles.',
    seed: 'function solve(history) {\n  // Return the last three distinct titles, newest first\n  return []\n}',
    answer:
      'function solve(history) {\n  const recents = []\n  for (let i = history.length - 1; i >= 0 && recents.length < 3; i--) {\n    if (!recents.includes(history[i])) recents.push(history[i])\n  }\n  return recents\n}',
    tests: [
      [
        ['React', 'Git', 'React', 'SQL'],
        ['SQL', 'React', 'Git'],
      ],
      [
        ['A', 'B', 'C', 'D'],
        ['D', 'C', 'B'],
      ],
      [['Git', 'Git', 'Git'], ['Git']],
      [
        ['css', 'CSS'],
        ['CSS', 'css'],
      ],
      [[], []],
    ],
  },
]

export const patterns = [
  [
    'Pick three consecutive days with the largest number of practice minutes. Some days have no activity.',
    'Sliding window',
    'A fixed-length interval moves one place each time. Add the entering day and subtract the leaving day to update a total in constant time.',
    ['Two pointers from opposite ends', 'Binary search', 'Depth-first traversal'],
    'sliding-window',
  ],
  [
    'A sorted list of test scores may contain ties. Count how many meet the cutoff without scanning the whole list.',
    'Lower bound',
    'The first score at or above the cutoff splits the list. Subtract its index from the length, allowing the split to be at the end.',
    ['Binary search that stops at any exact match', 'Sliding window', 'Stack'],
    'lower-bound',
  ],
  [
    'Find the first roll number that appears exactly once in an unsorted attendance log. Keep the arrival order.',
    'Frequency map',
    'Count occurrences in a map and walk the original sequence again. The first item with a count of one is the answer.',
    ['Set of distinct IDs only', 'Sort and return the smallest ID', 'Queue without counts'],
    'frequency-map',
  ],
  [
    'Two affordable electives must exactly use the remaining credits. Course costs are sorted. Use constant extra space and linear time.',
    'Opposing pointers',
    'The smallest and largest remaining costs bound the sum. Advance the left pointer if the sum is too small. Otherwise move the right pointer inward.',
    ['Sliding window of length two', 'Hash table of complements', 'Try every pair'],
    'two-pointers',
  ],
  [
    'A campus shuttle network is unweighted. Find the fewest hops from one hostel to every other stop.',
    'Breadth-first search',
    'A FIFO queue visits stops by distance. First discovery therefore gives the shortest hop count.',
    ['Depth-first traversal without relaxation', 'Binary search', 'Sort names alphabetically'],
    'breadth-first-search',
  ],
  [
    'A code editor needs to match each closing bracket with the most recent opening bracket that has not been matched.',
    'Stack',
    'The last opening symbol is the first one to close. A stack checks nesting order as well as bracket counts.',
    ['FIFO queue', 'Frequency map only', 'Two pointers over sorted text'],
    'stack',
  ],
  [
    'A help desk processes each new request in order of arrival. The next request must come from the front.',
    'Queue',
    'First in, first out preserves arrival order. Track the head to avoid shifting every remaining element.',
    ['Stack', 'Priority by number of characters', 'Binary search'],
    'queue',
  ],
  [
    'Choose the maximum number of non-overlapping workshops. Each workshop is worth one credit. A class may start exactly when the previous one ends.',
    'Greedy by earliest finish',
    'The class that ends first leaves the most room for the remaining schedule. Replacing the first selected class with it cannot reduce the count.',
    [
      'Choose the shortest duration first',
      'Choose the earliest start first',
      'Choose the latest finish first',
    ],
    'greedy',
  ],
  [
    'Merge two sorted class lists into a sorted result. Keep duplicates and spend linear time.',
    'Merge with two cursors',
    'The next result is always the smaller remaining front item. Once a list is consumed append the other tail.',
    ['Nested loops', 'Sort the combined list with bubble sort', 'Binary search each item independently'],
    'merge',
  ],
  [
    'A student climbs one or two stairs at a time. Count all ordered ways to reach step n without recalculating the same smaller counts.',
    'Dynamic programming',
    'The final move is either from n−1 or n−2. Cache those two counts and add them. There is exactly one empty route to step zero.',
    ['Always take two stairs', 'Linear search', 'Fixed-size window over step labels'],
    'dynamic-programming',
  ],
  [
    'A fixed log contains hours studied per day. Answer thousands of arbitrary inclusive date-range sums in O(1) after O(n) setup.',
    'Prefix sums',
    'Store a cumulative count with a leading zero. For indexes L to R, subtract prefix[L] from prefix[R+1].',
    ['Restart a sliding window for every query', 'Sort the hours', 'Recursive traversal per query'],
    'running-sum',
  ],
  [
    'A sorted array of distinct registration IDs is held in memory. Determine whether one ID exists with a logarithmic number of comparisons.',
    'Binary search',
    'Comparing the midpoint to the target eliminates one half. Maintain bounds for the remaining possible positions.',
    ['Full linear scan', 'Bubble sort', 'Sliding window'],
    'binary-search',
  ],
]
export function shuffle(items) {
  const copy = [...items]
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1))
    ;[copy[i], copy[j]] = [copy[j], copy[i]]
  }
  return copy
}
export function deck(pool = patterns) {
  return shuffle(pool).map(([prompt, answer, why, others, slug]) => ({
    prompt,
    answer,
    why,
    options: shuffle([...others, answer]),
    slug,
  }))
}
