import { roadmapPages } from '../roadmaps/plans.mjs'
const page = (title, intro, lesson, example, tip) => ({ title, intro, lesson, example, tip })
export const growthPages = {
  ...roadmapPages,
  'my-prep': page(
    'My preparation',
    'Pick up your plan, revisit mistakes and choose your next interview task.',
    'Set a target role and the time available for practice. Save the plan on this device to resume later.',
    'A twenty-minute session might include twelve minutes of SQL and eight minutes explaining a query.',
    'Treat scores as practice feedback.',
  ),
  'smart-revision': page(
    'Smart revision',
    'Revisit questions that gave you trouble, then explain the fix in your own words.',
    'Start with an overdue topic. Try the problem before opening the explanation.',
    'If an array loop misses the last element, test a single element and an empty array.',
    'Return after a gap and solve it again.',
  ),
  'mock-comparison': page(
    'Compare mock interviews',
    'Compare two completed interviews, see what changed by skill and choose a specific retry.',
    'Compare the same role and difficulty whenever possible.',
    'If the score increases from 62 to 71, the delta is 9 points. Check which skills appear in both rounds.',
    'Question sets vary. Avoid drawing conclusions from a single interview.',
  ),
  'invite-friends': page(
    'Practice invitations',
    'Bring a friend to a challenge and follow your referral progress.',
    'Choose one challenge and share its invitation privately.',
    'Set aside ten minutes together for an interview and discuss your examples afterwards.',
    'Invite people who want to participate.',
  ),
  'daily-interview': page(
    'Daily interview challenge',
    'Rehearse in English or Hinglish, solve five questions and challenge a friend. Get a practice suggestion based on what you missed.',
    'Read the prompt aloud. Describe your role, the decision you took and how you checked the result. In a second attempt, give the same answer in half the time.',
    'A timetable showed two classes at once. I compared the room IDs and fixed a missing campus filter. I checked two campuses with the same room number before release. The duplicate was gone.',
    'Apna contribution aur result dono batao. Keep identifiable details out of shared results.',
  ),
  'live-contest': page(
    'Saturday interview contest',
    'Join the weekly five-minute round on Saturdays from 7 to 8 pm IST. Practise between rounds and choose whether to share your score.',
    'Before starting, budget about a minute per question. For a code trace, note the initial state, follow each change, then compare the final value to the choices.',
    'Start with two unique IDs. Four rows arrive, three with new IDs and one repeated. Keeping the first occurrence of each ID leaves five.',
    'Scores are for practice. Use the weekly round to identify one skill to revise.',
  ),
  'practice-plus': page(
    'Placement practice pack',
    'Try a timed case, review the marking guide and print a personal action sheet. Free during the pilot.',
    'First answer without notes. Then compare your reasoning to the worked solution.',
    'List the assumptions you made and write down the edge case most likely to change the answer.',
    'Share only your own practice summary.',
  ),
}
