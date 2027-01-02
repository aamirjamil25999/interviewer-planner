// Independent practice scenarios, not employer interview transcripts.
import { reporting } from '../contact/reporting.mjs'
import { introMeta } from '../roadmaps/meta.mjs'
import { fieldGuides } from './fieldGuides.js'
import { practiceGuides } from './interviewPaths.mjs'
export const guides = {
  ...practiceGuides,
  ...fieldGuides,
  'wipro-interview-preparation': [
    'Wipro interview preparation for freshers — QA and bug reports',
    'Practise a testing interview with a lost application receipt. Write a reproducible report and decide what to check after the fix.',
    'qa-bug',
    [
      [
        'What would you record before reporting the bug?',
        'A student sees “Application sent” but the receipt page stays blank. Record the test build, browser, account type, time and the smallest set of steps that reproduces the issue. Use a test record. Keep real student names, cookies and contact details out of screenshots.',
      ],
      [
        'How would you write the report?',
        'Try this summary. “On the mobile layout, opening a submitted application from History shows an empty receipt.” In the steps, submit a valid test application, close the confirmation, reopen History and select the same record. State the expected receipt number and the actual blank panel. Mention whether refreshing changes the result.',
      ],
      [
        'What should you check before suggesting a fix?',
        'Check whether the saved application exists and whether a receipt number was returned. If a number exists but the panel is empty, compare the page at a narrow and wide width. If the submission is missing, the student may need a recovery path. These findings change the impact you report.',
      ],
      [
        'How would you verify the change?',
        'Repeat the original steps on the affected browser. Try an application saved before the fix, an empty history and a second application with a different receipt. Confirm that each selection shows its own number and that an unavailable receipt displays a helpful message.',
      ],
    ],
  ],
  'accenture-interview-preparation': [
    'Accenture interview preparation for freshers — accessible web forms',
    'Turn a client request into testable acceptance criteria and explain how you would check the result with a keyboard.',
    'css-a11y',
    [
      [
        'How would you clarify “make our form easier”?',
        'Ask which task fails most often and how the team knows. Suppose visitors abandon a course enquiry after entering a phone number with spaces. Agree on the formats the service can accept and which contact fields are actually required before changing the interface.',
      ],
      [
        'What does a concrete acceptance criterion look like?',
        '“When I enter a supported number with spaces and submit, I receive one confirmation. When I leave a required number empty, the form identifies the missing field, keeps my other answers and lets me correct it with a keyboard.” Prepare one valid example and one invalid example for each rule.',
      ],
      [
        'How would you make the error understandable?',
        'Keep a visible label and connect the error message to the field. Mark an invalid value with aria-invalid and reference the hint with aria-describedby. Explain what is wrong in words. After a failed submission, take the visitor to an error summary with links or to the first invalid field.',
      ],
      [
        'How would you demonstrate the change to the client?',
        'Start without a mouse, tab through the form and submit one invalid value. Read the error, correct it and show that the other values remain. Submit again and check the confirmation count. Ask the client to repeat the task on the smallest supported screen.',
      ],
    ],
  ],
  'cognizant-interview-preparation': [
    'Cognizant interview preparation for freshers — API validation',
    'Walk through a campus event registration from a React form to an API and explain what happens when two students claim the last seat.',
    'ex-validation',
    [
      [
        'Why check an event choice twice?',
        'A student opens a registration form while a workshop is available. By the time they submit, registration has closed. The form can offer immediate guidance. The API must check the current event, deadline and eligibility at the time of the request.',
      ],
      [
        'What belongs in the request?',
        'For this example, send the event ID and chosen session. Read the student identity from the signed-in session on the server. Look up the event and the remaining capacity there. Return a field-specific message for a missing session and a separate response when no seat remains.',
      ],
      [
        'What happens when two students apply together?',
        'In one transaction, attempt to decrease the remaining count only if it is positive. Check that one row changed before inserting the registration. A unique student and event pair prevents duplicates. Roll the transaction back if the insert fails, otherwise a retry could consume an extra seat.',
      ],
      [
        'How would you test a lost response?',
        'Submit once, simulate a lost confirmation in a test environment and retry for the same student. Verify there is one registration and capacity decreased once. Let the student recover the existing receipt. Test a different student against the now full event as a separate case.',
      ],
    ],
  ],
  'capgemini-interview-preparation': [
    'Capgemini interview preparation for freshers — Git and teamwork',
    'Resolve a merge conflict in a grading tool and show how you would preserve the intent of two changes.',
    'git-conflict',
    [
      [
        'What caused the conflict?',
        'One teammate changed a pass rule from greater than 40 to at least 40. Another changed the same function to display “Absent” for a missing mark. Both touched the return statement. A line conflict tells you where edits overlap, but it does not tell you which requirement to keep.',
      ],
      [
        'How would you decide on the combined behavior?',
        'Read the expected outputs in both changes and confirm the boundary with the team. Missing marks should display “Absent”. A real zero should fail. A score of 40 should pass. Handle a missing mark explicitly before the numeric comparison so a zero stays a real result.',
      ],
      [
        'Which tests would you show in review?',
        'Use a small table with inputs missing, 0, 39, 40 and 41. Expect Absent, Fail, Fail, Pass and Pass. Include an unexpected value such as a negative score and agree whether input validation belongs in the grading function or the caller.',
      ],
      [
        'How do you finish the merge responsibly?',
        'After resolving the file, review the combined diff, run the focused tests and then the wider suite. Check for leftover conflict markers. Tell the reviewers how both changes survived and ask the teammate who owns the new rule to verify the boundary.',
      ],
    ],
  ],
  'self-introduction-for-interview': [
    ...introMeta,
    'self-introduction',
    [
      [
        'What should I say in the first 30 seconds?',
        'Give your current focus, one piece of evidence and the work you want to do next. Try this example aloud. “I’m Neha, a final-year commerce student. I handled registration for our college festival. I made a spreadsheet that flagged duplicate entries before we printed passes. I’d like to bring that attention to detail to an operations internship.” Replace each detail with something you can explain.',
      ],
      [
        'How do I extend my answer to a minute?',
        'Keep the same opening. Add a choice you made and a way you checked it. “At first I matched people by name. Two students shared a name, so I switched to the registration number and checked the flagged rows against the original forms. That caught a repeated entry without removing either student.” Now the interviewer has a useful follow-up about data quality.',
      ],
      [
        'What changes in a software interview?',
        'Choose a project linked to the job description. For a front-end role, try “I’m learning to build accessible forms. On our library project I fixed a search box that lost keyboard focus after a failed search. I tested it by borrowing a book without using the mouse. I’d like to work on customer-facing interfaces.” Be ready to repeat the test or sketch the change.',
      ],
      [
        'How can I start in Hinglish?',
        '“Main final-year BCA student hoon. College library ke project mein maine search form banaya. Pehle wrong book title daalne par dobara type karne ke liye mouse chahiye tha. Maine keyboard se retry karna possible banaya.” Record one take, then say the same idea in English. Keep the example that sounds most like you.',
      ],
    ],
  ],
  'how-to-explain-a-project-in-interview': [
    'How to explain your project in an interview',
    'Use a one-minute project walkthrough to explain a problem, your contribution, a design decision and a test. Try the example before your project viva.',
    'explain-your-project',
    [
      [
        'First 10 seconds — who needed a change?',
        '“Students at our college could book a lab twice for the same hour. We built a calendar so that two clubs could see which slots were still available.” Start with the person affected. Mention the tools after the interviewer understands the problem.',
      ],
      [
        'Next 20 seconds — what did you own?',
        '“A teammate built the calendar. I wrote the endpoint that saves a booking. The button could get out of date if two people opened the same empty slot, so I checked the final booking in the database.” Point to a decision you personally made, even if your contribution was a test or an interface.',
      ],
      [
        'Next 15 seconds — why this approach?',
        '“Our lab only takes fixed one-hour slots. I made the room and start time unique together so that only one booking could be saved. If the second request failed, the page offered another time.” Name the assumption. Two different start times can still overlap if bookings have variable lengths.',
      ],
      [
        'Last 15 seconds — what evidence do you have?',
        '“I sent two requests for the same room and hour. One succeeded and the other got a conflict. I checked the table for a single row. I then booked a different room at the same time and both bookings remained.” Use your real test results. A reproducible demonstration is useful even without usage statistics.',
      ],
    ],
  ],
  'sql-interview-questions-for-freshers': [
    'SQL interview questions for freshers with examples',
    'Work through a LEFT JOIN, COUNT, WHERE and HAVING using two students and three applications. Predict the output before you write the query.',
    'sql-join',
    [
      [
        'What does a LEFT JOIN keep?',
        'Imagine students with IDs 1 and 2. Student 1 submitted two applications and started one draft. Student 2 has no applications. An INNER JOIN on student ID produces three rows. A LEFT JOIN from students produces four rows because it also keeps student 2 with NULL values in the application columns.',
      ],
      [
        'How do I count applications including zero?',
        'Try SELECT s.id, COUNT(a.id) FROM students s LEFT JOIN applications a ON a.student_id = s.id GROUP BY s.id. If each application has a non-null ID, the counts are 3 and 0. COUNT(*) counts the unmatched row as well, so it would show 3 and 1.',
      ],
      [
        'Where does the submitted status filter go?',
        "Add AND a.status = 'submitted' to the join condition. The join now matches two submitted applications for student 1 and keeps student 2 with zero. Putting the same condition in WHERE removes the unmatched row because its status is NULL.",
      ],
      [
        'When would you use HAVING?',
        'To return only students with at least two submitted applications, keep the status test in the join and add HAVING COUNT(a.id) >= 2 after GROUP BY s.id. Only student 1 remains. Explain the difference between limiting the rows that enter a group and filtering the count that comes out.',
      ],
    ],
  ],
  'behavioral-interview-questions': [
    'Behavioral interview questions with STAR answers',
    'Prepare for questions about conflict, mistakes and deadlines using a college team example. Practise follow-ups that test what you actually did.',
    'disagreement',
    [
      [
        'Tell me about a time you disagreed with a teammate.',
        '“We had two days to finish a campus map. One teammate wanted to add photos. I wanted to fix our directions. I was responsible for making sure visitors could reach the auditorium.” These opening lines cover the situation and your task. Keep them brief so you have time to describe what happened next.',
      ],
      [
        'What did you do to resolve the disagreement?',
        '“I asked two classmates to find the auditorium with our map. Both walked to the back gate because we had marked the building centre. My teammate suggested putting a photo of the entrance next to the pin. I moved the pin and added that photo.” The action shows how you listened and changed your proposal.',
      ],
      [
        'How do you describe the result without exaggerating?',
        '“We asked two new visitors to try the route. Both reached the entrance on their first attempt. We only tested one building, so I suggested testing the other pins before publishing.” Keep the scope of your conclusion as small as the test. Be ready to explain what you would measure with more time.',
      ],
      [
        'What if the interviewer asks about a mistake?',
        'Use the same project from a different angle. “I marked buildings using coordinates from a list and assumed those points were entrances. After the walk test I added a field for the public entrance and a check before approving each pin.” Do a second take and remove every sentence that shifts responsibility to a teammate.',
      ],
    ],
  ],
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
    'React interview guide on state, keys and effects',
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
    'Java interview guide on collections and exceptions',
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
    'About InterviewPlanner.top',
    'Free, independent preparation for students and first-time applicants.',
    [
      [
        'Founder and mission',
        'Aamir Jamil founded InterviewPlanner.top to give students and first-time applicants a free place to rehearse before a real interview. Start with one question, explain a decision in your own words and compare it with a worked answer. You can practise in English or Hinglish without buying a course.',
      ],
      [
        'About the founder',
        'Aamir Jamil is an AI and machine learning engineer based in Delhi, India. He holds a Master of Computer Applications (MCA) and has about six years of software experience. Before moving into AI and machine learning he worked as a senior backend engineer. He started InterviewPlanner.top as his own product to guide students and working professionals through interview preparation.',
        [['Aamir Jamil on LinkedIn', 'https://www.linkedin.com/in/aamir-jamil-4266401b5/']],
      ],
      [
        'Who writes the guides?',
        'Aamir Jamil publishes the worked cases under InterviewPlanner.top. We use AI assistance to draft fictional examples and explain their reasoning. Aamir Jamil runs the site and receives correction requests through Contact. Include the guide title and the step you want checked. Publication dates show when a case first appeared, and updates reflect edits to the case.',
      ],
      [
        'Corrections and review policy',
        'We distinguish fictional exercises from student accounts. Company guides link to official sources where available. A sample answer is a way to practise, never a promise that an employer will ask that question. For a correction, use Contact with the page URL, the disputed step and a source or reproducible example. We check the report against the example or original source and update or remove inaccurate guidance.',
      ],
      [
        'How practice works',
        'Our original exercises combine written guides, short quizzes and practice interviews. Automated feedback checks expected points and phrases. It can miss correct wording and cannot predict hiring decisions.',
      ],
      [
        'How the examples are prepared',
        'InterviewPlanner.top uses AI-assisted drafting for some study material. The worked scenarios use fictional data. Automated tests check the exercise results and links in our build. Sources are listed where they help you verify a method or a hiring notice. A reference check does not imply expert endorsement. Report a correction with the page name and a reproducible example through Contact.',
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
        'The homepage and selected study pages can cache a public offline pack of questions and worked examples. Offline mode does not cache account pages or API responses. Appearance, activity, bookmarks, study plans, application entries and scores can remain in this browser profile. They may be visible to others who share it. Clear this site’s storage to remove local history. Guest setup and temporary preview mocks use tab storage. Browser exports stay on your device unless you share them.',
      ],
      [
        'Accounts and interviews',
        'We use session and guest cookies for access. The server can store your email, password hash, profile, CV text, interview answers, feedback and community activity. Uploaded PDFs go to the server for text extraction. Guest interviews in the temporary preview run in your tab. Use sample data and avoid sensitive personal details. Logging out ends your session. Clearing your browser does not delete server records.',
      ],
      [
        'Interview experiences and search',
        'Your submission stays linked to your account internally. If you opt in to a public search page, an approved experience can appear in the public library, sitemap and search engines. Leave out identifying details, confidential questions and contact information. To withdraw a pending or published experience, sign in and open Interview experiences, then My submissions and Withdraw. This removes the experience and its comments from public view. Internal records remain and search engines may retain cached copies. Use Contact to request deletion of stored data. Discussion posts and comments do not get separate search pages.',
      ],
      [
        'Campus coding contest',
        'Contest code runs in your browser. If you share a result, we store the score, week and alias with your membership. The private group sees your alias and current weekly score. You can remove it from the contest page or leave the group. A new shared week replaces the previous score. Sharing via WhatsApp opens the selected link and message in that service.',
      ],
      [
        'Practice history and sharing',
        'If you enable saving, daily challenge scores, missed categories, dates and readiness checklist choices stay in this browser. Clear progress in the relevant tool. Sharing a result may send a score, date and public question link to the destination you choose. Treat shared links and downloaded cards as public. Placement dates are stored on this device. Exporting a calendar file includes role titles and dates.',
      ],
      [
        'Optional activity counts',
        'We count actions such as checking an answer and downloading a workbook. We also count active browsers once per UTC day and returns seven days after the first completed study session. The dates used for these counts stay in this browser. Clearing site storage can reset them. We may count a recognised arrival channel such as search or LinkedIn. The counter sends an event name without your answers, account ID, referring URL or campaign details.',
      ],
      [
        'How to turn off counts',
        'Use Privacy choices on this page to stop future activity counts in this browser. This also clears the dates used for counting and leaves your study progress alone. We respect Do Not Track and Global Privacy Control. These choices do not change the hosting provider’s server logs or erase earlier totals.',
      ],
      [
        'Other services',
        'Our hosting and database providers process site requests and records. Speech recognition may send audio to your browser provider. Camera recordings stay in the tab. GitHub review sends the supplied public username to GitHub. Email delivery, if enabled, shares your address with the mail provider. External AI is disabled by default.',
      ],
      [
        'Placement studio and recordings',
        'The coach, practice projects and local course history use this browser. Interview text stays in the tab unless you continue into the separate full mock setup. The virtual room records only after you choose to start. Recordings stay in memory until discarded or you leave the page. Files you download remain on your device. On a shared device use separate browser profiles.',
      ],
      [
        'Profiles and assessments',
        'Guests practise locally. A signed-in timed assessment stores an active attempt and the most recent result on the server. A passport is private unless you choose to publish. Anyone with its link can see the shared snapshot. Revoking disables the link, but downloaded or saved copies may remain. Optional Bookshelf sync merges completions and activity counts. Code drafts, personal notes and written interviews are excluded.',
      ],
      [
        'League and peer practice',
        'Campus members use aliases. Group assignments and results are stored on the server. Weekly league comparisons use opt-in group totals. A code battle shares a practice result with the other participant, without uploading your code. Peer review shares selected practice phrases and structured feedback with group members. Do not share invite codes publicly.',
      ],
      [
        'Study plans and practice',
        'Saving a plan keeps the role, minutes and topic IDs in this browser. The skills analyser extracts keywords locally. Moving excerpts to a full mock can send them to the server when you begin. Mock comparisons use local scores or your signed-in results. Daily interview answers and case notes stay in the current tab.',
      ],
      [
        'Saturday contest and referrals',
        'The server stores the most recent weekly attempt on your account. If you publish, a generated alias and score are visible on the weekly board. You can withdraw while the board is current. A personal invite code links the referring account and the new account at signup. Referral progress shows counts. Sharing opens the platform you choose and can send the invitation text and link to that platform.',
      ],
      [
        'Private support messages',
        'When you use Contact, we store your name, reply email, topic and message. Reporting a post can also include its ID. Only site administrators can view the inbox. A separate Netlify email notification signals a new request and its time. The alert contains no sender details or message text. We use these details to respond and handle your request. Messages expire after 90 days and are removed on the next valid submission or inbox visit. For a privacy request, choose the account topic. Avoid sharing passwords, verification codes and private documents.',
      ],
      [
        'Pilot enquiries',
        'Registering interest saves the selected plan and request date with your account. Administrators can see your email to follow up on that request. Withdraw from the plans page to remove the request. No payment is collected.',
      ],
      [
        'Advertising and Google AdSense',
        'Our public study pages include Google AdSense code. We publish an ads.txt file to identify the authorised seller. If ads are served, Google and other vendors may use cookies to select ads based on your visits to this site and other websites.',
        [['How Google uses information on partner sites', 'https://policies.google.com/technologies/partner-sites?hl=en']],
      ],
      [
        'Personalised ad settings',
        'The activity setting on this page controls our own usage counts only. It does not change your advertising preferences. You can manage personalised Google ads in My Ad Center. The link opens Google when you follow it.',
        [['Manage personalised Google ads', 'https://myadcenter.google.com/']],
      ],
      [
        'Data requests',
        'To ask about your data or request deletion, choose the account and privacy topic in our private contact form. Tell us which feature you used and what you want us to check. Leave out passwords, one-time codes and private attachments.',
        [['Send a privacy request', '/contact?topic=account']],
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
        'Using sample answers in an interview',
        'Treat the examples as practice situations. When you discuss a real project, describe the work you actually did, who else contributed and what you can demonstrate. Replace sample figures with measurements you can explain. If you have only tested a prototype, describe that test and its limits.',
      ],
      [
        'Sharing a question safely',
        'If you want help with a hiring exercise, write a fresh example using fictional inputs. For example, explain a scheduling problem using an imaginary classroom timetable. Remove employer names, private links, candidate details and any code you do not have permission to publish. Report a concern through Contact us without reposting the material.',
      ],
      [
        'Availability',
        'Save copies of important work. Browser data may be lost, temporary accounts may reset, and features may change. Do not automate abusive traffic or impersonate others.',
      ],
    ],
  ],
  contact: [
    'Contact InterviewPlanner',
    'Get help with interview practice, account access or college events. Send a private message in English or Hinglish.',
    [
      [
        'Contact support',
        'Choose a topic, add your name and a reply email, and describe what you need. For a broken tool, include the page title and what happened. For a correction, add a source we can check. Enable JavaScript to open the form and see the current phone and email.',
      ],
      [
        'Privacy',
        'Messages go to the private admin inbox and expire after 90 days. Only include what is needed to help you. Leave out your password, verification codes, CV and private interview answers.',
      ],
      ...reporting.map(([heading, text]) => [heading, text]),
    ],
  ],
}
export const guidePages = Object.fromEntries(
  Object.entries({ ...guides, ...information }).map(([key, [title, description]]) => [
    '/' + key,
    [title, description],
  ]),
)
