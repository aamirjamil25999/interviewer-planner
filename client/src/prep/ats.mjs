// Text-only signals. Scores and evidence belong to the existing résumé review.
export function atsScan(text) {
  const lines = text
    .split(/\r?\n/)
    .map((s) => s.trim())
    .filter(Boolean)
  const sections = [
    ['Education', /^(education|qualifications?|academics?|training|certifications?)\b/i],
    ['Skills', /^(skills|technical skills|tools|technologies|core competencies)\b/i],
    [
      'Projects or experience',
      /^(projects?|academic projects|personal projects|work experience|professional experience|experience|internships?|employment)\b/i,
    ],
  ]
  const headings = sections.map(([label, rule]) => [
    label,
    lines.findIndex((line) => rule.test(line)) + 1,
  ])
  const issues = []
  if (lines.length === 1)
    issues.push('Only one line was extracted. Check that headings and dates are on separate lines.')
  if (lines.some((line) => /\uFFFD|[\uE000-\uF8FF]/u.test(line)))
    issues.push(
      'Some symbols did not convert to ordinary text. Replace icon fonts with text labels and try the export again.',
    )
  if (lines.some((line) => /\t| {5,}/.test(line)))
    issues.push('Wide gaps can mix two columns in a text export. Check the reading order below.')
  if (lines.some((line) => /(?:\b[A-Z] ){4}[A-Z]\b/i.test(line)))
    issues.push('A heading may have spaces between letters. Try writing it as one word.')
  if (lines.some((line) => /^(?:•|-|\*)$/.test(line)))
    issues.push('A bullet appears on a line by itself. Confirm the next line belongs to that item.')
  return { headings, issues, lines }
}
