// Keep the root bundle independent of the courses, editors and camera.
export const groups = {
  'Prepare for a role': [
    'my-prep',
    'smart-revision',
    'mock-comparison',
    'skill-assessment',
    'placement-passport',
    'prep-coach',
    'resume-interview',
    'company-simulator',
    'virtual-interview',
    'project-market',
    'review-code',
  ],
  'Practice labs': [
    'javascript-event-loop',
    'python-visualizer',
    'sql-visualizer',
    'git-simulator',
    'regex-playground',
    'system-design-lab',
    'machine-coding',
    'dsa-patterns',
  ],
  'Placement tracks': [
    'non-it-interview',
    'english-interview-practice',
    'bca-placement',
    'btech-placement',
    'bcom-placement',
    'mba-placement',
  ],
  'Company roadmaps': [
    'tcs-preparation-plan',
    'infosys-preparation-plan',
    'amazon-preparation-plan',
    'accenture-preparation-plan',
  ],
  'Practise together': [
    'daily-interview',
    'live-contest',
    'invite-friends',
    'practice-plus',
    'code-battle',
    'college-league',
    'peer-review',
    'ambassadors',
    'plans',
  ],
}
export const launchSlugs = ['placement-studio', 'public-passport', ...Object.values(groups).flat()]
export function launchSlug(path) {
  if (/^\/u\/[a-f0-9]{24}$/.test(path)) return 'public-passport'
  return launchSlugs.includes(path.slice(1)) ? path.slice(1) : ''
}
