// Original interview simulations. The references below document the mechanics or career guidance.
// In each example, the figures, hiring prompts and service procedures are fictional.
export const fieldGuides = {
  'bcom-excel-interview-questions': [
    'Excel interview questions for BCom freshers',
    'Reconcile a branch collections report with SUMIFS and COUNTIF. Explain a ₹650 discrepancy and decide what to check before changing the total.',
    'hr-bad-numbers',
    [
      [
        'What does one row represent?',
        'An interviewer gives you a collections export and asks for the amount collected in Pune. Before opening Excel, ask whether a row represents an invoice, a payment or an invoice line. For this exercise, the export should contain one row per receipt ID. Only rows marked Paid count towards collections.',
      ],
      [
        'Build a six-row sheet you can check by hand',
        'Put receipt ID, branch, status and amount in columns A to D. Enter these rows in order. Row 2 is C001, Pune, Paid, 1250. Row 3 is C002, Pune, Pending, 800. Row 4 is C003, Delhi, Paid, 950. Row 5 is C004, Pune, Paid, 650. Row 6 is C004, Pune, Paid, 650. Row 7 is C005, Pune, Paid, 400. Enter amounts as numbers and use currency formatting for display.',
      ],
      [
        'How much did Pune collect according to the export?',
        'Enter =SUMIFS(D2:D7,B2:B7,"Pune",C2:C7,"Paid") in an empty cell. Excel checks the branch and status on each row before adding the amount. Only rows 2, 5, 6 and 7 qualify. Their sum is ₹1,250 + ₹650 + ₹650 + ₹400 = ₹2,950. The Delhi payment and the pending Pune receipt stay out.',
      ],
      [
        'The branch reports ₹2,300. How would you investigate?',
        'The difference is ₹650. Enter =COUNTIF($A$2:$A$7,A2) in E2 and fill down. The fixed range stays in place while A2 moves to the next receipt ID. Both C004 rows show 2. Preserve the original export and compare those rows with the receipt register. If the register confirms one payment copied twice, count C004 once in a working copy. The revised total is ₹2,300.',
      ],
      [
        'Follow-up question · What if two instalments share an invoice ID?',
        '“I would first confirm which ID I checked. Two instalments on one invoice can be two separate receipts. I would compare payment references and dates, then report which rows I excluded and why.” A match on amount alone cannot establish a duplicate. If the register is unavailable, give the export total and flag the unresolved difference.',
      ],
    ],
  ],
  'manual-testing-bug-report-example': [
    'Manual testing interview with a sample bug report',
    'Turn a disappearing workshop booking into a test case. Capture the smallest repeatable steps, separate evidence from guesses and plan the retest.',
    'qa-bug',
    [
      [
        'Clarify the expected behaviour',
        'A student selects a workshop slot, opens the review page and goes back to correct a spelling mistake. The selected slot disappears. Ask whether the slot should survive edits and whether a seat has actually been reserved. For this exercise, the agreed rule is to keep an available selection through edits. A seat is reserved only on final submission.',
      ],
      [
        'Give the developer a useful title and setup',
        'Try “Editing a participant name clears the selected workshop slot on review”. Record the test build, browser version, device and starting state. In this fictional run the form is on build 42 in Chrome 130 on Windows 11. The test account has no booking. The 11 am slot is available throughout the run. Use an invented participant name in the evidence.',
      ],
      [
        'Write steps another tester can replay',
        '1. Enter the name Mira and choose the 11 am slot. 2. Select Review and confirm that 11 am appears. 3. Use Edit details, change Mira to Meera and select Review again. Expected result — Meera and 11 am both appear. Actual result — Meera appears, the slot field is blank and the form asks for a new selection. This happened on three fresh runs out of three.',
      ],
      [
        'What did you rule out?',
        'Repeat the flow with Edit details but no name change. Suppose the slot survives. Now change only the name and check whether the failure returns. Attach a short recording of those two cases and show the availability check. The contrast narrows the trigger. It cannot tell you whether the form, a saved draft or a response from the server cleared the slot.',
      ],
      [
        'How urgent is it and how will you retest?',
        'A student can reselect an available slot, so document that workaround. Ask how many people edit their details and how close the registration deadline is before proposing a release priority. On the next build repeat the failure, check an unchanged name and change the slot deliberately. Finally make the old slot unavailable in test data and confirm the form asks for a fresh choice.',
      ],
    ],
  ],
  'customer-support-mock-call': [
    'Customer support mock call for freshers',
    'Practise an upset caller scenario in English and Hinglish. Clarify the problem, choose a useful next action and write a handover another agent can use.',
    'hr-upset-user',
    [
      [
        'The caller has ten minutes before a class',
        'A learner says, “My course starts at six. I have called twice and the Join button is still missing.” In this role-play it is 5.50 pm. The support agent can check an enrolment after the usual account verification and ask the class coordinator to investigate. The agent cannot change the class list. The coordinator has given no resolution time.',
      ],
      [
        'Open with the problem the caller needs solved',
        '“I’m sorry you’ve had to call twice. You need to get into the six o’clock class. I’ll check what is showing for this session. Can you see the class title in your dashboard?” Pause for the answer. If the caller sees the course but the wrong batch, a new joining link for that batch would still take them to the wrong place.',
      ],
      [
        'Explain what you can confirm',
        'After the simulated verification, the account shows an active course and a batch change awaiting confirmation. Try “I can see your course is active. The six o’clock batch change is still pending. I’ll send the coordinator the course and session details now. Can I call you back in five minutes with an update?” Choose a follow-up you can personally meet, even if the coordinator has no answer.',
      ],
      [
        'Try the same exchange in Hinglish',
        '“Aapne pehle bhi do baar call kiya hai. Mujhe samajh aa raha hai ki class shuru hone wali hai. Course active hai, lekin chhe baje ke batch ki confirmation abhi baaki hai. Main coordinator ko abhi details bhej raha hoon. Kya main paanch minute mein dobara call karke update de sakta hoon?” Practise again using words you would normally say.',
      ],
      [
        'What goes in the handover?',
        'A useful case note might read “5.50 pm. Learner sees the course but no Join button for the 6 pm batch. Enrolment active, batch change pending. Coordinator asked to check the roster. I will call the learner back at 5.55 pm.” Add the actual case reference in the approved system. Avoid copying unnecessary account details into free text.',
      ],
      [
        'Follow-up question · What if nobody replies?',
        'Return at the agreed time. Say that confirmation is still pending and explain the next escalation available in the role-play. Ask whether the learner would like you to check for an authorised catch-up option. A recording, a refund or entry to a different batch needs confirmation. Rehearse a 60-second version with a partner who interrupts halfway through.',
      ],
    ],
  ],
  'react-debugging-interview': [
    'React debugging interview · Why did the counter drop an update?',
    'Trace two changes to a React counter inside one click. Predict the screen value, repair the handler and explain when a single update is enough.',
    'react-state',
    [
      [
        'Start with a reproducible symptom',
        'A revision app awards one point for a correct answer and another for a first-try bonus. The counter starts at 4. The student earns both points in one click, yet the screen shows 5. Give the interviewer a smaller case with a button, a counter and a single click handler. Leave the timer and score history out until the counter works.',
      ],
      [
        'Predict the result before running it',
        'Assume const [score, setScore] = useState(4). The handler calls setScore(score + 1) for the answer and calls setScore(score + 1) again for the bonus. Both expressions read the same render’s score of 4. React receives two requests to replace the value with 5. The next render therefore shows 5. A log of score inside that handler still reads 4.',
      ],
      [
        'Choose the smallest fix for the requirement',
        'If one handler knows the complete award, calculate the delta once and call setScore(previous => previous + delta). If two independent rules each add a point, each can call setScore(previous => previous + 1). React passes 4 to the first updater and 5 to the second. The final value is 6. Keep requests and analytics outside these updater functions so they only calculate the next value.',
      ],
      [
        'Follow-up question · What if the last update resets the score?',
        'Start again at 4. Queue an increment, then setScore(0), then another increment. The first updater produces 5, the replacement sets 0, and the last updater produces 1. Moving the reset to the end would leave 0. State the intended rule before you reorder calls. A user might expect a reset to discard every bonus.',
      ],
      [
        'How would you test the fix?',
        'Check three cases from 4. A wrong answer leaves 4, a correct retry gives 5, and a correct first try gives 6. Trigger a second first-try success on a different question and expect 8. These cases test the local score. If the same submission reaches a server twice, first investigate duplicate processing there. A functional updater alone cannot prevent that.',
      ],
    ],
  ],
  'sql-join-interview-questions': [
    'SQL JOIN interview questions · Fix inflated totals',
    'Use the SQL lab’s attempts and offers tables to explain why minutes double after a join. Write a query that includes students with no activity.',
    'sql-trace-fanout',
    [
      [
        'Predict the joined row count',
        'In the practice database, Asha Rai has student ID 1. Her three attempts lasted 20, 21 and 27 minutes. Two companies also sent her offers. The report should have one row per student. If you join both child tables directly on student ID, each attempt matches each offer, creating 3 × 2 = 6 rows for Asha.',
      ],
      [
        'Reproduce the inflated result',
        'SELECT COUNT(*), SUM(a.minutes) FROM attempts a JOIN offers o ON o.student_id = a.student_id WHERE a.student_id = 1',
      ],
      [
        'Why does this query return 136 minutes?',
        'Asha studied for 68 minutes. Each duration appears twice after the join, so the query returns 6 and 136. COUNT(DISTINCT a.id) repairs the attempt count. SUM(DISTINCT a.minutes) happens to return 68 for Asha, but try two independent 20-minute attempts. Their correct total is 40. Distinct durations would contribute only 20.',
      ],
      [
        'Reduce both tables to one row per student',
        'SELECT s.name, COALESCE(a.minutes, 0) AS minutes, COALESCE(o.total, 0) AS offers FROM students s LEFT JOIN (SELECT student_id, SUM(minutes) AS minutes FROM attempts GROUP BY student_id) a ON a.student_id = s.id LEFT JOIN (SELECT student_id, COUNT(*) AS total FROM offers GROUP BY student_id) o ON o.student_id = s.id ORDER BY s.id',
      ],
      [
        'Check a busy student and an inactive student',
        'The first row now reads Asha Rai, 68, 2. Each grouped table contributes at most one match per student. Starting from students and using LEFT JOIN also keeps Aman Dey, who has no attempts or offers. COALESCE displays two zeroes for him. In this dataset, missing activity means zero. Check that assumption before applying it to records with unknown values.',
      ],
      [
        'Follow-up question · What if the report needs attempt counts?',
        'Open challenge 95 in the SQL lab. Keep the two grouped joins and replace the duration sum with an attempt count. Asha should show three attempts and two offers. Check that all eight students appear. In the lab the example queries run against the same database, but the automatic check expects the exact columns and order specified by the selected challenge.',
      ],
    ],
  ],
  'resume-for-freshers-without-internship': [
    'How to write a fresher resume without an internship',
    'Turn a class assignment into a credible project entry. Practise explaining your individual contribution, evidence and limitations to a recruiter.',
    'hr-no-internship',
    [
      [
        'Start with one requirement you can demonstrate',
        'Imagine a junior operations role that asks for accurate records and clear handovers. A three-person class project tracked equipment returned to a college lab. One teammate designed the form, another prepared mock data, and you checked the return records. Use a heading such as “Lab return tracker · Coursework”. Include the term and your actual role. Keep the project distinct from paid employment.',
      ],
      [
        'Build a small evidence sheet before writing',
        'Suppose your worksheet contains 24 fictional returns. Two later entries repeat IDs already present in earlier rows. A third entry has no return date. A classmate counted all 24 rows as valid returns. You flagged three rows for review and documented how to check the originals. Your evidence is a test sheet with the flagged cells and a short handover. The sheet alone cannot establish whether any equipment went missing.',
      ],
      [
        'Replace a vague claim with a project bullet',
        '“Worked on inventory management” leaves your contribution unclear. A more useful entry for this example is “Checked 24 sample equipment returns in Excel, flagged two repeated IDs and one missing date, and wrote a review checklist for the team.” Only use numbers you can reproduce from your own work. If the counts are unavailable, describe the checks and show an anonymised example.',
      ],
      [
        'What if the recruiter asks about the result?',
        '“My teammate prepared 24 sample rows with three known problems. I flagged all three. We compared my checklist with the original test plan to confirm the result. The project stayed in the classroom.” Say this only if you actually ran that check. Finding three planted problems gives evidence about those cases. It cannot justify a claim that the system prevents every inventory error.',
      ],
      [
        'How should the rest of the resume support the claim?',
        'Place your education, project, relevant skills and any genuine volunteer responsibilities where they are easy to scan. List Excel only if you can open the sheet and walk through your checks. Tailor the first bullet to the role, remove unsupported percentages and test each portfolio link without signing in. A keyword checker can highlight missing terms. It cannot confirm an employer’s decision.',
      ],
    ],
  ],
}

