
export default defineEventHandler(async (event) => { 
    const body = await readBody(event)
    const products = {
  "id": 4,
  "name": body.name
    }
    return products
    

   if (!body.name || typeof body.name !== 'string') {
        throw createError({
            statusCode: 400,
            statusMessage: 'Invalid product data'
        })
    }
})
