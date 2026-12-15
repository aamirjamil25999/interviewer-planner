export const topics = {
  practice: 'Study plans and interview practice',
  account: 'Account, sign-in or privacy',
  bug: 'Report a problem',
  feedback: 'Feedback or correction',
  campus: 'College or partnership enquiry',
  other: 'Something else',
}
export function supportContext(search) {
  const query = new URLSearchParams(search)
  const post = query.get('post') || ''
  const reference = /^[0-9a-f]{8}-(?:[0-9a-f]{4}-){3}[0-9a-f]{12}$/i.test(post) ? post : ''
  const topic = query.get('topic')
  return { reference, topic: reference ? 'bug' : Object.hasOwn(topics, topic) ? topic : '' }
}
export function readablePhone(phone) {
  return phone.replace(/^(\+91)(\d{5})(\d{5})$/, '$1 $2 $3')
}
export const emailLink = (email) => 'mailto:' + encodeURIComponent(email).replace('%40', '@')
