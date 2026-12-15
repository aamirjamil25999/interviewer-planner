// The first three entries in each section stay visible on the compact homepage.
export const sections = [
  [
    'Plan your studies',
    [
      ['/interview-readiness', 'Interview readiness', 'checklist'],
      ['/study-guides', 'Study guides', 'notes'],
      ['/six-month-placement-plan', '6-month plan', 'semester roadmap'],
      ['/my-prep', 'My preparation', 'dashboard progress'],
      ['/placement-studio', 'Placement studio'],
      ['/interview-planner', 'Interview planner'],
      ['/company', 'Company packs', 'tcs infosys amazon accenture'],
      ['/skill-assessment', '10-minute assessment', 'skills test'],
      ['/interview-preparation-pdf', 'Free PDFs', 'notes download'],
      ['/placement-passport', 'Placement passport'],
    ],
  ],
  [
    'Practise interviews',
    [
      ['/self-introduction-practice', 'Timed introduction', 'tell me about yourself'],
      ['/project-viva-practice', 'Project viva', 'presentation'],
      ['/placement-challenge', '30-day challenge'],
      ['/daily-interview', 'Daily interview'],
      ['/live-contest', 'Saturday live contest'],
      ['/hindi-mock-interview', 'Hindi & Hinglish'],
      ['/tcs-nqt-mock-test', 'TCS NQT mock'],
      ['/aptitude', 'Aptitude', 'maths'],
      ['/interview-experiences', 'Experiences', 'stories'],
    ],
  ],
  [
    'Student toolkit',
    [
      ['/excel-interview-practice', 'Excel practice', 'spreadsheet'],
      ['/cgpa-calculator', 'CGPA calculator', 'grades'],
      ['/salary-calculator', 'Salary calculator', 'ctc'],
      ['/resume-checker', 'Check resume', 'cv ATS readability'],
      ['/opportunities', 'Placement calendar', 'jobs applications internships deadlines'],
      ['/company-simulator', 'Company mock', 'company simulator'],
      ['/interview-questions/react', 'React questions', 'frontend interview state hooks'],
      ['/coding-practice', 'Coding lab', 'python javascript sql'],
      ['/daily-coding-challenge', 'Daily coding'],
      ['/weekly-coding-contest', 'Weekly contest'],
      ['/campus', 'Placement groups'],
      ['/college-league', 'College league'],
    ],
  ],
]
export const tools = sections.flatMap(([, list]) => list)
export function matchingSections(query, expanded) {
  const terms = query.toLowerCase().trim().split(/\s+/).filter(Boolean)
  return sections
    .map(([title, list], i) => ({
      title,
      i,
      links: terms.length
        ? list.filter(([, label, extras = '']) =>
            terms.every((term) =>
              (title + ' ' + label + ' ' + extras).toLowerCase().includes(term),
            ),
          )
        : expanded
          ? list
          : list.slice(0, 3),
    }))
    .filter((section) => section.links.length)
}
