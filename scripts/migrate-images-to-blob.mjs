import { readFile } from 'node:fs/promises'
import { Client } from 'pg'
import { put } from '@vercel/blob'

// Load Production environment variables
const envText = await readFile('.env.production.local', 'utf8')

for (const line of envText.split(/\r?\n/)) {
  const match = line.match(/^([A-Z0-9_]+)=(.*)$/)

  if (match) {
    let value = match[2].trim()

    if (
      (value.startsWith('"') && value.endsWith('"')) ||
      (value.startsWith("'") && value.endsWith("'"))
    ) {
      value = value.slice(1, -1)
    }

    process.env[match[1]] = value
  }
}

const token = process.env.BLOB_READ_WRITE_TOKEN
const databaseUrl = process.env.DATABASE_URL

if (!token || !databaseUrl) {
  throw new Error('Missing Blob token or DATABASE_URL')
}

const images = [
  { id: 8, filename: '0e902c13-086d-46cd-9f54-f035a4dcd504.webp' },
  { id: 10, filename: '7c52a357-8ad4-402d-a853-f80796370405.webp' },
  { id: 12, filename: '956249f3-b662-42a7-b1ca-d81e9badcaa5.jpg' },
  { id: 13, filename: '28e23890-a935-4f55-ba02-e35ed2124031.webp' },
  { id: 14, filename: 'a0b7b41b-6246-4551-a979-7b524da37f26.webp' },
  { id: 15, filename: '17d01264-f2b5-48b5-80a0-3acdb5dfaa71.webp' },
]

const client = new Client({
  connectionString: databaseUrl,
})

await client.connect()

let transactionStarted = false

try {
  // Verify all products before uploading
  const ids = images.map(image => image.id)

  const { rows } = await client.query(
    `SELECT id, "imageUrl"
     FROM public."Product"
     WHERE id = ANY($1::int[])`,
    [ids],
  )

  if (rows.length !== images.length) {
    throw new Error('Some products are missing from the database')
  }

  const products = new Map(rows.map(row => [row.id, row]))

  const uploaded = []

  for (const image of images) {
    const product = products.get(image.id)
    const oldUrl = `/uploads/${image.filename}`

    if (product.imageUrl.includes('.public.blob.vercel-storage.com/')) {
      console.log(`Already migrated: product ${image.id}`)
      continue
    }

    if (product.imageUrl !== oldUrl) {
      throw new Error(`Unexpected image URL for product ${image.id}`)
    }

    const data = await readFile(`public/uploads/${image.filename}`)

    const contentType = image.filename.endsWith('.jpg')
      ? 'image/jpeg'
      : 'image/webp'

    const blob = await put(`products/${image.filename}`, data, {
      access: 'public',
      contentType,
      token,
      addRandomSuffix: false,
      allowOverwrite: true,
    })

    uploaded.push({
      id: image.id,
      oldUrl,
      newUrl: blob.url,
    })

    console.log(`Uploaded product ${image.id}`)
  }

  if (uploaded.length > 0) {
    await client.query('BEGIN')
    transactionStarted = true

    for (const image of uploaded) {
      const result = await client.query(
        `UPDATE public."Product"
         SET "imageUrl" = $1
         WHERE id = $2 AND "imageUrl" = $3`,
        [image.newUrl, image.id, image.oldUrl],
      )

      if (result.rowCount !== 1) {
        throw new Error(`Failed to update product ${image.id}`)
      }
    }

    await client.query('COMMIT')
    transactionStarted = false
  }

  console.log('Successfully migrated all six images!')
} catch (error) {
  if (transactionStarted) {
    await client.query('ROLLBACK')
  }

  throw error
} finally {
  await client.end()
}