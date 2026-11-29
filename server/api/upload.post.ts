import { put } from '@vercel/blob'
import { mkdir, writeFile } from 'node:fs/promises'
import { randomUUID } from 'node:crypto'
import { join } from 'node:path'
import { fileTypeFromBuffer } from 'file-type'
import { verifySession } from '../utils/session'

export default defineEventHandler(async (event) => {
  const session = getCookie(event, 'session')

  if (!verifySession(session)) {
    throw createError({
      statusCode: 401,
      statusMessage: 'Unauthorized',
    })
  }

  const files = await readMultipartFormData(event)
  const file = files?.find(item => item.name === 'image')

  if (!file || !file.filename || !file.data?.length) {
    throw createError({
      statusCode: 400,
      statusMessage: 'Image file is required',
    })
  }

  if (file.data.length > 5 * 1024 * 1024) {
    throw createError({
      statusCode: 400,
      statusMessage: 'Image must be smaller than 5 MB',
    })
  }

  const detectedType = await fileTypeFromBuffer(file.data)

  if (!detectedType || !['image/jpeg', 'image/png', 'image/webp'].includes(detectedType.mime)) {
    throw createError({
      statusCode: 400,
      statusMessage: 'Only JPG, PNG and WEBP images are allowed',
    })
  }

  const extension = detectedType.mime === 'image/png' ? '.png'
    : detectedType.mime === 'image/webp' ? '.webp'
    : '.jpg'

  const filename = `${randomUUID()}${extension}`

  // Production: Vercel Blob
  if (process.env.VERCEL === '1') {
    const blob = await put(`products/${filename}`, file.data, {
      access: 'public',
      contentType: detectedType.mime,
    })

    return {
      imageUrl: blob.url,
    }
  }

  // Local development: Docker / filesystem
  const uploadDir = '/app/uploads'

  await mkdir(uploadDir, { recursive: true })
  await writeFile(join(uploadDir, filename), file.data)

  return {
    imageUrl: `/uploads/${filename}`,
  }
})