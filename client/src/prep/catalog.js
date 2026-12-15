import { topicMeta } from '../roadmaps/meta.mjs'
import { worked } from './worked.js'
import { hrBank, extraExamplesHi } from './hrBank.js'
import { technicalBank } from './technicalBank.js'
import { traces } from './traces.js'
import { heading, intro } from '../search.js'
import { companies } from './options.js'
import { routes } from '../student/routes.js'
export { companies }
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
const firstRound = prompts.map(([id, topic, prompt, hi, mix, criteria, example]) => ({
  id,
  topic,
  prompt,
  hi,
  mix,
  example,
  exampleHi: extraExamplesHi[id],
  skill: 'hr',
  levels: ['beginner'],
  concepts: criteria.map((rule) => {
    const [label, words, fix] = rule.split('|')
    return { label, aliases: words.split(','), fix }
  }),
}))
export const hr = [...firstRound, ...hrBank]
export const questions = [
  ...firstRound,
  ...traces,
  ...BANK.map((q) => ({
    ...q,
    example: q.example || worked[q.id],
    prompt: q.prompts[0]
      .replace(/\b(a|the|one) \{domain\}/gi, '$1 shopping app')
      .replaceAll('{domain}', 'a shopping app')
      .replace('every a shopping app', 'every shopping app')
      .replace(/^a shopping app/, 'A shopping app'),
  })),
  ...hrBank,
  ...technicalBank,
]
export const topics = [{ id: 'hr', label: 'HR' }, ...SKILL_LIST]
const lookup = new Map(questions.map((q) => [q.id, q]))
export const findQuestion = (id) => lookup.get(id)
export const practice = (id) => '/practice/' + id
export const pages = {
  '/': [heading, intro],
  '/interview-questions': [
    'Interview questions and answers by topic',
    'Explore ' +
      questions.length +
      ' HR and technical interview questions. Filter by topic, practise out loud and revisit missed points.',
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
    'Mock interview in Hindi and Hinglish',
    '50 सवालों में से पाँच का एक सेट चुनें। Practise in Hindi or Hinglish, then compare your English retry.',
  ],
  '/resume-checker': [
    'Free resume checker for freshers and ATS readability',
    'Check the reading order of a PDF or text resume, compare job keywords and practise explaining the projects behind your skills.',
  ],
  '/interview-planner': [
    'Interview planner for freshers',
    'Build a free 7, 15, 30 or 90-day interview preparation plan. Choose a role, practise one question at a time and track your mock interviews.',
  ],
  '/coding-practice': [
    'Coding playground',
    'Run 30 practice problems in Python, JavaScript, TypeScript, C or C++ basics, Lua and CoffeeScript.',
  ],
  '/interview-experiences': [
    'Interview experiences',
    'Read community notes and submit your own experience for review without displaying your username.',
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
  pages['/interview-questions/' + t.id] = topicMeta[t.id] ?? [
    t.label + ' interview questions and answers',
    'Practise ' + t.label + ' with prompts, answer checklists and follow-up questions.',
  ]
for (const skill of ['java', 'python', 'hr']) {
  const meta = pages['/interview-questions/' + skill]
  meta[0] = questions.filter((q) => q.skill === skill).length + ' ' + meta[0]
  if (skill === 'hr')
    meta[1] =
      'Practise HR questions in Hindi, Hinglish or English. Compare sample answers, identify evidence and prepare for follow-ups.'
}
for (const c of companies) pages['/company/' + c.id] = [c.name + ' interview practice', c.guide]
for (const q of questions)
  pages[practice(q.id)] = [
    q.topic + ' · ' + topics.find((t) => t.id === q.skill).label + ' practice',
    q.prompt,
  ]

for (const [slug, meta] of Object.entries(routes)) pages['/' + slug] = meta
