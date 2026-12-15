export const packs = {
  frontend: [
    'Frontend developer',
    'Course search',
    'Two searches are in flight. A student typed “Re”, then “React”. The React results arrived first. The list now shows results for “Re”.',
    [
      [
        'What invariant should the UI preserve?',
        ['Last response wins', 'Only the latest request can update the list', 'First request wins'],
        1,
        'Compare each response with the latest request ID. A slow, earlier response must be ignored.',
      ],
      [
        'Which change alone cannot guarantee correctness?',
        ['Debouncing keystrokes', 'Checking request identity', 'Rejecting a stale result in the reducer'],
        0,
        'Debouncing reduces traffic. Two accepted requests can still finish in reverse order.',
      ],
      [
        'Which regression test is strongest?',
        [
          'Check network speed',
          'Take a screenshot before typing',
          'Resolve the second request first, then the first. Assert that React remains visible.',
        ],
        2,
        'Control the promise resolution order to make this race repeatable.',
      ],
    ],
    'What if the latest search fails while older results are visible?',
    'Track the query attached to each result. Announce a failure for the current query. If you retain older results, label them and provide a retry.',
    '/machine-coding',
  ],
  analyst: [
    'Data analyst',
    'Attendance report',
    'A course has 60 enrolled students. The attendance table has 75 rows from 45 different enrolled students. A manager asks for the attendance rate.',
    [
      [
        'What percentage attended at least once?',
        ['125%', '75%', '60%'],
        1,
        'Divide 45 unique attendees by 60 eligible students. Total check-ins measure visits.',
      ],
      [
        'Which query preserves students with no visits?',
        [
          'Start with enrolments and left join visits by student and course',
          'Use an inner join',
          'Start with visits and count rows',
        ],
        0,
        'Start with the population being measured. Course ID keeps visits to other courses out.',
      ],
      [
        'Which check catches repeated scans?',
        [
          'Filter out people with one visit',
          'Sort the table',
          'Group by student and session, then look for counts greater than one',
        ],
        2,
        'A second scan of the same session should not increase that session’s attendance.',
      ],
    ],
    'How would you report a course with zero enrolments?',
    'Return a missing rate with a reason such as “No eligible students”. Use NULLIF for the denominator, and display the raw counts beside each rate.',
    '/sql-visualizer',
  ],
  backend: [
    'Backend developer',
    'Registration retries',
    'A placement drive has one seat left. Two students submit a form. One browser retries when a response takes too long.',
    [
      [
        'What prevents both students taking the same last seat?',
        [
          'Read seats before saving',
          'Conditionally decrement a positive seat count and save the reservation in one transaction',
          'Hide the submit button',
        ],
        1,
        'The database should atomically enforce availability. Check the affected row count before confirming.',
      ],
      [
        'How should the service treat a repeated request?',
        [
          'Create another registration',
          'Always reject it',
          'Reuse a saved result for the same user, request key and payload',
        ],
        2,
        'A unique scoped key protects against repeated delivery. Reject conflicting payloads.',
      ],
      [
        'How can the team reproduce both problems?',
        [
          'Issue concurrent registrations, then replay the successful request',
          'Use sequential form submissions only',
          'Count button clicks',
        ],
        0,
        'Assert one seat, a single reservation and a stable response to the retry.',
      ],
    ],
    'What happens if the database commit succeeds but the email fails?',
    'Write an email job in the same transaction. Retry delivery separately with deduplication and show confirmed status even if the email is delayed.',
    '/system-design-lab',
  ],
  support: [
    'Support & operations',
    'Understand a backlog',
    'Your team starts Monday with 28 unresolved tasks. It receives 40 more and closes 52. A student says their request was marked resolved too early.',
    [
      [
        'How many tasks remain before any reopenings?',
        ['12', '16', '28'],
        1,
        '28 + 40 − 52 gives 16. Opening work carries into the day.',
      ],
      [
        'Which information helps investigate the complaint?',
        [
          'The issue ID, expected result and a redacted error message',
          'The student’s password',
          'The number of colleagues on shift',
        ],
        0,
        'Ask only for details needed to locate and reproduce the issue.',
      ],
      [
        'Which response sets a clear expectation?',
        [
          'We always resolve this immediately',
          'Please wait',
          'I reopened the ticket and will update you by 4 pm with the next step.',
        ],
        2,
        'State the action taken and a realistic time for the next update.',
      ],
    ],
    'Two more requests reopen. What will you tell the manager?',
    'Report 18 open requests and separate new arrivals from reopened ones. Review why each was reopened before blaming a team or making a delivery promise.',
    '/non-it-interview',
  ],
}
export function mark(items, answers) {
  return items.map(([prompt, choices, correct, reason], i) => ({
    prompt,
    right: answers[i] === correct,
    selected: choices[answers[i]] ?? 'Skipped',
    expected: choices[correct],
    reason,
  }))
}
export function month(role) {
  const practice = packs[role][6]
  const blocks = [
    [
      'Baseline',
      [
        '/skill-assessment',
        '/resume-interview',
        '/smart-revision',
        practice,
        '/daily-interview',
        '/virtual-interview',
        '/prep-coach',
      ],
    ],
    [
      'Build a case',
      [
        '/project-market',
        practice,
        '/review-code',
        '/daily-interview',
        '/english-interview-practice',
        '/company-simulator',
        '/smart-revision',
      ],
    ],
    [
      'Test under time',
      [
        '/practice-plus',
        '/daily-interview',
        practice,
        '/virtual-interview',
        '/company-simulator',
        '/#practice',
        '/smart-revision',
      ],
    ],
    [
      'Check progress',
      [
        '/resume-interview',
        '/skill-assessment',
        practice,
        '/daily-interview',
        '/#practice',
        '/mock-comparison',
        '/placement-passport',
      ],
    ],
  ]
  return blocks.map(([name, days], i) => ({
    name,
    days,
    review: [
      'Save one area to improve.',
      'Explain your choice and one trade-off.',
      'Retry a missed question without notes.',
      'Compare your two mocks and choose your next goal.',
    ][i],
  }))
}
