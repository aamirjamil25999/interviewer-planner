// One public syllabus. The selected week and self-assessment stay on the student's device.
export const phases = [
  ['Find a direction', 1],
  ['Work with data', 5],
  ['Solve problems', 9],
  ['Prove your contribution', 14],
  ['Rehearse interviews', 18],
  ['Apply and retest', 22],
]
export const weeks = [
  [
    'Pick a role',
    '/career-roadmap',
    'Compare two openings. Circle one responsibility that appears in both.',
    'Name one small project that would show you can do it.',
    'Identify a requirement you still need to learn.',
  ],
  [
    'Give your introduction',
    '/self-introduction-practice',
    'Introduce yourself without listing every school or mark.',
    'Write a 30-second answer with one action you took.',
    'Explain why that action matters for your chosen role.',
  ],
  [
    'Build an honest resume',
    '/resume-for-freshers-without-internship',
    'Choose a class assignment where you did the work yourself.',
    'Turn one vague duty into a bullet with an action and a checkable outcome.',
    'Remove every number you cannot reproduce.',
  ],
  [
    'Test the job match',
    '/resume-checker',
    'Compare your resume with a job description. Start with the sample if needed.',
    'Write one missing skill next to a small way to demonstrate it.',
    'Explain what you can already do without claiming the missing skill.',
  ],
  [
    'Reconcile invoices',
    '/excel-interview-practice',
    'Find the open invoice amount for one city. List the matching invoice IDs first.',
    'Use the sheet to verify your hand total.',
    'Show how a paid invoice changes the result if the status filter is removed.',
  ],
  [
    'Count without duplicates',
    '/bcom-excel-interview-questions',
    'Explain the difference between a customer, an order and an invoice.',
    'Make a three-row example where counting rows gives the wrong customer count.',
    'Explain which column would let a colleague check the result.',
  ],
  [
    'Read a SQL result',
    '/sql-lab?exercise=1',
    'Predict which applicants meet the threshold before running the query.',
    'Write the result in the requested order and check the boundary value.',
    'Change >= to > and explain the difference on a record with exactly 80.',
  ],
  [
    'Debug a join',
    '/sql-join-interview-questions',
    'Draw one parent row and two matching child rows. Predict the joined row count.',
    'Find a value that would be counted twice if you summed after joining.',
    'Explain what happens to a parent with no matches.',
  ],
  [
    'Reason about percentages',
    '/aptitude',
    'Compare a 20% discount on ₹800 with a 20% increase on the reduced amount.',
    'Explain why the final ₹768 is less than the original.',
    'Find the percentage increase needed to get from ₹640 back to ₹800.',
  ],
  [
    'Reproduce a defect',
    '/manual-testing-bug-report-example',
    'Pick a form and describe an unexpected result with dummy inputs.',
    'Write the smallest steps, expected result and actual result.',
    'Say how you would confirm a fix without repeating the same test data.',
  ],
  [
    'Follow the data',
    '/interview-questions/python',
    'Choose a question about lists. Predict the result before revealing the notes.',
    'Draw the values before and after one operation.',
    'Show a second input that would expose an incorrect explanation.',
  ],
  [
    'Compare alternatives',
    '/interview-questions/java',
    'Pick a collection problem. Write down the operations your solution needs.',
    'Explain what changes when ordered output matters.',
    'Describe a possible duplicate key and the result you expect.',
  ],
  [
    'Think through edge cases',
    '/daily-coding-challenge',
    'Read the input and output rules before attempting the daily task.',
    'Write one typical input and the smallest valid input, each with its expected result.',
    'Explain why your checks might still miss a bug.',
  ],
  [
    'Define a small project',
    '/project-lab',
    'Pick one user and the smallest action your project must support.',
    'Write an acceptance check with a starting state and a visible outcome.',
    'Remove one feature and explain why the project is still useful.',
  ],
  [
    'Explain the design',
    '/how-to-explain-a-project-in-interview',
    'Sketch how one input becomes a result. Mark the part you personally built.',
    'Prepare a walkthrough that includes an alternative you considered.',
    'Explain when the alternative would become preferable.',
  ],
  [
    'Show evidence',
    '/project-viva-practice',
    'Choose an outcome you can reproduce without private data.',
    'Rehearse a demo that includes a failure and a recovery.',
    'Identify a claim your demo cannot prove.',
  ],
  [
    'Improve your portfolio',
    '/resume-builder',
    'Choose one project and write a short description for a recruiter.',
    'Include a decision, a constraint and a test. Export a one-page draft.',
    'Check every link while signed out and remove any private files.',
  ],
  [
    'Handle a disagreement',
    '/star-answer-builder',
    'Recall a real time your team had two competing ideas.',
    'Separate what you did from the final group decision.',
    'Give a fair reason for the other person’s suggestion.',
  ],
  [
    'Switch languages',
    '/hindi-mock-interview',
    'Practise one HR response in the language you find easiest.',
    'Retry in English while preserving the exact facts and responsibilities.',
    'Check which important detail disappeared in translation.',
  ],
  [
    'Support a frustrated user',
    '/customer-support-mock-call',
    'Ask for one fact that narrows down the problem without requesting secrets.',
    'Summarise the concern and give a next step you can actually deliver.',
    'Respond if the first option does not work.',
  ],
  [
    'Practise under time pressure',
    '/placement-test',
    'Reserve enough time for a full practice session or split your revision across days.',
    'Record one reasoning error and one timing issue from the review.',
    'Retry the missed concept with different numbers before moving on.',
  ],
  [
    'Check a company brief',
    '/company',
    'Choose one employer and verify the current role on its careers site.',
    'Write down the eligibility criteria from that posting and a question about the role.',
    'Separate employer statements from advice in a practice pack.',
  ],
  [
    'Make a focused application',
    '/cover-letter-generator',
    'Find one requirement you can back up with an example.',
    'Write a short opening that connects the requirement with your own work.',
    'Read it aloud and remove any line that could apply to every employer.',
  ],
  [
    'Track applications',
    '/opportunities',
    'Use an official careers page to check one application deadline.',
    'Log the role and the next action. Keep private links and passwords outside your notes.',
    'Decide what you will do if the deadline passes without a reply.',
  ],
  [
    'Run a mock',
    '/interview-readiness',
    'Compare your evidence with the checklist before starting a full mock.',
    'Choose two answers that need clearer reasoning and retry them.',
    'Explain exactly what changed between the original and revised answers.',
  ],
  [
    'Repeat your baseline',
    '/self-introduction-practice',
    'Answer the same introduction prompt as week two without looking at your draft.',
    'Compare the old and new examples for clarity, accuracy and relevance.',
    'Choose one remaining weakness and schedule your next practice session.',
  ],
]
export const phaseFor = (i) => phases.filter(([, first]) => first <= i + 1).at(-1)[0]
export const weekIndex = (param, progress) => {
  const index = Number(param) - 1
  if (Number.isInteger(index) && weeks[index]) return index
  const pending = weeks.findIndex((_, i) => !progress.includes(i))
  return pending < 0 ? weeks.length - 1 : pending
}
export function completedWeeks(raw) {
  return Array.isArray(raw) ? [...new Set(raw.filter((i) => Number.isInteger(i) && weeks[i]))] : []
}
