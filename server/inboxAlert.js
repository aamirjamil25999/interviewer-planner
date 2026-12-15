// Only a fixed notification goes to the host. Never pass the contact payload,
// visitor address, message ID, browser headers or form fields to this helper.
export async function notifyInbox(test = false, mode = process.env.PLANNER_NETLIFY, send = fetch) {
  if (mode !== 'production') return 'off'
  try {
    const response = await send('https://interviewplanner.top/', {
      method: 'POST',
      redirect: 'manual',
      headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
      body: new URLSearchParams({
        'form-name': 'inbox-alert',
        notice: test
          ? 'Test alert from InterviewPlanner'
          : 'A new request is in your private inbox',
        inbox: 'https://interviewplanner.top/admin#contact',
        time: new Date().toISOString(),
      }),
      signal: AbortSignal.timeout(3500),
    })
    return response.ok || response.status === 303 ? 'accepted' : 'failed'
  } catch {
    return 'failed'
  }
}
