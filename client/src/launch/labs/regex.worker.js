import { findMatches } from './models.mjs'
self.onmessage = ({ data: { pattern, flags, input } }) => {
  try {
    self.postMessage(findMatches(pattern, flags, input))
  } catch (error) {
    self.postMessage({ error: error.message.slice(0, 340) })
  }
}
