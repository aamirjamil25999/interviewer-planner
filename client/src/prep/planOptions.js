// Full-length plans. The optional interview date can shorten any of them.
export const planOptions = [
  {
    days: 7,
    mocks: 1,
    tip: 'Rehearse your introduction and five more answers. Put them to the test on day 7.',
  },
  {
    days: 15,
    mocks: 3,
    tip: 'Review your day 7 report before week two. Compare your answers on days 14 and 15.',
  },
  {
    days: 30,
    mocks: 5,
    tip: 'Practise HR and technical questions between weekly mocks. Use day 30 for a final run.',
  },
  {
    days: 90,
    mocks: 13,
    tip: 'Build a semester routine. Revisit topics in later weeks, compare weekly reports and finish on day 90.',
  },
]
export const mockLabel = (count) => count + (count === 1 ? ' mock interview' : ' mock interviews')
export const deadlineHint =
  'Your plan starts today. If you add an earlier interview date, the plan ends the day before it and the number of mocks may change.'
