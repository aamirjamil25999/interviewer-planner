// Home only needs the selected schedule and checks. Keep exercise data out of this entry.
export const planKey = 'ip:coach:v2'
export function currentDay() {
  try {
    const settings = JSON.parse(localStorage.getItem(planKey))
    const done = JSON.parse(localStorage.getItem('ip:sprint:v1'))?.completed
    if (!Array.isArray(settings?.order) || settings.order.length !== 7) return null
    const i = settings.order.findIndex((topic) => !done?.['study-' + settings.role + '-0-' + topic])
    return i === -1 ? null : i + 1
  } catch {
    return null
  }
}
