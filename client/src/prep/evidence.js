export const demoCv =
  'Student · demo@example.com\nEducation · BTech, Computer Science\nSkills · Python, SQL, Git\nProjects · Library booking\n• Worked on the database\n• Built a Python reservation check and wrote 18 tests for duplicate loans.'
export const demoJob =
  'Junior backend developer. Build Python services with SQL and Git. Package a service in Docker and write API tests.'
export function reviewLines(cv) {
  return cv
    .split(/\n+/)
    .map((x) => x.trim())
    .filter((x) =>
      /^(?:[•*-]\s*|worked |responsible |developed |built |created |led |tested |designed |implemented |reduced |improved |wrote )/i.test(
        x,
      ),
    )
    .map((x) => x.replace(/^[•*-]\s*/, ''))
    .filter((x) => x.length > 5 && !x.includes('@'))
    .slice(0, 6)
    .map((line) => {
      const action =
        /^(?:I )?(built|designed|developed|implemented|led|cut|improved|tested|wrote|automated|reduced|created|fixed|analysed|analyzed|delivered)\b/i.test(
          line,
        )
      const evidence =
        /\d+\s*(%|ms\b|users\b|hours\b|requests\b|customers\b|seconds\b|tests\b|cases\b|rows\b)|prevented |verified |validated |confirmed /i.test(
          line,
        )
      return {
        line,
        advice: !action
          ? 'Name your own action. What did you build, fix or test?'
          : !evidence
            ? 'Add a verified result, a test case or an honest before-and-after comparison.'
            : 'Explain how you verified this result and what could still go wrong.',
      }
    })
}
const skills = {
  Docker: [
    'Packaged a service and tested it on a clean machine.',
    'What did you include in the image and how did you pass configuration?',
  ],
  SQL: [
    'Compared query plans before and after adding an index.',
    'What changed in the query plan?',
  ],
  Python: ['Parsed a CSV and tested empty rows.', 'How did you handle missing fields?'],
  Java: ['Modelled a booking and tested duplicate IDs.', 'How did you implement equality?'],
  API: [
    'Tested a booking endpoint with missing fields.',
    'What response should an invalid request return?',
  ],
  React: [
    'Added loading and retry states to a search page.',
    'How did you handle responses arriving out of order?',
  ],
}
export function skillPrompt(skill) {
  return (
    skills[skill] || [
      'Describe one feature you delivered with ' + skill + ' and how you checked it.',
      'Why did you choose ' + skill + ' and what alternative did you consider?',
    ]
  )
}
export function downloadReview(report, lines) {
  const content = [
    'InterviewPlanner.top | Resume practice checklist',
    report.score + '/100 · Six equally weighted checks',
    ...report.checks.map(([title, pass, fix]) => title + ' — ' + (pass ? 'Found' : fix)),
    report.match === null
      ? 'No recognised job keywords'
      : 'Job keyword overlap ' + report.match + '%',
    ...report.missing.map((s) => 'Missing · ' + s + ' — ' + skillPrompt(s)[1]),
    ...lines.map(({ line, advice }) => line + '\n' + advice),
  ].join('\n\n')
  const link = document.createElement('a')
  link.href = URL.createObjectURL(new Blob([content], { type: 'text/plain' }))
  link.download = 'resume-review.txt'
  link.click()
  setTimeout(() => URL.revokeObjectURL(link.href), 1000)
}
