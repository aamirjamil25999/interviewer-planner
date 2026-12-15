import { growthPages } from '../growth/pages.mjs'
import { pages as labs } from './labs/data.mjs'
import { profiles } from './tracks.mjs'
const entry = (title, intro, lesson, example, tip) => ({ title, intro, lesson, example, tip })
export const launchPages = {
  ...labs,
  ...growthPages,
  ...Object.fromEntries(
    Object.entries(profiles).map(([slug, profile]) => [
      slug,
      entry(profile.title, profile.intro, profile.lesson, profile.challenge, profile.sample),
    ]),
  ),
  'placement-studio': entry(
    'Placement studio',
    'Pick a role, test your skills and practise the parts of the interview you find difficult.',
    'Start with a short assessment. Treat the result as a map of your next practice topics. Follow a weak topic into a worked lesson, then try an unfamiliar example without hints.',
    'If you can write a JOIN but lose records, run a query with one unmatched row. Before retrying, explain what that row should look like in the result.',
    'Track the questions you can explain a week later. A single high score cannot predict selection.',
  ),
  'placement-passport': entry(
    'Your placement passport',
    'Review your skills and projects privately. Choose what to share with a recruiter or a friend.',
    'Turn a practice result into a conversation starter by pairing it with a project you can demonstrate. Use one concrete feature and one test you wrote.',
    'For a workshop booking tool, show what happens when two students request the last seat. Explain how you checked that only one booking succeeded.',
    'Keep contact details out of public links. Revoke an old link if you no longer want to share it.',
  ),
  'public-passport': entry(
    'Placement passport',
    'View a profile shared by its owner.',
    'Only the details chosen by the owner are shown.',
    'Scores describe practice activity.',
    'Contact the owner directly if the link is unavailable.',
  ),
  'skill-assessment': entry(
    '10-minute placement assessment',
    'Check your current skills under a timer. Use the topic breakdown to choose your next lesson.',
    'Work through the assessment once without notes. When reviewing, distinguish a selection error from a missing concept. For a wrong code trace, record each variable after every line.',
    'For values 2, 3 and 5, the running totals are 2, 5 and 10. Returning just 10 solves a different problem. Read whether the task asks for every prefix or the final sum.',
    'Repeat with fresh questions. A timed practice score is not a hiring decision or proctored credential.',
  ),
  'prep-coach': entry(
    'Your study plan',
    'Choose a goal and your available time. Get a seven-day plan that adapts to your recent practice.',
    'The planner pairs practice results with your role and time budget. A low score should lead to a smaller exercise, a worked example and a second attempt.',
    'For a 20-minute SQL session, spend five minutes predicting rows, ten running a join, then five explaining the missing rows aloud.',
    'Finish with a specific check. Can you explain why one customer appears twice in your result?',
  ),
  'resume-interview': entry(
    'Resume to interview questions',
    'Compare a resume with a job description, turn gaps into lessons and rehearse follow-up questions.',
    'Pick a specific responsibility from the vacancy. Look for a related example from your work, the action you took and a way to check the outcome.',
    'If a role asks for React performance, explain which component rendered too often, how you measured it and whether the user-visible delay changed.',
    'A keyword match is a reading aid. Keep skills off your resume until you can demonstrate them.',
  ),
  'company-simulator': entry(
    'Company placement simulator',
    'Rehearse a campus hiring process with a timed screening round, a practical task and interview follow-ups.',
    'Choose a practice scenario. Read the role, try the screening questions, explain a project decision and review the evidence behind each answer.',
    'If processing time drops from 40 seconds to 30, the saving is 10 divided by the original 40, or 25%. State which baseline you used.',
    'These are independent scenarios. Company names help choose practice material. Check your invitation for the actual rounds and rules.',
  ),
  'virtual-interview': entry(
    'Virtual interview room',
    'Rehearse a timed answer, record yourself privately and compare two takes on this device.',
    'Use the first take to spot missing context, pauses and vague claims. In take two, give one constraint, describe what you did and explain how you checked it.',
    'Instead of saying a report was slow, say how many rows were processed, which step you changed and how you measured the result. Use only numbers you actually have.',
    'Camera and microphone access are optional. Review your background before recording. Discard takes when you finish.',
  ),
  'project-market': entry(
    'Project briefs for freshers',
    'Choose a project, build against a brief and prove your solution with acceptance tests.',
    'Start small enough to demonstrate in five minutes. Keep one example each of a correct result, a rejected input and a failure you recovered from.',
    'A waiting list needs more than a form. Try joining twice, cancelling before the session starts and allocating a seat from an empty queue.',
    'Keep sample data fictitious. Document your own contribution before linking a repository.',
  ),
  'review-code': entry(
    'Code review practice',
    'Review a proposed change, identify the failure and write a useful comment for the author.',
    'Start with a counterexample. Describe what you expected and what actually happens. Then propose the smallest fix and a regression test.',
    'If a payment total is calculated with price || fallback, a valid zero can become a charge. Try a free item and compare the result with nullish coalescing.',
    'Describe the behaviour of the change without making assumptions about the author.',
  ),
  'college-league': entry(
    'College placement league',
    'Practise in private groups, compare weekly progress and organise short assignments.',
    'Run a first assessment, group the missed questions by concept and use the next session to practise the weakest skill.',
    'After a class struggles with percentages, set one task on reversing a discount. At the next session change the figures so students have to transfer the reasoning.',
    'Use group trends to plan revision. Small samples and practice counts are unsuitable for hiring decisions.',
  ),
  'peer-review': entry(
    'Peer interview feedback',
    'Review practice answers with your placement group and exchange constructive feedback.',
    'Focus on one observable improvement at a time. Check whether the answer attributes the candidate’s own action and gives evidence of a result.',
    'If an answer says “we fixed the delay”, ask which step the candidate changed and how the team checked it.',
    'Use fictional examples and avoid sharing names, employer data or confidential projects.',
  ),
  'code-battle': entry(
    'Two-player code battle',
    'Invite a classmate to a timed coding challenge and compare test results.',
    'Agree on how to handle empty input and duplicates before starting. Write the simplest solution you can check, then run a boundary case.',
    'For an array maximum, starting at zero fails for an array containing only negative numbers. Try a one-element array before a larger test.',
    'Treat results as friendly practice. Compare approaches after the round and keep invitation links private.',
  ),
  ambassadors: entry(
    'Run a campus placement challenge',
    'Organise a free seven-day practice group with an invitation, a daily agenda and a final report.',
    'Invite a small batch with permission. Choose one goal, use the same time limit for everyone and let students keep individual results private.',
    'Try a mock aptitude round on Monday and a different set covering the same concepts on Sunday. Compare how many students finished both rounds.',
    'Publish aggregate results only with consent. Keep the event clearly independent of the employers used as practice examples.',
  ),
  plans: entry(
    'Plans and partnerships',
    'Explore free practice, suggest a paid pilot or enquire about a college workshop.',
    'Our current tools are free to practise. We are assessing interest in additional services. Expressing interest creates no subscription or charge.',
    'A college coordinator can start with one free practice group before requesting support with a second batch.',
    'No plan includes a job, an interview invitation or a hiring guarantee.',
  ),
}
