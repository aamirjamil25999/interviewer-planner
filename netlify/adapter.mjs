import serverless from 'serverless-http'

export function createHandler(production) {
  process.env.PLANNER_NETLIFY = production ? 'production' : 'preview'
  let serve
  return async (event, context) => {
    // A direct function URL and a rewritten API URL must use the same middleware.
    event.path = event.path.replace(/^\/\.netlify\/functions\/api(?=\/|$)/, '/api')
    if (/^\/library(?:\/|$)/.test(event.path)) event.path = "/api" + event.path
    if (!event.path.startsWith('/api/')) return { statusCode: 404, body: '' }
    context.callbackWaitsForEmptyEventLoop = false
    serve ??= import('../server/index.js').then(({ default: app }) => serverless(app))
    const response = await (await serve)(event, context)
    response.headers = { ...response.headers, 'X-Content-Type-Options': 'nosniff' }
    return response
  }
}
