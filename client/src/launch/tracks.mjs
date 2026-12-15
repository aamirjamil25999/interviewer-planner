export const profiles = {
  'non-it-interview': {
    title: 'Non-IT interview practice for freshers',
    intro:
      'Try real decisions from support, sales and operations. Explain a customer problem in plain English.',
    lesson:
      'Separate what you can confirm now from what needs another team. Give the customer a next step you can personally deliver.',
    challenge:
      'An order appears paid but has no shipping reference. A customer needs it tomorrow. What would you say?',
    sample:
      'I can see that payment went through. I will check the dispatch record and update you by 4 pm today. If delivery is delayed, I can explain the available alternatives.',
    quiz: [
      [
        'Of 150 orders, 12 need manual review. What percentage is that?',
        ['8%', '12%', '18%'],
        0,
        'Divide the 12 affected orders by all 150, then multiply by 100.',
      ],
      [
        'Which message is safe before dispatch is confirmed?',
        [
          'It will definitely arrive tomorrow.',
          'I’ll check dispatch and update you at four.',
          'It is the courier’s mistake.',
        ],
        1,
        'You control the update time. Avoid guessing the delivery date.',
      ],
    ],
    checklist: ['Acknowledge the issue', 'Commit to a time you control', 'Give a fallback'],
    next: '/customer-support-mock-call',
  },
  'english-interview-practice': {
    title: 'English interview practice in Hinglish',
    intro:
      'Hindi mein idea sochiye, phir short English sentences mein apna answer boliye. Practise with one familiar example.',
    lesson:
      'Pehle context, phir apna action, phir result. Use short verbs like checked, built or fixed. If you forget a word, restate the idea using simpler language.',
    challenge:
      '“Humne attendance ke duplicate records hataaye.” Give a 30-second answer that makes your own contribution clear.',
    sample:
      'Our attendance sheet counted a student twice if they rejoined. I grouped entries by student ID and date. I checked the result against the class register before sharing it.',
    quiz: [
      [
        'Pick the natural past-tense sentence.',
        ['I have checked it yesterday.', 'I checked it yesterday.', 'I check yesterday it.'],
        1,
        'Use simple past for a finished action at a specific past time.',
      ],
      [
        'You did not understand the question. What can you ask?',
        ['Repeat fast.', 'I know everything.', 'Could you give an example of the issue?'],
        2,
        'A precise clarification keeps the discussion moving.',
      ],
    ],
    checklist: ['Context in one sentence', 'One action starting with I', 'Explain how you checked'],
    next: '/speaking',
  },
  'mba-placement': {
    title: 'MBA placement practice with a pricing case',
    intro:
      'Compare the effect of a discount on units sold and contribution. Recommend a next step and explain one assumption.',
    lesson:
      'Start from the selling price and the variable cost per unit. Multiply the difference by the quantity sold. State which costs your estimate leaves out.',
    challenge:
      'A stall sold 100 notebooks at ₹50 each. At ₹45 it sold 120. Each notebook costs ₹30 to supply. Should the stall keep the discount?',
    sample:
      'Revenue grew from ₹5,000 to ₹5,400. Contribution fell from ₹2,000 to ₹1,800. At ₹15 per notebook we would need at least 134 sales to match the original contribution. I would pause the discount and compare similar days before attributing the change to price.',
    quiz: [
      [
        'How much did revenue grow?',
        ['4%', '8%', '20%'],
        1,
        'The ₹400 increase is 8% of the original ₹5,000.',
      ],
      [
        'What does the discounted stall earn after variable costs?',
        ['₹5,400', '₹2,000', '₹1,800'],
        2,
        'Each unit contributes ₹15. At 120 units that is ₹1,800 before fixed costs.',
      ],
    ],
    checklist: [
      'Compare both revenues',
      'Show both contribution totals',
      'Explain a factor besides price',
    ],
    next: '/mba-interview-questions',
  },
  'bca-placement': {
    title: 'BCA placement practice',
    intro:
      'Rehearse the SQL, web fundamentals and project questions that connect a college application to an entry-level job.',
    lesson:
      'Trace a form submission from the browser to storage. Explain why server checks still matter when the input already passed a client check.',
    challenge:
      'Your student portal sometimes registers the same enrolment twice. Explain a fix and a test.',
    sample:
      'I would identify a registration by student and course, enforce a unique pair in the database and return a helpful response to a duplicate request. I would submit twice together and count the saved rows.',
    quiz: [
      [
        'Which join keeps students with no enrolment?',
        [
          'Students LEFT JOIN enrolments',
          'Students INNER JOIN enrolments',
          'A filter on enrolments alone',
        ],
        0,
        'Start with the table whose missing matches must remain.',
      ],
      [
        'What prevents duplicate registration across two devices?',
        ['Button colour', 'Disable the local button', 'A unique constraint on the pair'],
        2,
        'Both devices write to the same database so it can enforce the rule.',
      ],
    ],
    checklist: [
      'Identify the unique pair',
      'Describe the duplicate response',
      'Test concurrent submissions',
    ],
    next: '/sql-visualizer',
  },
  'btech-placement': {
    title: 'BTech placement practice',
    intro:
      'Move from algorithm selection to implementation trade-offs and a short technical explanation.',
    lesson:
      'State constraints before selecting a data structure. Account for input order, memory and the number of times a query will run.',
    challenge:
      'A timetable stores 100,000 sorted departure times. Explain how to find the first departure at or after 9 am.',
    sample:
      'I would search for the lower bound. For a time before nine I discard through the midpoint. Otherwise I keep that candidate and search left. The insertion index can equal the array length when no departure remains.',
    quiz: [
      [
        'Worst-case comparisons for binary search grow as',
        ['O(n²)', 'O(log n)', 'O(n)'],
        1,
        'Each comparison discards roughly half the range.',
      ],
      [
        'What if three trains depart at exactly nine?',
        ['Return the first equal index', 'Skip all three', 'Pick a random index'],
        0,
        'Searching left on equality keeps the earliest qualifying index.',
      ],
    ],
    checklist: ['Name the input order', 'Explain the equal case', 'Handle no later departure'],
    next: '/learn/dsa/lower-bound',
  },
  'bcom-placement': {
    title: 'BCom placement practice',
    intro:
      'Reconcile invoices, check spreadsheet formulas and explain discrepancies in a business interview.',
    lesson:
      'Check the reporting period and the invoice identifier before comparing totals. Flag duplicates separately from timing differences.',
    challenge:
      'The ledger shows ₹48,000 for a day, while a bank report shows ₹46,000. Explain how you would investigate.',
    sample:
      'I would match transactions using the reference and amount, then check the settlement date on unmatched items. I would list the ₹2,000 difference separately and ask for evidence before adjusting any entry.',
    quiz: [
      [
        'Which formula counts how often invoice A2 occurs in column A?',
        ['SUM(A:A)', 'COUNTIF(A:A,A2)', 'AVERAGE(A:A)'],
        1,
        'COUNTIF counts matches. A count above one calls for a duplicate check.',
      ],
      [
        'A ₹10,000 invoice has a 5% discount. What remains before tax?',
        ['₹10,500', '₹500', '₹9,500'],
        2,
        'Subtract ₹500 from ₹10,000.',
      ],
    ],
    checklist: ['Quantify the difference', 'Match using a reference', 'Verify before adjustment'],
    next: '/excel-interview-practice',
  },
}
