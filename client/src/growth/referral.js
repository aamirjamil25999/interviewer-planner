// Copy attribution only when the inviter explicitly selects their own invite.
export function referralURL(path, invite = '', origin = location.origin) {
  const url = new URL(path, origin)
  if (
    url.origin !== origin ||
    ![
      '/',
      '/daily-interview',
      '/live-contest',
      '/placement-studio',
      '/skill-assessment',
      '/ambassadors',
      '/practice-plus',
    ].includes(url.pathname)
  )
    throw Error('Choose a public activity.')
  url.searchParams.delete('invite')
  if (/^[a-f0-9]{24}$/.test(invite)) url.searchParams.set('invite', invite)
  url.searchParams.set('from', 'friend')
  return url.toString()
}
