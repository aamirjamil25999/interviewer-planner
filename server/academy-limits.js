// The server validates sync payloads without loading browser code or the question bank.
export const capacityByTrack = new Map(Object.entries({
  javascript: 10, python: 10, sql: 10, dsa: 20, 'html-css': 6, react: 8,
  java: 10, cpp: 10, typescript: 6, nodejs: 6, git: 4, debugging: 3,
}))
export const lessonCount = [...capacityByTrack.values()].reduce((total, n) => total + n, 0)
export const exerciseCount = lessonCount * 10
export const trackCount = capacityByTrack.size
export const legacyLabs = 55
export const maxAcademyScore = exerciseCount + legacyLabs
