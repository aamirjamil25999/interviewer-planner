import { employers } from './meta.mjs'

// Seven original mini-projects per path. Each exercise has a check the student can demonstrate.
const tracks = {
  tcs: {
    role: 'Graduate developer',
    focus: 'Rehearse campus maths, SQL and project explanations using a bus reservation exercise.',
    days: [
      [
        'Seat counts',
        'A bus has 60 seats and 45 are booked. Calculate the free percentage. Then cancel three bookings and recalculate.',
        '15 seats are free at first, or 25%. The cancellation makes 18 seats available, or 30%.',
        '/aptitude',
      ],
      [
        'Duplicate bookings',
        'Sketch tables for trips and bookings. Prevent two active bookings for seat 8 on the same trip.',
        'Use a unique trip and seat pair for active bookings. Allow seat 8 on another trip. Decide how cancellations release seats.',
        '/practice/sql-keys',
      ],
      [
        'Routes with zero riders',
        'Show each trip and the number of bookings. Keep a route with no bookings in the report.',
        'Use a left join from trips and count a non-null booking ID. An unmatched row contributes zero.',
        '/sql-visualizer',
      ],
      [
        'Waiting list',
        'Pick a data structure for boarding students in request order. Walk through A joining, B joining and one seat opening.',
        'A enters first and receives the seat. B stays at the front of the queue. Test an empty queue too.',
        '/practice/dsa-structures',
      ],
      [
        'Explain a fix',
        'Describe a real project problem using one input, one change you made and one check. Practise the explanation in one minute.',
        'A listener should be able to reproduce your check. Replace any bus example with your own work.',
        '/project-viva-practice',
      ],
      [
        'Timed practice',
        'Take the TCS mini-mock. Write down the section where you spent the most time and repeat a missed problem.',
        'Explain whether you misread a condition, chose a slow method or made a calculation error.',
        '/tcs-nqt-mock-test',
      ],
      [
        'Final rehearsal',
        'Take the placement mock. Then answer what happens when two passengers ask for the last seat together.',
        'Show how the database lets one booking succeed and how the second passenger receives a clear response.',
        '/placement-test?company=tcs',
      ],
    ],
  },
  infosys: {
    role: 'Application developer',
    focus: 'Design a small lending service and practise Java, object modelling and database decisions.',
    days: [
      [
        'Two copies of one title',
        'A library owns two copies of the same book. Give each copy an identity and show one on loan.',
        'Give each copy a unique barcode. A shared title or ISBN cannot identify which physical copy is on loan.',
        '/practice/oop-encap',
      ],
      [
        'Look up a loan',
        'Choose a Java collection that retrieves the current borrower by barcode. Describe a lookup for an unknown copy.',
        'A map can associate a barcode with one active loan. Handle an absent key explicitly before reading the member.',
        '/practice/java-map',
      ],
      [
        'Preserve history',
        'Design a query to list current and previous loans for one member. Include a returned copy that was borrowed twice.',
        'Keep one row per loan, join by copy ID and display both loan dates. A return date closes a loan without erasing history.',
        '/practice/sql-join',
      ],
      [
        'Handle invalid input',
        'List failure cases for extending a loan by a number of days. Decide how the UI and service respond.',
        'Reject zero, negative and non-numeric values. Reject a returned loan even if the number of days is valid.',
        '/practice/java-exceptions',
      ],
      [
        'Test a renewal limit',
        'Only two renewals are allowed. Write the starting conditions and expected result for the second and third attempts.',
        'Starting at one renewal, the second succeeds. Starting at two, the third fails and leaves the due date unchanged.',
        '/practice/qa-testcase',
      ],
      [
        'Defend a design choice',
        'Explain to a librarian why deleting a returned loan makes it harder to resolve a late-fee dispute.',
        'Use one dated example to show what a retained return date proves. Explain which personal details are unnecessary.',
        '/company/infosys',
      ],
      [
        'Mock and recap',
        'Take a mock. Rehearse an introduction that names a project decision, one alternative and your own test.',
        'Record one weak explanation and try it again without technical jargon. Keep any personal claims accurate.',
        '/placement-test?company=infosys',
      ],
    ],
  },
  amazon: {
    role: 'Software development engineer',
    focus: 'Work through a product lookup service, from algorithm choices to reliability and ownership.',
    days: [
      [
        'Repeated product IDs',
        'For product IDs 7, 3, 7, 3, 9, find the first repeated arrival. State a memory trade-off.',
        'A seen set first detects 7 at position three. Expected linear time uses memory proportional to distinct IDs seen.',
        '/practice/dsa-hash',
      ],
      [
        'Find a price boundary',
        'For sorted prices 99, 120, 120, 149, find the first index at or above 120. Use zero-based indexes.',
        'The answer is 1. Keep searching left on equality. A target above 149 has no qualifying price.',
        '/practice/dsa-binary',
      ],
      [
        'Measure growth',
        'Compare scanning all pairs with a single pass for a duplicate lookup. Estimate how doubling input affects each.',
        'Pair comparisons grow roughly fourfold. One pass takes roughly twice as many iterations, assuming constant work per item.',
        '/practice/dsa-complexity',
      ],
      [
        'A stale price',
        'A cache says ₹450 while the store price is ₹400. Draw the read path and choose where to verify the price.',
        'Separate a fast product preview from the authoritative checkout check. Handle a changed price before confirmation.',
        '/practice/sd-cache',
      ],
      [
        'Handle a traffic spike',
        'Draw a request path for ten times the usual reads. Predict which component becomes busy when the cache is empty.',
        'A burst of misses can overload storage. Compare combining identical requests with adding more API workers alone.',
        '/system-design-lab',
      ],
      [
        'Own an incident',
        'Rehearse one real incident from a project. Describe the first symptom, what you did and how you knew service recovered.',
        'Separate individual decisions from team work. Use a test or measured result you can defend.',
        '/practice/explain-your-project',
      ],
      [
        'Run the interview',
        'Take a mock and revisit one missed case. Explain how your design changes if the catalogue grows beyond memory.',
        'Give one specific constraint and compare two approaches against it. State an assumption you still need to verify.',
        '/placement-test?company=amazon',
      ],
    ],
  },
  accenture: {
    role: 'Associate application engineer',
    focus: 'Turn an ambiguous client request into a testable, accessible application change.',
    days: [
      [
        'Clarify the request',
        'A client asks for faster expense approvals. Decide which two questions to ask before building a new screen.',
        'Establish who waits and what the delay measures. Distinguish form load time from hours waiting for a reviewer.',
        '/speaking',
      ],
      [
        'Convert a rule into tests',
        'Receipts are required for amounts above ₹500. Choose boundary amounts in whole rupees and expected behaviour.',
        '₹499 and ₹500 need no receipt under this rule. ₹501 needs one. Test an absent amount separately.',
        '/practice/qa-testcase',
      ],
      [
        'Improve an error message',
        'A failed upload marks a field red. Explain how to help someone submitting the form from a keyboard.',
        'Associate text with the field, describe a corrective action and ensure the first error can be reached by keyboard.',
        '/practice/css-a11y',
      ],
      [
        'Preserve a draft',
        'A form loses the amount after a failed receipt upload. Separate the amount, attachment and request state.',
        'Keep the valid amount when the upload fails. Let the user select a new file and try again without retyping.',
        '/practice/react-controlled',
      ],
      [
        'Merge two fixes',
        'One branch fixes the receipt threshold. Another improves the missing-file message. Explain how to keep both edits.',
        'Resolve the combined behaviour and rerun the threshold cases. Confirm that the improved message appears only when required.',
        '/git-simulator',
      ],
      [
        'Give a client update',
        'Explain the remaining risk in two sentences. Include what was tested and which decision still needs input.',
        'For example, the whole-rupee tests pass. Ask whether amounts with paise should be compared before or after rounding.',
        '/company/accenture',
      ],
      [
        'Review the handoff',
        'Run the placement mock. Then explain why a technically correct change can still miss the client’s goal.',
        'Return to the original delay and choose one observation to compare before and after the change.',
        '/placement-test?company=accenture',
      ],
    ],
  },
}
export const roadmaps = Object.fromEntries(
  Object.entries(tracks).map(([id, track]) => [
    id + '-preparation-plan',
    { id, company: employers[id], ...track },
  ]),
)
export const roadmapPages = Object.fromEntries(
  Object.entries(roadmaps).map(([slug, { company, focus, days, role }]) => [
    slug,
    {
      title: company + ' interview preparation plan in 7 days',
      intro: role + ' practice. ' + focus,
      lesson:
        'Work through one assignment per day. Try each task before opening its check, then explain your decision aloud.',
      example: days[0][1] + ' ' + days[0][2],
      tip: 'Independent practice for applicants. Check your invitation for the actual hiring process and dates.',
    },
  ]),
)
export function validDays(input) {
  return Array.isArray(input)
    ? [...new Set(input.filter((n) => Number.isInteger(n) && n >= 0 && n < 7))]
    : []
}
export function nextOpen(input) {
  const days = validDays(input)
  return Array.from({ length: 7 }, (_, i) => i).find((i) => !days.includes(i)) ?? null
}
