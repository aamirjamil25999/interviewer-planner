export const hosted = Boolean(process.env.VERCEL || process.env.PLANNER_NETLIFY)
export function isPreview(env = process.env) {
  return env.VERCEL_ENV === 'preview' || env.PLANNER_NETLIFY === 'preview'
}
