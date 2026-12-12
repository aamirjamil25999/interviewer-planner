import { workshops } from './workshops.js'
export const tools = {
  ...workshops,
  'study-guides': [
    'Study guides',
    'Pick a guide, work through a scenario and practise your answer.',
  ],
  'cgpa-calculator': [
    'CGPA calculator',
    'Calculate a credit-weighted average using your semester grades on a 10-point scale.',
  ],
  'salary-calculator': [
    'CTC to in-hand salary calculator',
    'Estimate fixed monthly take-home pay using the amounts on your offer letter.',
  ],
  'placement-challenge': [
    '30-day placement challenge',
    'Practise a different skill each day. Completed questions are tracked in this browser.',
  ],
  'weekly-report': [
    'Weekly progress report',
    'Review your practice over the last seven days. Print a copy or save it as PDF.',
  ],
  'quiz-battle': [
    'Quiz battle',
    'Test your fundamentals, practise English or share a round with a friend.',
  ],
  'conversation-lab': [
    'Conversation practice',
    'Rehearse group discussions and salary conversations with guided follow-ups.',
  ],
  'sql-lab': [
    '100 SQL practice questions with answers',
    'Run SQLite queries on sample tables, from filters to joins and window functions. Compare results and retry in your browser.',
  ],
  'account-security': ['Account security', 'Check email verification and manage other sessions.'],
}
export const formulas = {
  'salary-calculator': [
    'How to compare two offers',
    'Subtract the annual variable bonus and annual employer-only costs from total CTC. Divide the result by twelve and subtract the monthly deductions you expect. Do not deduct the same benefit twice.',
    'For a ₹6,00,000 package with ₹60,000 variable pay, ₹24,000 in employer costs and ₹3,000 monthly deductions, the estimate is ₹40,000 per month. Confirm actual tax, benefits and payout dates with payroll.',
  ],
  'cgpa-calculator': [
    'How semester credits affect CGPA',
    'Multiply each SGPA by the credits completed in that semester. Add the products and divide by the total credits. Enter only semesters counted under your institution’s rules.',
    'An SGPA of 8 over 20 credits and an SGPA of 9 over 30 credits give (160 + 270) / 50 = 8.60. Convert to a percentage only when your university publishes a conversion rule.',
  ],
}
