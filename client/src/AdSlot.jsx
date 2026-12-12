import { candidates } from '../publishing.js'
// Inert landmark for a future consent-aware integration. No vendor scripts, cookies or requests.
export default function AdSlot({ slug }) {
  return candidates.has(slug) ? <template data-placement="editorial-break" /> : null
}
