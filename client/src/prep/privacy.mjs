export const preferenceKey = 'ip:activity-choice'
export function countsAllowed(prefs, choice) {
  return prefs.doNotTrack !== '1' && prefs.globalPrivacyControl !== true && choice !== 'off'
}
export const channels = [
  'search',
  'instagram',
  'youtube',
  'linkedin',
  'whatsapp',
  'telegram',
  'college',
  'reddit',
  'quora',
  'github',
]
export function sourceEvent(query, referrer) {
  const tag = new URLSearchParams(query).get('utm_source')?.toLowerCase()
  if (channels.includes(tag)) return 'source_' + tag
  try {
    const host = new URL(referrer).hostname
    if (
      [
        'google.com',
        'www.google.com',
        'www.google.co.in',
        'www.bing.com',
        'duckduckgo.com',
        'search.yahoo.com',
      ].includes(host)
    )
      return 'source_search'
    for (const site of [
      'instagram',
      'youtube',
      'linkedin',
      'whatsapp',
      'reddit',
      'quora',
      'github',
    ]) {
      if (host === site + '.com' || host.endsWith('.' + site + '.com')) return 'source_' + site
    }
    if (host === 't.me' || host === 'web.telegram.org') return 'source_telegram'
  } catch {}
  return null
}
