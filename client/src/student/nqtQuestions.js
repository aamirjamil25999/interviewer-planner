// Original mini-mock, with a second set for targeted practice.
export const sections = ['Numerical', 'Reasoning', 'Verbal', 'Advanced aptitude', 'Coding']
export const sets = [
  [
    [
      'A ₹1,200 course is discounted by 15%. What is the new price?',
      ['₹1,020', '₹1,080', '₹1,180'],
      0,
      '10% is ₹120 and 5% is ₹60. Subtract ₹180 from ₹1,200.',
    ],
    [
      'Two queues have 72 tickets in a 5 to 3 ratio. How many are in the smaller queue?',
      ['24', '27', '45'],
      1,
      'Eight parts make 72. Three parts make 27.',
    ],
    [
      'A printer makes 45 cards in 6 minutes at a constant rate. How many in 10 minutes?',
      ['60', '70', '75'],
      2,
      'Divide 45 by 6 then multiply by 10.',
    ],
    [
      'After a 20% increase a stipend is ₹18,000. Find the old stipend.',
      ['₹14,400', '₹15,000', '₹16,000'],
      1,
      'The new value is 1.2 times the old one. Divide 18,000 by 1.2.',
    ],
  ],
  [
    [
      'P runs after Q and before R. S runs before Q. Who runs third?',
      ['R', 'P', 'Q'],
      1,
      'Put the constraints together to get S, Q, P, R.',
    ],
    [
      'Every selected team tested its demo. Team K tested its demo. Must K be selected?',
      ['Yes', 'It is impossible', 'Cannot tell'],
      2,
      'Testing is necessary here, but the statement never says it is sufficient.',
    ],
    [
      'Shift each letter by two places forward. What does LAB become?',
      ['NCD', 'MBC', 'NCF'],
      0,
      'L becomes N, A becomes C and B becomes D.',
    ],
    [
      'A job runs only if a file exists. There is no file. Can the job run?',
      ['Yes', 'No', 'Cannot tell'],
      1,
      'The file is a necessary condition, so the job cannot run without it.',
    ],
  ],
  [
    [
      'The list of applicants ___ ready.',
      ['are', 'were', 'is'],
      2,
      'The subject is the singular noun list.',
    ],
    [
      '“Only applicants with a pass may enter.” Which statement follows?',
      ['Every entrant needs a pass', 'Every pass holder entered', 'Nobody entered'],
      0,
      'Only sets a requirement. It tells us nothing about attendance.',
    ],
    [
      'Choose the clearest update.',
      [
        'A fix was made by me yesterday.',
        'I fixed the login error yesterday.',
        'Regarding the issue it was fixed.',
      ],
      1,
      'The second option names the actor, issue and time.',
    ],
    [
      'Choose the correct phrase. We look forward to ___ you.',
      ['meet', 'met', 'meeting'],
      2,
      'Here to is a preposition, so follow it with the gerund meeting.',
    ],
  ],
  [
    [
      'Two machines finish a job every 4 and 6 minutes respectively. They start together and immediately repeat each job. After how many minutes do they first finish together?',
      ['10 min', '12 min', '24 min'],
      1,
      'The first shared positive multiple of 4 and 6 is 12.',
    ],
    [
      'A bag has 3 blue and 2 red pens. Draw two without replacement. Probability both are blue?',
      ['9/25', '3/5', '3/10'],
      2,
      'Multiply 3/5 by 2/4. The second draw has four remaining choices.',
    ],
    [
      'Three of five students are chosen for a team. Order does not matter. How many teams?',
      ['10', '20', '60'],
      0,
      'There are 5 × 4 × 3 ordered choices. Divide by the 6 orders for each triple.',
    ],
    [
      'A completes a job in 6 hours and B in 3 hours. Time together at constant rates?',
      ['1.5 hours', '2 hours', '4.5 hours'],
      1,
      'The hourly rates add to 1/6 + 1/3 = 1/2 job per hour.',
    ],
  ],
]
export function questionsFor(topic, attempt) {
  return sets[topic].slice(attempt * 2, attempt * 2 + 2)
}
export function review(topics, attempt, answers, code) {
  return topics.map((topic) => {
    if (topic === 4) return { topic, score: code, items: [] }
    const items = questionsFor(topic, attempt).map(([q, choices, key, why], i) => {
      const pick = answers[topic + '-' + i]
      return {
        q,
        correct: pick === key,
        answer: choices[key],
        selected: choices[pick] ?? 'Skipped',
        why,
      }
    })
    return { topic, items, score: items.filter((x) => x.correct).length * 50 }
  })
}
