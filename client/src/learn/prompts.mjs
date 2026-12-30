// A small exercise that remains useful before the interactive tool loads.
export const prompts = {
  aptitude: [
    '/estimate-campus-demand',
    'A bus fills 24 of 30 seats at the first stop. Half the remaining seats fill at the second. What percentage is occupied? Six seats were free and three filled, so 27 out of 30 are occupied. Explain why adding 50 percentage points to 80% would be wrong.',
  ],
  'bcom-placement': [
    '/reconcile-invoice-totals',
    'At a cash desk the opening balance is ₹900. Sales add ₹450 and a refund removes ₹120. Your expected closing balance is ₹1,230. If the drawer holds ₹1,110, check whether the refund was physically paid twice before changing the ledger. What evidence would you request?',
  ],
  'career-roadmap': [
    '/why-this-role-answer',
    'Compare two vacancies you would actually accept. Circle a task they share, such as preparing a weekly report. Build a small report from fictional records this weekend. Next week ask someone to interpret the chart without your help and note what needs a clearer label.',
  ],
  'cgpa-calculator': [
    '/failed-subject-interview',
    'A four-credit course earns 8 grade points and a two-credit course earns 5. Multiply each grade by its credits before adding. The result is 42 points across six credits, or 7.0. Averaging 8 and 5 directly would give equal weight to unequal courses.',
  ],
  'coding-practice': [
    '/binary-search-first-slot',
    'Find the earliest available interview at or after 10 am in a sorted schedule. Include two slots at 10 and one at 11. A solution that returns the second 10 found a valid time but missed the earliest index. Add that case to your tests before coding.',
  ],
  'company-simulator': [
    '/team-credit-interview',
    'Prepare one project story for two audiences. For a recruiter, explain who struggled with the old form and what changed. For an engineering panel, trace one submission from input to storage. Keep the outcome identical and vary the detail you use to support it.',
  ],
  'conversation-lab': [
    '/support-handoff-interview',
    'A caller says their receipt is missing. Begin with a short acknowledgement, then ask whether the payment shows as completed or pending. These answers lead to different next steps. Record your reply and listen for any promise you could not personally keep.',
  ],
  'cover-letter-generator': [
    '/why-this-role-answer',
    'A job advert asks you to test mobile forms. Replace “I am a detail-oriented fresher” with a check someone could repeat. For example, “I entered 4 May on three phones. One confirmation screen showed 5 April, so I attached both dates to the bug report.” Before sending your letter, replace the sample with a test you actually ran. If someone else fixed the issue, explain how you checked their fix.',
  ],
  'dsa-sheet': [
    '/sliding-window-interview',
    'Pick a solved array problem. Hide your code and write down what remains true after every iteration. For a running maximum, it should be the largest value seen so far. Try an all-negative array to see why an initial maximum of zero can break the method.',
  ],
  'github-review': [
    '/team-credit-interview',
    'Open a project README as if you had never cloned the repository. Find the required runtime, first command and expected screen. If a sample configuration is needed, provide harmless placeholders. Ask a classmate to reproduce a single feature using only the instructions you wrote.',
  ],
  opportunities: [
    '/why-this-role-answer',
    'For one vacancy, record the source, closing date, location and one required skill. Check those details on the employer’s own careers page. Choose a project that proves the skill and write one sentence connecting your work to the responsibilities in the listing.',
  ],
  'placement-papers': [
    '/mock-interview-review',
    'Attempt five questions without notes. Mark each miss as a reading error, a missing concept or a time problem. For a reading error, underline the condition you skipped. For a missing concept, solve a smaller version before repeating the original question tomorrow.',
  ],
  'placement-test': [
    '/estimate-campus-demand',
    'Plan a twelve-minute round with eight questions. Reserve two minutes for review. That leaves 75 seconds per question on average. Decide when to skip a slow calculation and first check whether the actual test allows you to revisit a question after moving on.',
  ],
  'prep-coach': [
    '/mock-interview-review',
    'Bring a specific answer to your next practice session. Replace “I improved the app” with a description of one screen, the symptom you observed and the change you tried. Ask for a follow-up about the check you used to decide whether the change worked.',
  ],
  'project-lab': [
    '/double-booking-interview',
    'Build a booking demo with one available seat. Write down what a successful submission should display and how a second applicant should be informed. Test both requests close together. Check the saved booking as well as the confirmation screens before reporting success.',
  ],
  'project-market': [
    '/pagination-interview',
    'Scope a job board to one useful action, finding a recent opening by location. Begin with six fictional vacancies and a three-item page. Add one more while browsing and see whether a result repeats. That edge case can become the strongest part of your demo.',
  ],
  'quiz-battle': [
    '/queue-two-stacks',
    'Invite a partner to predict which ticket a help desk serves next. Add A and B, serve one ticket, add C and ask for the next name. Score a point for B and a second for explaining why the newest ticket must wait.',
  ],
  'resume-builder': [
    '/team-credit-interview',
    'Replace “worked on an e-commerce site” with the feature you can demonstrate. For example, “Built product filters and added a reset option when a search returns no items.” Keep the line only if you can open the app and reproduce that exact behaviour.',
  ],
  'resume-checker': [
    '/why-this-role-answer',
    'Take a requirement such as “analyse customer feedback”. Highlight the sentence in your résumé that demonstrates it. A project describing how you grouped survey responses and chose the top complaint provides stronger evidence than repeating the job description in a skills list.',
  ],
  'resume-interview': [
    '/team-credit-interview',
    'Point to a single verb on your résumé and ask a partner to challenge it. If you wrote “led”, describe a decision you coordinated, an alternative someone proposed and how you reached agreement. If you only implemented a decision, use the more precise verb.',
  ],
  'review-code': [
    '/python-mutable-default',
    'Review a helper that appends a tag to a list. Call it twice without providing a list and check whether the second result contains the first tag. If it does, explain the lifetime of the shared object and propose a test for independent calls.',
  ],
  'salary-calculator': [
    '/reconcile-invoice-totals',
    'A fictional package includes ₹480,000 fixed annual gross pay and a ₹60,000 performance bonus. Fixed monthly gross is ₹40,000 before deductions. Dividing the whole package by twelve assumes the bonus is earned and spread across months. Ask when and how the variable part is paid.',
  ],
  speaking: [
    '/mock-interview-review',
    'Practise explaining one bug in three sentences. Start with what a user saw, follow with the change you made and finish with a repeatable check. Pause between sentences. On playback, see if the listener can identify your contribution without needing to see your screen.',
  ],
  'star-answer-builder': [
    '/conflicting-deadlines-interview',
    'Your club had two urgent requests and one volunteer. Use the first sentence for the situation and the second for your responsibility. Spend the most time on the trade-off you made. End with what was delivered and who confirmed it, even if one request slipped.',
  ],
  'tcs-nqt-mock-test': [
    '/estimate-campus-demand',
    'Try this independent warm-up before the timer. A team handles 18 forms in 12 minutes at a steady rate. At the same rate, 30 forms take 20 minutes. Explain why dividing by forms per minute gives time. Check the actual exam instructions separately.',
  ],
  'weekly-coding-contest': [
    '/binary-search-first-slot',
    'Before submitting, run your solution against an empty input if allowed, a single value and a repeated value. For a first-match search, write down the expected index before running the code. Save one failed example for your next practice session and explain the boundary error.',
  ],
}
