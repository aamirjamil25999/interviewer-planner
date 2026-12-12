import { BANK, SKILL_LIST } from '../../../server/questions.js'

const prompts = [
  [
    'explain-your-project',
    'Explain your project',
    'What problem did your project solve, what did you build and how did you know it worked?',
    'आपके प्रोजेक्ट ने कौन सी समस्या हल की? आपने क्या बनाया और नतीजा कैसे जाँचा?',
    'Project ne kya problem solve ki? Aapne kya banaya aur result kaise check kiya?',
    [
      'Problem|problem,issue,kept,needed,could not,slow,difficult,challenge,dikkat,samasya,pareshani,समस्या,दिक्कत,मुश्किल|Who struggled, and with what?',
      'Your part|i built,i added,i created,i wrote,i implemented,i designed,i made,i fixed,my role,maine,mene,मैंने,मेरी भूमिका|Which part did you personally build?',
      'Evidence|test,result,reduced,saved,blocked,verified,measured,demo,improved,feedback,dropped,increased,percent,%,ghat,bacha,kam hua,नतीजा,जाँच,परीक्षण,टेस्ट,घट,बचा|How did you check whether it worked?',
    ],
    'Students kept reserving unavailable books. I added a stock check before checkout. In our demo a second reservation for the same copy was blocked.',
  ],
  [
    'self-introduction',
    'Tell me about yourself',
    'Introduce yourself, describe one relevant experience and explain what you want next.',
    'अपना परिचय दें, एक अनुभव बताएँ और अगली भूमिका के बारे में बताएं।',
    'Apna introduction dein, ek experience batayein aur next role mein kya chahte hain?',
    [
      "Background|i am,i’m,i'm,my name,graduate,student,developer,engineer,mera naam,main,मैं,नाम|What are you studying or working on?",
      'Experience|built,project,intern,worked,designed,managed,banaya,kaam,बनाया,काम,प्रोजेक्ट|Give one example from work or college.',
      'Direction|looking,want,interested,goal,hope,next,seek,chaht,चाह,लक्ष्य|Which role do you want next?',
    ],
    'I am a computer science student. I built a timetable tool during my internship. I want to work on accessible interfaces as a frontend developer.',
  ],
  [
    'why-hire',
    'Why should we hire you?',
    'Which skill will help this team, and when have you used it?',
    'आपका कौन सा कौशल हमारी टीम के काम आएगा? एक उदाहरण दें।',
    'Aapki kaunsi skill hamari team ke kaam aayegi? Example dein.',
    [
      'Skill|skill,strong,good at,experience,know,expert,ata hai,कौशल,अनुभव,आता|Name one relevant skill.',
      'Evidence|example,project,i built,i worked,i used,i found,intern,maine,मैंने,उदाहरण|Where did you use this skill?',
      'Team fit|team,role,help,contribute,customer,company,madad,मदद,टीम,भूमिका|Connect the skill to a team need.',
    ],
    'I am good at reproducing bugs. In a class project I found a timezone error using a small test case. I can help the team check date-sensitive releases.',
  ],
  [
    'disagreement',
    'Handle a disagreement',
    'Tell me about a disagreement, what you did and what changed.',
    'मतभेद के समय आपने क्या किया और नतीजा क्या रहा?',
    'Team mein disagreement hua toh aapne kya kiya aur kya badla?',
    [
      'Situation|disagree,team,conflict,debate,different,matbhed,मतभेद,टीम|Explain the difference of opinion.',
      'Action|i asked,i proposed,i showed,i suggested,i spoke,i listened,maine,मैंने|What did you say or do?',
      'Outcome|agreed,result,decided,learned,shipped,decide,nateeja,नतीजा,तय,सीखा|How did it end?',
    ],
    'Our team disagreed about a release deadline. I proposed a smaller first release and listed the risks. We agreed to ship the core form first.',
  ],
  [
    'weakness',
    'Talk about a weakness',
    'What would you like to improve and how do you track progress?',
    'आप क्या सुधारना चाहते हैं और प्रगति कैसे मापते हैं?',
    'Aap kya improve karna chahte hain aur progress kaise track karte hain?',
    [
      'Challenge|struggle,hard,difficult,weak,used to,often,problem,mushkil,मुश्किल,कठिन|Give one real challenge.',
      'Practice|practice,started,now,each,daily,ab,roz,अब,रोज|Describe a specific habit.',
      'Progress|feedback,improve,track,review,fewer,measure,better,kam,सुधार,कम|How do you measure progress?',
    ],
    'I used to give long updates. Now I practice summarising each blocker in a sentence. I ask my lead for feedback on clarity.',
  ],
]
export const hr = prompts.map(([id, topic, prompt, hi, mix, criteria, example]) => ({
  id,
  topic,
  prompt,
  hi,
  mix,
  example,
  skill: 'hr',
  levels: ['beginner'],
  concepts: criteria.map((rule) => {
    const [label, words, fix] = rule.split('|')
    return { label, aliases: words.split(','), fix }
  }),
}))
export const questions = [
  ...hr,
  ...BANK.map((q) => ({ ...q, prompt: q.prompts[0].replaceAll('{domain}', 'a shopping app') })),
]
export const topics = [{ id: 'hr', label: 'HR' }, ...SKILL_LIST]
export const companies = [
  [
    'tcs',
    'TCS',
    'Campus fundamentals',
    'Walk through a final-year project, then trace one database lookup and discuss a data structure.',
    'explain-your-project sql-keys dsa-structures java-pillars',
  ],
  [
    'infosys',
    'Infosys',
    'Object modelling',
    'Sketch a library system. Explain how you would model a member, a book and a loan.',
    'self-introduction oop-encap sql-join java-map',
  ],
  [
    'wipro',
    'Wipro',
    'Quality and testing',
    'Rehearse a bug report and explain how you would stop a login regression.',
    'disagreement qa-bug qa-regression sql-keys',
  ],
  [
    'accenture',
    'Accenture',
    'Client delivery',
    'Turn a vague client request into a test case and describe an accessible form.',
    'why-hire qa-testcase css-a11y git-conflict',
  ],
  [
    'cognizant',
    'Cognizant',
    'Web applications',
    'Trace a submission from a form to a backend route. Consider invalid input.',
    'react-controlled ex-validation node-http sql-tx',
  ],
  [
    'capgemini',
    'Capgemini',
    'Team engineering',
    'Talk through a shared codebase, a merge conflict and a design change.',
    'disagreement git-branch git-conflict oop-compose',
  ],
  [
    'amazon',
    'Amazon',
    'Scale and ownership',
    'Design a product lookup under load. Explain the cost of a cache miss and who owns recovery.',
    'explain-your-project dsa-hash sd-cache sd-scale',
  ],
  [
    'google',
    'Google',
    'Algorithm reasoning',
    'State an invariant, test a boundary and explain the runtime before writing code.',
    'dsa-binary dsa-complexity dsa-stack sd-shortener',
  ],
  [
    'microsoft',
    'Microsoft',
    'Product engineering',
    'Design a link service, think through failure modes and plan deployment.',
    'sd-shortener node-errors cloud-cicd qa-api',
  ],
  [
    'flipkart',
    'Flipkart',
    'Checkout reliability',
    'Handle concurrent checkouts and keep the UI consistent after a delayed response.',
    'sql-tx react-fetch sd-ratelimit qa-testcase',
  ],
  [
    'razorpay',
    'Razorpay',
    'Payment APIs',
    'Discuss duplicate requests, a failed transaction and the contract of a payment endpoint.',
    'ex-rest sql-tx node-errors qa-api',
  ],
  [
    'swiggy',
    'Swiggy',
    'Real-time delivery',
    'Explain how order updates reach a busy page and how to avoid stale data.',
    'react-effect js-async sd-cache mongo-index',
  ],
].map(([id, name, title, guide, ids]) => ({ id, name, title, guide, ids: ids.split(' ') }))
export const findQuestion = (id) => questions.find((q) => q.id === id)
export const practice = (id) => '/practice/' + id
export const pages = {
  '/': [
    'Interview practice for developers',
    'Run a mock interview, check a resume or practise one question in English, Hindi or Hinglish.',
  ],
  '/interview-questions': [
    'Interview questions',
    'Choose a topic. Check your reasoning, study an example and retry a question.',
  ],
  '/company': [
    'Company practice packs',
    'Original study sets for campus interviews and developer roles. These are independent exercises, not verified company questions.',
  ],
  '/daily-challenge': [
    'Daily interview challenge',
    'Practise one question each day and build your streak.',
  ],
  '/hindi-mock-interview': [
    'Hindi and Hinglish interview practice',
    'अपनी भाषा में पाँच सवालों की तैयारी करें। Try the same answer in English afterwards.',
  ],
  '/resume-checker': [
    'Resume and job match',
    'Check structure, project evidence and skills against a job description.',
  ],
  '/interview-planner': [
    'Your interview plan',
    'Build a daily routine around your target role, interview date and recent practice.',
  ],
  '/coding-practice': ['Coding playground', 'Write JavaScript and test it in a browser sandbox.'],
  '/interview-experiences': [
    'Interview experiences',
    'Read community notes and share your own interview experience anonymously after moderation.',
  ],
  '/campus': [
    'Placement groups',
    'Practise with a partner or compare weekly mock results with your study group.',
  ],
  '/aptitude': [
    'Aptitude practice',
    'Solve placement questions on percentages, time and logical reasoning.',
  ],
}
for (const t of topics)
  pages['/interview-questions/' + t.id] = [
    t.label + ' interview questions',
    'Practise ' + t.label + ' with prompts, answer checklists and follow-up questions.',
  ]
for (const c of companies) pages['/company/' + c.id] = [c.name + ' interview practice', c.guide]
for (const q of questions)
  pages[practice(q.id)] = [
    q.topic + ' · ' + topics.find((t) => t.id === q.skill).label + ' practice',
    q.prompt,
  ]
