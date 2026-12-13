export const pages = {
  'javascript-event-loop': {
    title: 'JavaScript event loop visualizer',
    intro:
      'Predict the order of console messages, then watch the call stack, microtasks and timers change one step at a time.',
    example:
      'A page logs “Start”, schedules a zero-delay timer, attaches a handler to a resolved promise and logs “End”. The output is Start → End → the promise handler → the timer.',
    lesson:
      'The initial script runs to completion. Before the browser starts another task it drains the microtask queue, including any new microtasks added during that checkpoint. A timeout of zero makes a callback eligible for a later task. It cannot interrupt a running script.',
    tip: 'Try a promise inside the first of two timers. It can finish before the second timer even though the second timer was scheduled first.',
  },
  'python-visualizer': {
    title: 'Python loop and variable visualizer',
    intro:
      'Edit a short Python program and step through each assignment, loop iteration and print. Follow how the values change in memory.',
    example:
      'For a daily practice log of 3, 0 and 5 questions, the running total is 3, 3, 8. A zero still consumes one iteration, even though the total stays the same.',
    lesson:
      'A loop variable takes each value in order. The accumulator must exist before you add to it, and it must survive between iterations. Python uses indentation to decide which lines repeat. Move a print out of the loop to see just the final result.',
    tip: 'Test with an empty list. The loop body never runs. A variable first assigned inside that body may therefore be undefined after the loop.',
  },
  'sql-visualizer': {
    title: 'SQL JOIN visualizer',
    intro:
      'Compare INNER JOIN and LEFT JOIN on a student attendance register. Change the source rows and follow each match into the result table.',
    example:
      'Asha attended two workshops, Rishi attended one and Tara attended none. An inner join returns three rows. A left join returns four because it preserves Tara with a NULL workshop.',
    lesson:
      'A join emits one result row per matching pair. If a student has several attendance rows the student appears several times. In a left join, a filter in ON can preserve students without a qualifying workshop, while the same comparison in WHERE can discard them.',
    tip: 'Compare COUNT(*) with COUNT(a.id). The first counts every joined row. The second counts rows with a non-NULL attendance ID. Use the student key to count distinct students.',
  },
  'git-simulator': {
    title: 'Git branch and merge simulator',
    intro:
      'Practise staging, committing, branching and merging in a disposable repository. Inspect the history without changing files on your computer.',
    example:
      'Create a branch called feature, change the page title and commit. Switch to main and merge feature. With no intervening main commit, Git can simply move the main pointer forward.',
    lesson:
      'The working tree holds your edits. The staging area is the snapshot the next commit will record. Each branch points to a commit. Two branches can point to the same commit, then move apart as you record work independently.',
    tip: 'Edit a line twice but stage only the first version. Commit and inspect the working tree. The second edit is still waiting to be staged.',
  },
  'regex-playground': {
    title: 'JavaScript regex playground',
    intro:
      'Test a regular expression against sample text. Inspect matches, indexes and capture groups without uploading your text.',
    example:
      'In “LAB-07 and LAB-19”, the pattern LAB-([0-9]{2}) matches both IDs with the global flag. The first captured values are 07 and 19.',
    lesson:
      'A character class describes a single position. A quantifier controls how often the preceding item repeats. Parentheses capture the matching text. The global flag requests all non-overlapping matches, while the case-insensitive flag allows uppercase and lowercase variants.',
    tip: 'Try LAB-123. An unanchored two-digit pattern matches a prefix. Add a word boundary at the end if an ID must finish after exactly two digits.',
  },
  'system-design-lab': {
    title: 'System design practice board',
    intro:
      'Design a request path for a campus results portal. Connect services, move them on the board and estimate database load under a rush of requests.',
    example:
      'For 100 requests per second with 80% reads, a cache that serves 75% of those reads leaves 20 reads and 20 writes per second for the database.',
    lesson:
      'Start with a correct path from the client to storage. A load balancer can distribute requests between application servers. A read cache reduces repeated lookups. It also introduces a decision about when to expire or invalidate stale data.',
    tip: 'Repeat your estimate with a cold cache. Explain how the system should respond if every read reaches storage just after results are released.',
  },
  'machine-coding': {
    title: 'Frontend machine coding practice',
    intro:
      'Build the logic behind a working interface under a timer. Write JavaScript, run isolated test cases and compare the result with a sample UI.',
    example:
      'A course picker should ignore blank searches and match titles regardless of case. The query “ sql ” should find “SQL joins”. A new query must also work when it matches nothing.',
    lesson:
      'Separate the input, the state transition and the rendered result. A pure function is easy to test against multiple scenarios. For each interaction, decide whether to preserve order, how to treat duplicates and what the empty state should show.',
    tip: 'In a machine coding interview, explain one decision before writing code. Once your first case works, try repeated clicks and a boundary case before polishing the UI.',
  },
  'dsa-patterns': {
    title: 'DSA pattern recognition practice',
    intro:
      'Read a problem, choose an algorithm and explain the clue behind your decision. Practise distinguishing similar patterns before writing code.',
    example:
      '“Best total in exactly three consecutive days” suggests a sliding window. “Total between any two given dates” on a fixed dataset suggests prefix sums. Both problems involve ranges, but only one asks repeated arbitrary range queries.',
    lesson:
      'Check the constraints before matching keywords. Sorted input, a fixed range, a requirement for the first occurrence, and equal edge weights can all change the most useful approach. Name the invariant that should hold after each step.',
    tip: 'After choosing a pattern, change one condition. Ask whether an unsorted array, negative values or a weighted edge breaks your reasoning.',
  },
}
