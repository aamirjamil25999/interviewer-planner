export const sample = [
  'a final-year BCA student',
  'I built an attendance tracker for our coding club',
  'I tested it with duplicate roll numbers and confirmed each student was counted once',
  'a junior developer',
]
export const sampleMix = [
  'final-year BCA student',
  'Maine coding club ke liye attendance tracker banaya',
  'Maine duplicate roll numbers daal kar check kiya ki har student ek baar hi count ho',
  'junior developer',
]
export const fields = [
  'Your current background',
  'One thing you personally did',
  'How you checked the result',
  'Role you want next',
]
export function buildIntro(parts, mix = false) {
  const [background, action, proof, role] = parts.map((value) =>
    value
      .trim()
      .replace(/[.?!।]+$/u, '')
      .trim(),
  )
  if (!background || !action || !proof || !role) return ''
  return [
    mix ? 'Main ' + background + ' hoon.' : 'I’m ' + background + '.',
    action + '.',
    proof + '.',
    mix
      ? 'Mera agla goal ' + role + ' ke role mein kaam karna hai.'
      : 'I’m looking for a role as ' + role + '.',
  ].join(' ')
}