export const fieldDrills = {
  'bcom-excel-interview-questions': [
    'A new receipt has a familiar amount',
    'The cleaned Pune total is ₹2,300. C006 is another ₹650 Pune receipt marked Paid. The register confirms a separate payment.',
    'What is the revised Pune total?',
    [
      '₹2,300 because ₹650 already appears',
      '₹2,950 because C006 is a separate receipt',
      '₹3,600 because C004 appeared twice',
    ],
    1,
    'A separate receipt adds ₹650 once. The original duplicate stays excluded even though the new total happens to equal the uncorrected export.',
  ],
  'manual-testing-bug-report-example': [
    'A slot becomes unavailable',
    'The defect appeared during three tests with open slots. In a new run another student takes the chosen slot before review.',
    'Which observation best distinguishes the new case?',
    [
      'Both screens have a blank field, so count four identical failures.',
      'A different student booked a seat, so close the original bug.',
      'Check whether the form explains the lost slot and lets the student choose another one.',
    ],
    2,
    'Availability changed in this run. A clear message and a new choice may be expected. Keep the three failures with available slots as separate evidence.',
  ],
  'customer-support-mock-call': [
    'Your follow-up time arrives',
    'It is 5.55 pm and the coordinator has not confirmed the batch change.',
    'What should you say now?',
    [
      '“I’m still waiting for confirmation. I can check the next support option with you now.”',
      '“You will definitely be able to join by six.”',
      '“I’ll wait for confirmation before updating you.”',
    ],
    0,
    'You can honour the update time even while the outcome is unknown. Explain what is still pending and name the next action within your authority.',
  ],
  'react-debugging-interview': [
    'Mix a replacement and an updater',
    'A click handler sees score = 4. It calls setScore(score + 2) and then setScore(n => n * 2).',
    'What does the next render show?',
    ['8', '12', '10'],
    1,
    'The replacement queues 6. The updater receives that pending value and doubles it to 12. Reversing the order would leave the replacement value of 6.',
  ],
  'sql-join-interview-questions': [
    'Two equal durations',
    'A student has two distinct 20-minute attempts and three offers. A direct join matches every attempt with every offer.',
    'What are the joined SUM(minutes), SUM(DISTINCT minutes) and true study time, in that order?',
    ['40, 20, 40', '120, 40, 40', '120, 20, 40'],
    2,
    'The join produces six copies of 20 minutes. DISTINCT keeps one duration value. Summing the two original attempts before the join preserves the correct 40 minutes.',
  ],
  'resume-for-freshers-without-internship': [
    'Choose a defensible result',
    'The equipment tracker was tested only with 24 fictional return records. No one measured the time saved.',
    'Which statement belongs on this resume?',
    [
      'Reviewed 24 sample returns and documented three rows for follow-up.',
      'Reduced processing time by 30% for the college lab.',
      'Managed all equipment returns as a lab intern.',
    ],
    0,
    'The worksheet supports the sample size and review count. A time-saving claim needs a comparison, and a classroom assignment does not establish an internship.',
  ],
}

