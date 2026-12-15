// Only static, individually reviewed articles may ever be nominated for an ad.
export const candidates = new Set([
  'react-interview-questions',
  'java-interview-questions',
  'internship-preparation',
])
export function publishing(env) {
  const preview = env.VERCEL_ENV === 'preview' || env.SITE_ENV === 'preview'
  const production =
    !preview && (env.VERCEL_ENV === 'production' || (!env.VERCEL_ENV && env.SITE_ENV === 'production'))
  const host = env.SITE_URL || env.VERCEL_PROJECT_PRODUCTION_URL || env.VERCEL_URL
  const url = host ? new URL(host.includes('://') ? host : 'https://' + host) : null
  const base = url?.origin || ''
  const custom =
    env.SITE_URL &&
    url?.protocol === 'https:' &&
    !url.hostname.endsWith('.vercel.app') &&
    url.hostname !== 'localhost' &&
    url.hostname.includes('.')
  const client = env.ADSENSE_CLIENT || ''
  const canVerify =
    production &&
    custom &&
    env.COMMERCIAL_HOSTING_CONFIRMED === 'yes' &&
    /^ca-pub-(?!0{16}$)\d{16}$/.test(client)
  const google =
    production && custom && /^[\w-]{10,256}$/.test(env.GOOGLE_SITE_VERIFICATION || '')
      ? env.GOOGLE_SITE_VERIFICATION
      : ''
  return {
    base,
    preview,
    google,
    client: canVerify ? client : '',
    adsTxt: canVerify ? 'google.com, ' + client.slice(3) + ', DIRECT, f08c47fec0942fa0\n' : '',
  }
}
export function indexable(path) {
  return (
    ![
      '/admin',
      '/my-prep','/smart-revision','/mock-comparison','/invite-friends','/practice-plus',
      '/public-passport',
      '/placement-passport',
      '/college-league',
      '/peer-review',
      '/code-battle',
      '/plans',
      '/ambassadors',
      '/account-security',
      '/student-hub',
      '/weekly-report',
      '/revision',
      '/discussion',
      '/interview-experiences',
      '/campus',
      '/study-room',
      '/daily-challenge',
      '/interview-tomorrow',
      '/placement-challenge',
    ].includes(path) &&
    !path.startsWith('/practice/') &&
    !path.startsWith('/company/')
  )
}
