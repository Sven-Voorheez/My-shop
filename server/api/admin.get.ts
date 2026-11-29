import { verifySession } from '../utils/session'

export default defineEventHandler((event) => {
  const session = getCookie(event, 'session')

  if (!verifySession(session)) {
    throw createError({
      statusCode: 401,
      statusMessage: 'Unauthorized',
    })
  }

  return {
    message: 'Welcome to Admin Panel',
  }
})