export const articles = [
  'interview-answers-in-hindi',
  'btech-interview-questions',
  'amazon-interview-preparation',
  'google-interview-preparation',
  'microsoft-interview-preparation',
  'flipkart-interview-preparation',
  'razorpay-interview-preparation',
  'swiggy-interview-preparation',
  'bcom-excel-interview-questions',
  'manual-testing-bug-report-example',
  'customer-support-mock-call',
  'react-debugging-interview',
  'sql-join-interview-questions',
  'resume-for-freshers-without-internship',
  'wipro-interview-preparation',
  'accenture-interview-preparation',
  'cognizant-interview-preparation',
  'capgemini-interview-preparation',
  'self-introduction-for-interview',
  'how-to-explain-a-project-in-interview',
  'sql-interview-questions-for-freshers',
  'behavioral-interview-questions',
  'tcs-interview-questions',
  'infosys-interview-questions',
  'react-interview-questions',
  'java-interview-questions',
  'hr-interview-questions-for-freshers',
  'mba-interview-questions',
  'bca-interview-questions',
  'semester-roadmap',
  'internship-preparation',
  'interview-cheat-sheet',
  'about',
  'privacy',
  'terms',
  'contact',
]

// Reading and practice should link to each other in both HTML and React.
export const companyGuides = {
  amazon: 'amazon-interview-preparation',
  google: 'google-interview-preparation',
  microsoft: 'microsoft-interview-preparation',
  flipkart: 'flipkart-interview-preparation',
  razorpay: 'razorpay-interview-preparation',
  swiggy: 'swiggy-interview-preparation',
  tcs: 'tcs-interview-questions',
  infosys: 'infosys-interview-questions',
  wipro: 'wipro-interview-preparation',
  accenture: 'accenture-interview-preparation',
  cognizant: 'cognizant-interview-preparation',
  capgemini: 'capgemini-interview-preparation',
}
export const topicGuides = {
  dsa: ['btech-interview-questions', 'google-interview-preparation'],
  systemdesign: ['amazon-interview-preparation', 'microsoft-interview-preparation'],
  qa: ['manual-testing-bug-report-example', 'wipro-interview-preparation'],
  htmlcss: ['accenture-interview-preparation'],
  express: ['razorpay-interview-preparation', 'cognizant-interview-preparation'],
  git: ['capgemini-interview-preparation'],
  hr: [
    'interview-answers-in-hindi',
    'customer-support-mock-call',
    'resume-for-freshers-without-internship',
    'bcom-excel-interview-questions',
    'self-introduction-for-interview',
    'hr-interview-questions-for-freshers',
    'behavioral-interview-questions',
    'how-to-explain-a-project-in-interview',
  ],
  sql: [
    'flipkart-interview-preparation',
    'sql-join-interview-questions',
    'sql-interview-questions-for-freshers',
    'tcs-interview-questions',
  ],
  java: ['java-interview-questions'],
  react: ['swiggy-interview-preparation', 'react-debugging-interview', 'react-interview-questions'],
  oops: ['infosys-interview-questions'],
}
export const readingLabels = {
  'interview-answers-in-hindi': 'Hindi and English answers',
  'btech-interview-questions': 'BTech project viva',
  'amazon-interview-preparation': 'Amazon practice',
  'google-interview-preparation': 'Google practice',
  'microsoft-interview-preparation': 'Microsoft practice',
  'flipkart-interview-preparation': 'Flipkart practice',
  'razorpay-interview-preparation': 'Razorpay practice',
  'swiggy-interview-preparation': 'Swiggy practice',
  'bcom-excel-interview-questions': 'Excel interview case',
  'manual-testing-bug-report-example': 'Write a bug report',
  'customer-support-mock-call': 'Sample support call',
  'react-debugging-interview': 'React debugging',
  'sql-join-interview-questions': 'SQL join errors',
  'resume-for-freshers-without-internship': 'Resume without internships',
  'wipro-interview-preparation': 'Wipro practice',
  'accenture-interview-preparation': 'Accenture practice',
  'cognizant-interview-preparation': 'Cognizant practice',
  'capgemini-interview-preparation': 'Capgemini practice',
  'self-introduction-for-interview': 'Self-introduction examples',
  'hr-interview-questions-for-freshers': 'HR questions for freshers',
  'behavioral-interview-questions': 'STAR answers',
  'how-to-explain-a-project-in-interview': 'Project walkthrough',
  'sql-interview-questions-for-freshers': 'SQL examples',
  'tcs-interview-questions': 'TCS practice',
  'java-interview-questions': 'Java practice',
  'react-interview-questions': 'React practice',
  'infosys-interview-questions': 'Infosys practice',
}

// Keep the question library independent of the full lesson and exercise bundles.
const topicLessons = {
  javascript: [
    ['javascript/closures', 'Closures and state'],
    ['javascript/promises', 'Promise order'],
  ],
  react: [
    ['react/effects', 'Effect cleanup'],
    ['react/lists', 'Lists and identity'],
  ],
  node: [
    ['nodejs/event-loop', 'Event loop ordering'],
    ['nodejs/streams', 'Streams and backpressure'],
  ],
  express: [['nodejs/http', 'HTTP response lifecycle']],
  htmlcss: [
    ['html-css/forms', 'Accessible forms'],
    ['html-css/cascade', 'The CSS cascade'],
  ],
  sql: [
    ['sql/left-joins', 'Keeping unmatched rows'],
    ['sql/windows', 'Window functions'],
  ],
  python: [
    ['python/lists', 'Lists and mutation'],
    ['python/slicing', 'Slices and steps'],
  ],
  java: [
    ['java/strings', 'Java string values'],
    ['java/exceptions', 'Exceptions and cleanup'],
  ],
  dsa: [
    ['dsa/binary-search', 'Binary search'],
    ['dsa/stack', 'Bracket stack'],
  ],
  git: [['git/branches', 'Branches and merging']],
  oops: [['java/polymorphism', 'Java polymorphism']],
  qa: [['debugging/regression-tests', 'Prove a fix with regression tests']],
}

export function topicResources(topic) {
  const guides = Object.hasOwn(topicGuides, topic) ? topicGuides[topic] : []
  const lessons = Object.hasOwn(topicLessons, topic) ? topicLessons[topic] : []
  return [
    ...guides.map((slug) => ['/' + slug, readingLabels[slug]]),
    ...lessons.map(([key, title]) => ['/learn/' + key, 'Lesson · ' + title]),
  ]
}
