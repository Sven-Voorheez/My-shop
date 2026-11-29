import { readFile } from 'node:fs/promises'
import { join } from 'node:path'

export default defineEventHandler(async (event) => {
  const filename = getRouterParam(event, 'filename')

  if (!filename || !/^[\w-]+\.(jpg|png|webp)$/.test(filename)) {
    throw createError({
      statusCode: 400,
      statusMessage: 'Invalid filename',
    })
  }

  const filePath = join('/app/uploads', filename)

  try {
    const data = await readFile(filePath)

    setHeader(event, 'Content-Type',
      filename.endsWith('.png') ? 'image/png'
        : filename.endsWith('.webp') ? 'image/webp'
        : 'image/jpeg'
    )

    return data
  } catch {
    throw createError({
      statusCode: 404,
      statusMessage: 'Image not found',
    })
  }
})