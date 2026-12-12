import { hosted } from './runtime.js'
import express from 'express'

const windows = new Map()
export function protection(app) {
  app.disable('x-powered-by')
  app.use('/api', (req, res, next) => {
    res.set({ 'Cache-Control': 'private, no-store', 'X-Content-Type-Options': 'nosniff' })
    if (['GET', 'HEAD'].includes(req.method)) return next()
    const origin = req.get('origin')
    const protocol = hosted ? 'https' : req.protocol
    if (
      (origin && origin !== protocol + '://' + req.get('host')) ||
      req.get('sec-fetch-site') === 'cross-site'
    )
      return res.status(403).json({ error: 'Use this site to submit changes.' })
    if (!req.is('application/json')) return res.status(415).json({ error: 'JSON required.' })
    const ip = (process.env.PLANNER_NETLIFY && req.get('x-nf-client-connection-ip')) ||
      (process.env.VERCEL && req.get('x-real-ip')) || req.socket.remoteAddress
    const bucket = req.path.toLowerCase().split('/')[1]
    const limit = bucket === 'auth' ? 15 : bucket === 'cv' ? 6 : 90
    const now = Date.now()
    if (windows.size >= 5000) {
      for (const [key, w] of windows) if (w.until <= now) windows.delete(key)
    }
    const key = ip + ':' + (['auth', 'cv'].includes(bucket) ? bucket : 'updates')
    const w = windows.get(key)
    if (w && w.until > now) {
      if (++w.n > limit)
        return res
          .set('Retry-After', String(Math.ceil((w.until - now) / 1000)))
          .status(429)
          .json({ error: 'Please wait a minute and retry.' })
    } else {
      if (windows.size >= 5000) return res.status(429).json({ error: 'Busy. Please retry shortly.' })
      windows.set(key, { n: 1, until: now + 60000 })
    }
    next()
  })
  app.use('/api/cv', express.json({ limit: '6mb' }))
  app.use(express.json({ limit: '160kb' }))
  return Object.fromEntries(
    ['get', 'post', 'put'].map((method) => [
      method,
      (path, action) =>
        app[method](path, (req, res, next) => Promise.resolve(action(req, res)).catch(next)),
    ]),
  )
}

export function onError(error, req, res, next) {
  if (res.headersSent) return next(error)
  const status =
    error.type === 'entity.too.large'
      ? 413
      : error.code === '23505'
        ? 409
        : error.status === 400
          ? 400
          : 500
  res
    .status(status)
    .json({
      error:
        status === 413
          ? 'Request too large.'
          : status === 409
            ? 'Already exists.'
            : status === 400
              ? 'Invalid request.'
              : 'Request failed. Please try again.',
    })
}
