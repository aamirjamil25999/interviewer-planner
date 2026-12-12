import crypto from 'node:crypto'

import { promisify } from 'node:util'
const scrypt = promisify(crypto.scrypt)
export async function hashPassword(password, salt = crypto.randomBytes(16).toString('hex')) {
  const hash = (await scrypt(password, salt, 64)).toString('hex')
  return { salt, hash }
}

export async function checkPassword(password, salt, expectedHash) {
  const actual = Buffer.from((await hashPassword(password, salt)).hash, 'hex')
  const expected = Buffer.from(expectedHash, 'hex')
  if (actual.length !== expected.length) return false
  return crypto.timingSafeEqual(actual, expected)
}

export function sessionToken() {
  return crypto.randomBytes(32).toString('hex')
}

export function hashToken(token) {
  return crypto.createHash('sha256').update(token).digest('hex')
}
