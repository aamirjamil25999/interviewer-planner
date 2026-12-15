import { fieldSources, fieldNext } from './fieldGuides.js'

// These portals can change without notice. The examples never represent an open posting.
import { practiceSources } from './interviewPaths.mjs'
const hiring = {
  ...practiceSources,
  'tcs-interview-questions': [
    ['TCS Careers India', 'https://www.tcs.com/careers/india'],
    [
      'TCS hiring example for the 2024, 2025 and 2026 batches',
      'https://www.tcs.com/careers/india/tcs-all-india-nqt-hiring',
    ],
  ],
  'infosys-interview-questions': [
    ['Infosys graduate careers', 'https://www.infosys.com/careers/graduates.html'],
  ],
  'wipro-interview-preparation': [['Wipro Careers', 'https://careers.wipro.com/']],
  'accenture-interview-preparation': [
    [
      'Accenture entry-level careers',
      'https://www.accenture.com/in-en/careers/life-at-accenture/entry-level',
    ],
    [
      'W3C guidance on communicating form errors',
      'https://www.w3.org/WAI/tutorials/forms/notifications/',
    ],
  ],
  'cognizant-interview-preparation': [
    ['Cognizant Careers India', 'https://careers.cognizant.com/india-en/'],
  ],
  'capgemini-interview-preparation': [
    [
      'Capgemini student and graduate roles',
      'https://www.capgemini.com/in-en/careers/career-paths/students-and-graduates/',
    ],
  ],
}
const sources = {
  ...hiring,
  ...fieldSources,
  'react-interview-questions': [
    ['React documentation on list keys', 'https://react.dev/learn/rendering-lists'],
  ],
  'java-interview-questions': [
    [
      'Oracle Java 21 · HashMap',
      'https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/util/HashMap.html',
    ],
  ],
  'sql-interview-questions-for-freshers': [
    ['SQLite SELECT reference', 'https://www.sqlite.org/lang_select.html'],
  ],
}
import { companyGuides } from './paths.js'
const next = {
  ...Object.fromEntries(
    Object.entries(companyGuides).map(([company, slug]) => [
      slug,
      ['/company-simulator?company=' + company, 'Try the eight-minute practice round'],
    ]),
  ),
  'btech-interview-questions': ['/btech-placement', 'Start the BTech placement check'],
  'interview-answers-in-hindi': ['/hindi-mock-interview', 'हिंदी में मॉक इंटरव्यू करें'],
  ...fieldNext,
  'sql-join-interview-questions': ['/sql-lab?exercise=95', 'Run exercise 95 in the SQL lab'],
  'self-introduction-for-interview': ['/self-introduction-practice', 'Try a timed introduction'],
  'how-to-explain-a-project-in-interview': [
    '/project-viva-practice',
    'Rehearse your technical follow-ups',
  ],
  'semester-roadmap': ['/six-month-placement-plan', 'Start the 26-week checklist'],
  'bca-interview-questions': ['/self-introduction-practice', 'Rehearse a BCA introduction'],
  'mba-interview-questions': ['/excel-interview-practice', 'Work through a business case'],
  'behavioral-interview-questions': ['/star-answer-builder', 'Build a STAR answer'],
  'hr-interview-questions-for-freshers': ['/hindi-mock-interview', 'Try a bilingual HR round'],
  'sql-interview-questions-for-freshers': ['/sql-lab', 'Practise with sample tables'],
  'internship-preparation': ['/opportunities', 'Check official opportunities'],
  'interview-cheat-sheet': ['/interview-tomorrow', 'Plan a short revision session'],
  'react-interview-questions': ['/react-debugging-interview', 'Debug a React example'],
  'java-interview-questions': ['/interview-questions/java', 'Practise 100 Java questions'],
}
export function referenceFor(slug) {
  const company = Object.hasOwn(hiring, slug)
  return {
    links: sources[slug] || [],
    next: next[slug],
    note: company
      ? 'Independent practice. Check eligible batches, application dates and selection steps in the employer’s current notice. These examples do not announce a vacancy or reproduce an employer test.'
      : Object.hasOwn(fieldSources, slug)
        ? 'Original worked example developed with AI assistance for InterviewPlanner.top. The scenario is fictional. Use the references to check the method and adapt the answer to your own experience.'
        : 'Independent practice from InterviewPlanner.top. Use your own facts when adapting sample answers.',
    date: practiceSources[slug]
      ? 'Careers page checked on 16 December 2026'
      : sources[slug]
        ? 'References checked on 12 December 2026'
        : '',
  }
}
