// Shared validation for the private editor and its standalone browser demo.
export const slugPattern = /^[a-z0-9]+(?:-[a-z0-9]+)*$/
export const limits = { title: 120, slug: 80, seo: 100, description: 220, body: 16000 }
export function validateEntry(input) {
  const entry = {}
  for (const [key, max] of Object.entries(limits)) {
    const value = input?.[key]
    if (
      typeof value !== 'string' ||
      value.trim().length > max ||
      /[\x00-\x08\x0b\x0c\x0e-\x1f]/.test(value)
    )
      throw new Error('Check the ' + key + ' field.')
    entry[key] = value.trim()
  }
  if (!['article', 'question'].includes(input.kind))
    throw new Error('Choose an article or question.')
  if (!slugPattern.test(entry.slug))
    throw new Error('Use lowercase letters, numbers and single dashes in the URL.')
  if (!entry.title) throw new Error('Enter a title or question.')
  if (!['save', 'publish', 'unpublish'].includes(input.action)) throw new Error('Unknown action.')
  if (input.action === 'publish' && (!entry.description || !entry.seo || entry.body.length < 120))
    throw new Error(
      'Publishing needs an SEO title, a description and at least 120 characters of original writing.',
    )
  return { ...entry, kind: input.kind }
}
export function paragraphs(body) {
  return body
    .split(/\n\s*\n/)
    .map((s) => s.trim())
    .filter(Boolean)
    .map((s) => [s.startsWith('## ') ? 'h2' : 'p', s.replace(/^## /, '')])
}
