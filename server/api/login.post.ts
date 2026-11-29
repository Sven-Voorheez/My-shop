import { createSession } from '../utils/session'

export default defineEventHandler(async (event) => {
  const body = await readBody(event)

  const username = process.env.ADMIN_USERNAME
  const password = process.env.ADMIN_PASSWORD

  if (!username || !password) {
    throw createError({
      statusCode: 500,
      statusMessage: 'Admin credentials are not configured',
    })
  }

  if (
    body?.username !== username ||
    body?.password !== password
  ) {
    throw createError({
      statusCode: 401,
      statusMessage: 'Неверный логин или пароль',
    })
  }

  setCookie(event, 'session', createSession(), {
    httpOnly: true,
    secure: process.env.NODE_ENV === 'production',
    sameSite: 'strict',
    path: '/',
    maxAge: 60 * 60 * 8,
  })

  return { message: 'Logged in' }
})