export const fieldSources = {
  'bcom-excel-interview-questions': [
    [
      'Microsoft Excel · SUMIFS',
      'https://support.microsoft.com/en-us/excel/functions/sumifs-function',
    ],
    [
      'Microsoft Excel · COUNTIF',
      'https://support.microsoft.com/en-us/excel/get-started/use-the-countif-function-in-microsoft-excel',
    ],
  ],
  'manual-testing-bug-report-example': [
    [
      'Mozilla · Bug writing guidelines',
      'https://bugzilla.mozilla.org/page.cgi?id=bug-writing.html',
    ],
    ['Bugzilla · Filing a bug', 'https://bugzilla.readthedocs.io/en/latest/using/filing.html'],
  ],
  'customer-support-mock-call': [
    [
      'O*NET · Customer service responsibilities',
      'https://www.onetonline.org/link/summary/43-4051.00',
    ],
  ],
  'react-debugging-interview': [
    [
      'React · Queueing state updates',
      'https://react.dev/learn/queueing-a-series-of-state-updates',
    ],
    ['React · useState reference', 'https://react.dev/reference/react/useState'],
  ],
  'sql-join-interview-questions': [
    ['SQLite · Join processing', 'https://sqlite.org/lang_select.html'],
    ['SQLite · Aggregate functions', 'https://sqlite.org/lang_aggfunc.html'],
  ],
  'resume-for-freshers-without-internship': [
    [
      'MIT Career Advising · Writing about your skills',
      'https://capd.mit.edu/resources/resumes-writing-about-your-skills/',
    ],
    ['MIT Career Advising · Tailoring a resume', 'https://capd.mit.edu/resources/resumes/'],
  ],
}

export const fieldNext = {
  'bcom-excel-interview-questions': ['/excel-interview-practice', 'Practise Excel interview tasks'],
  'manual-testing-bug-report-example': [
    '/project-viva-practice',
    'Rehearse a project testing walkthrough',
  ],
  'customer-support-mock-call': ['/speaking', 'Practise speaking with a partner'],
  'react-debugging-interview': ['/project-viva-practice', 'Explain a debugging decision'],
  'sql-join-interview-questions': ['/sql-lab', 'Run the SQL examples'],
  'resume-for-freshers-without-internship': [
    '/resume-checker',
    'Review your resume against a job description',
  ],
}
