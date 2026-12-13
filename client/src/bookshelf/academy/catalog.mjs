import { core } from './core.mjs'
import { guided } from './guided.mjs'
import { dsa } from './dsa.mjs'
import { keyOf, paths } from './tracks.mjs'
const bank = [...core, ...dsa, ...guided]
export const chapters = Object.keys(paths).flatMap((track) => bank.filter((c) => c.track === track))
export const index = chapters.map(({ track, slug, title }) => ({ track, slug, title }))
export const allKeys = new Set(chapters.map(keyOf))
