// Independent practice scenarios, not employer interview transcripts.
export const guides = {
  'tcs-interview-questions': [
    'TCS interview questions for freshers',
    'Connect a project walkthrough to a database decision and an edge case.',
    'explain-your-project',
    [
      [
        'How would you stop two people from booking the last seat?',
        'First describe the rule. A seat belongs to one confirmed booking for a given show. A check in the interface alone leaves a gap between reading and saving. Put a unique constraint on the show and seat together. Attempt the booking inside a transaction and show a helpful message if another booking wins.',
      ],
      [
        'What would you test?',
        'Start with one booking, then run two attempts for the same seat. Expect one confirmation and one clear failure. Repeat with the same seat number in a different show. Both shows should be bookable.',
      ],
      [
        'How do I explain my own contribution?',
        'Name one part you owned. For example, “My teammate made the seat map. I designed the booking table and wrote the simultaneous request test.” Replace the example with work you actually did.',
      ],
    ],
  ],
  'infosys-interview-questions': [
    'Infosys interview questions for freshers',
    'Design a small library system and explain the choices behind your classes.',
    'oop-encap',
    [
      [
        'Should a book and a copy be separate objects?',
        'A book describes a title and its author. A copy has its own barcode and loan status. A loan links a member to a particular copy and has a due date. This distinction lets one person borrow a copy while another copy stays on the shelf.',
      ],
      [
        'Where would you enforce a borrowing limit?',
        'Call one checkout operation that checks the active loan count and availability, then creates the loan together. Explain why a public setter for the count could leave the system inconsistent.',
      ],
      [
        'How would you prove that returns work?',
        'Walk through the return of a borrowed copy, a repeated return and a return with a missing barcode. Only the first operation should reduce the active loan count.',
      ],
    ],
  ],
  'react-interview-questions': [
    'React interview questions and answers',
    'Review state, list identity and effects with one searchable shopping list.',
    'react-keys',
    [
      [
        'Why does a checked item change when I sort the list?',
        'Using the array index as a key can associate local row state with a different item after sorting. Choose an ID that stays with the item. Check one row, reverse the order, and confirm the same ID remains checked.',
      ],
      [
        'Should the filtered list be state?',
        'Keep the full list and the search term as inputs. Derive matching items during render so a second copy cannot fall out of date. Measure before memoizing an expensive filter.',
      ],
      [
        'What if two searches finish out of order?',
        'When the query changes, cancel the previous request or ignore its late response in effect cleanup. Include a loading state and a useful empty result. Test with a slow first request and a fast second one.',
      ],
    ],
  ],
  'java-interview-questions': [
    'Java interview questions and answers',
    'Practise collections, equality and exceptions with a student registry.',
    'java-map',
    [
      [
        'Why use a map for a registry?',
        'A map keyed by enrollment ID supports direct lookup. With well-distributed hashes, typical HashMap lookup is constant time. A list is simpler when the only task is displaying every student in order.',
      ],
      [
        'Why does a lookup sometimes fail with a custom key?',
        'Equal keys must give equal hash codes. If a field used by equals and hashCode changes after insertion, lookup can search a different bucket. Use an immutable identifier and test lookup using a second, equal object.',
      ],
      [
        'What should happen to an invalid row during import?',
        'Catch the specific parsing exception at the row boundary. Return the row number and a correction hint. Decide whether the whole file should fail or valid rows may be committed, and explain that decision.',
      ],
    ],
  ],
  'hr-interview-questions-for-freshers': [
    'HR interview questions for freshers',
    'Turn course work and team projects into short, credible interview answers.',
    'self-introduction',
    [
      [
        'How do I introduce myself without experience?',
        'Start with what you study, give one example of applying a skill and end with a reason for choosing the role. A lab, event or volunteer project counts when you explain your own action clearly.',
      ],
      [
        'Tell me about a disagreement.',
        'Try a concrete example. “Our group disagreed on which feature to build first. I asked three classmates to try the prototype. All three struggled to register, so we fixed registration before adding charts.” Use real details from your team.',
      ],
      [
        'What weakness should I discuss?',
        'Pick a real habit, its effect and a change you are testing. For instance, describe how late progress updates delayed a teammate and how a shared checklist helped. Be ready to describe what still needs work.',
      ],
    ],
  ],
  'bca-interview-questions': [
    'BCA interview questions and project viva',
    'Trace a login request and defend a design choice in a college application.',
    'sql-keys',
    [
      [
        'How does a form reach a database?',
        'Describe the path in order. The browser sends input to the server. The server checks the input and permissions, queries the database and returns only the fields needed to draw the page. Use your own project screen as an example.',
      ],
      [
        'What is the difference between a primary key and a foreign key?',
        'In a marks table, a unique attempt ID identifies one result. A student ID refers to the student table. A foreign key prevents a result from pointing to a student who does not exist.',
      ],
      [
        'What would you improve before the next semester?',
        'Choose a specific issue such as slow result searches. Measure a representative query, compare a suitable index and rerun the same query. Bring the observed numbers to the viva.',
      ],
    ],
  ],
  'mba-interview-questions': [
    'MBA interview questions and case practice',
    'Work through a falling sales case and explain a recommendation using evidence.',
    'why-hire',
    [
      [
        'Sales fell 10%. What do you ask first?',
        'Clarify whether sales means revenue or units and which period is being compared. Separate volume from price, then split the change by channel. A single store closing could distort an otherwise stable business.',
      ],
      [
        'How would you test a discount?',
        'Compare similar stores over the same dates and include a group without the discount. Track gross profit alongside unit sales. If an item sells for ₹100 and costs ₹70, a ₹10 discount reduces contribution from ₹30 to ₹20. You need 50% more units just to match the earlier contribution.',
      ],
      [
        'How do you present the decision?',
        'State the recommendation first. Name the strongest supporting number, one risk and a condition for stopping the trial. Finish with who owns the next action and when you would review results.',
      ],
    ],
  ],
  'internship-preparation': [
    'Internship preparation kit',
    'Choose a project, write a clear application and rehearse the first call.',
    'why-hire',
    [
      [
        'How do I choose a project?',
        'Read three descriptions for the role. Circle one recurring skill and build a small project that shows it. For an analyst internship, clean a messy sample dataset and show how one incorrect total changed after your corrections.',
      ],
      [
        'What goes into the application?',
        'Write a specific opening that connects your sample to one responsibility. Link the demo, state what you owned and explain one measurable test. Check the link in a signed-out window before sharing.',
      ],
      [
        'What should I rehearse?',
        'Prepare a 45-second introduction and a two-minute demo. Practise a follow-up about a mistake. Ask what an intern should be able to deliver in their first month. Track the deadline and the next action in your application list.',
      ],
    ],
  ],
  'semester-roadmap': [
    'Semester-wise placement roadmap',
    'Plan practice around college exams with milestones for a three or four year degree.',
    'explain-your-project',
    [
      [
        'Semesters 1 and 2 · build a foundation',
        'Pick one programming language or business tool. Solve one small task each week and explain it to a classmate. Keep the first and final versions so you can explain what improved.',
      ],
      [
        'Semesters 3 and 4 · produce evidence',
        'Build a small team project. Keep a dated record of your decisions, tests and feedback. Publish a short demo using sample data and get a peer to follow your instructions without help.',
      ],
      [
        'Semesters 5 and 6 · prepare applications',
        'Tailor a one-page resume, practise two mock rounds each week and track internship or placement applications. During exams, switch to ten-minute revision cards and reschedule the rest.',
      ],
      [
        'Semesters 7 and 8 · deepen one skill',
        'For a four-year programme, use the capstone to investigate a measurable problem. Compare two approaches, report a limitation and rehearse a project viva. Three-year students can do this in their final term.',
      ],
    ],
  ],
  'interview-cheat-sheet': [
    'Interview cheat sheet',
    'Use this concise checklist for a final revision round before a placement interview.',
    'disagreement',
    [
      [
        'Before the call',
        'Check your microphone, camera permissions, time zone and backup connection. Put your resume and the job description side by side. Mark two requirements that you can demonstrate with a specific example.',
      ],
      [
        'During a technical question',
        'Restate the requirement, try one normal input and one boundary case, then propose a simple approach. Explain the tradeoff before improving it. If you get stuck, name the missing assumption and ask a focused question.',
      ],
      [
        'During a behavioural question',
        'Spend one sentence on context, one on your responsibility and two on actions. End with a verifiable result and one lesson. Leave time to ask how the team measures success in the role.',
      ],
    ],
  ],
}
export const information = {
  about: [
    'About Interviewer Planner',
    'Free, independent preparation for students and first-time applicants.',
    [
      [
        'How practice works',
        'Our original exercises combine written guides, short quizzes and practice interviews. Automated feedback checks expected points and phrases. It can miss correct wording and cannot predict hiring decisions.',
      ],
      [
        'Editorial standards',
        'Company names identify practice topics. We write independent exercises and have no employer affiliation. We link to official sources for opportunities and past papers. Submitted experiences are reviewed before publication.',
      ],
    ],
  ],
  privacy: [
    'Privacy and cookies',
    'What is stored while you practise and how to control it.',
    [
      [
        'In this browser',
        'A public offline guide pack may be cached after you visit the student hub. Appearance, activity, bookmarks, study plans, application entries and scores can remain in this browser profile. They may be visible to others who share it. Clear this site’s storage to remove local history. Guest setup and temporary preview mocks use tab storage. Browser exports stay on your device unless you share them.',
      ],
      [
        'Accounts and interviews',
        'We use session and guest cookies for access. The server can store your email, password hash, profile, CV text, interview answers, feedback and community activity. Uploaded PDFs go to the server for text extraction. Guest interviews in the temporary preview run in your tab. Use sample data and avoid sensitive personal details. Logging out ends your session. Clearing your browser does not delete server records.',
      ],
      [
        'Other services',
        'Hosting and database providers process requests and records. Anonymous event totals measure practice activity. Speech recognition may send audio to your browser provider. Camera recordings stay in the tab. GitHub review sends the supplied public username to GitHub. Email delivery, if enabled, shares your address with the mail provider. Optional external AI is disabled by default.',
      ],
      [
        'Advertising',
        'This version does not load advertising scripts or set advertising cookies. If advertising is introduced, disclosures and consent controls will be updated before launch.',
      ],
      [
        'Data requests',
        'Check the contact page for a support address or request a private contact method there. Do not post private details publicly.',
      ],
    ],
  ],
  terms: [
    'Terms of use',
    'Use the tools for independent learning and honest practice.',
    [
      [
        'Practice only',
        'Scores, certificates and examples are learning aids. Confirm eligibility, deadlines and compensation with the institution or employer. A practice certificate is not a professional qualification.',
      ],
      [
        'Community rules',
        'Share only work you may publish. Keep private information, copyrighted tests, discriminatory content, spam and confidential hiring material out of posts. Moderators may reject or remove submissions.',
      ],
      [
        'Availability',
        'Save copies of important work. Browser data may be lost, temporary accounts may reset, and features may change. Do not automate abusive traffic or impersonate others.',
      ],
    ],
  ],
  contact: [
    'Contact and corrections',
    'Report a broken tool or help improve a study guide.',
    [
      [
        'Public feedback',
        'Open a GitHub issue with the page title, what you expected and what happened. For corrections, include a source that others can check.',
      ],
      [
        'Privacy',
        'GitHub issues are public. For an account enquiry, use the support address when listed or request a private contact method without posting identifying information. Never include a CV, passwords, interview answers or screenshots of personal data.',
      ],
    ],
  ],
}
export const guidePages = Object.fromEntries(
  Object.entries({ ...guides, ...information }).map(([key, [title, description]]) => [
    '/' + key,
    [title, description],
  ]),
)
