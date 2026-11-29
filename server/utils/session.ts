import { createHmac, timingSafeEqual } from 'node:crypto'

const SESSION_DURATION = 8 * 60 * 60 * 1000

function getSecret() {
  const secret = process.env.SESSION_SECRET

  if (!secret || secret.length < 32) {
    throw new Error('SESSION_SECRET must contain at least 32 characters')
  }

  return secret
}

export function createSession() {
  const expires = Date.now() + SESSION_DURATION
  const value = `admin:${expires}`
  const signature = createHmac('sha256', getSecret())
    .update(value)
    .digest('hex')

  return `${expires}.${signature}`
}

export function verifySession(session?: string) {
  if (!session) return false

  const [expiresText, signature] = session.split('.')
  const expires = Number(expiresText)

  if (!expiresText || !signature || !Number.isFinite(expires)) return false
  if (expires <= Date.now() || expires > Date.now() + SESSION_DURATION) return false

  const expected = createHmac('sha256', getSecret())
    .update(`admin:${expires}`)
    .digest('hex')

  const actualBuffer = Buffer.from(signature, 'hex')
  const expectedBuffer = Buffer.from(expected, 'hex')

  return actualBuffer.length === expectedBuffer.length &&
    timingSafeEqual(actualBuffer, expectedBuffer)
}