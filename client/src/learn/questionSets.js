export const quiz = {
  'CS fundamentals': [
    [
      'Which structure gives you the oldest queued request first?',
      ['Stack', 'FIFO queue', 'Heap'],
      1,
      'A queue removes items in arrival order.',
    ],
    [
      'How many values can eight bits represent?',
      ['8', '64', '256'],
      2,
      'Eight binary choices give 2 to the power of 8.',
    ],
    [
      'Which database rule stops duplicate enrolment IDs?',
      ['Unique constraint', 'Default value', 'Foreign key'],
      0,
      'A unique constraint rejects repeated non-null values.',
    ],
    [
      'Which search needs sorted input?',
      ['Linear', 'Binary', 'Full scan'],
      1,
      'Binary search relies on ordering to discard half the range.',
    ],
    [
      'Which part of a process is normally shared by its threads?',
      ['Call stack', 'Program counter', 'Heap'],
      2,
      'Threads have separate stacks but can access the same heap.',
    ],
    [
      'Which operation is usually constant time for an array?',
      ['Read by index', 'Search unsorted data', 'Insert at front'],
      0,
      'An index maps directly to an element offset.',
    ],
    [
      'Which SQL clause filters aggregated groups?',
      ['WHERE', 'HAVING', 'ORDER BY'],
      1,
      'HAVING runs on groups after aggregation.',
    ],
  ],
  'English grammar': [
    ['The results ___ ready.', ['is', 'was', 'are'], 2, 'The subject is plural.'],
    [
      'Pick the correct phrase.',
      ['I agree', 'I am agree', 'I am agreed with you'],
      0,
      'Agree is a verb.',
    ],
    [
      'We have worked together ___ March.',
      ['for', 'since', 'during'],
      1,
      'Since introduces a starting point.',
    ],
    [
      'Neither of the proposals ___ complete.',
      ['is', 'be', 'have been'],
      0,
      'Neither takes a singular verb in this sentence.',
    ],
    [
      'Please ___ your findings.',
      ['summary', 'summarise', 'summarising'],
      1,
      'Use the base verb for a request.',
    ],
    [
      'I look forward to ___ you.',
      ['meet', 'met', 'meeting'],
      2,
      'Here to is a preposition, followed by a gerund.',
    ],
    [
      'They ___ the demo yesterday.',
      ['finished', 'finish', 'will finish'],
      0,
      'Yesterday indicates the simple past.',
    ],
  ],
  'Workplace vocabulary': [
    [
      'What is a constraint?',
      ['A limitation', 'A deadline extension', 'A reward'],
      0,
      'A limited budget can be a constraint.',
    ],
    [
      'To prioritise means to…',
      ['delay every task', 'decide what matters first', 'work alone'],
      1,
      'Rank tasks by impact and urgency.',
    ],
    [
      'What is a milestone?',
      ['An error', 'An opinion', 'A significant project checkpoint'],
      2,
      'A first working demo can be a milestone.',
    ],
    [
      'What does concise mean?',
      ['Brief and clear', 'Detailed and long', 'Uncertain'],
      0,
      'A concise reply removes unnecessary words.',
    ],
    [
      'What is a tradeoff?',
      ['A guarantee', 'A balance between competing benefits', 'An invoice'],
      1,
      'A simpler design may sacrifice flexibility.',
    ],
    [
      'What is a dependency?',
      ['A bonus', 'A meeting', 'Something a task relies on'],
      2,
      'A report can depend on the availability of data.',
    ],
    [
      'To clarify means to…',
      ['make clearer', 'delete', 'transfer'],
      0,
      'Ask a specific question to clarify a requirement.',
    ],
  ],
}
export const selectQuiz = (subject, seed) =>
  Array.from({ length: 5 }, (_, i) => quiz[subject][(seed + i) % quiz[subject].length])
