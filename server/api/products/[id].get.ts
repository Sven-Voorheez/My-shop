import { db } from "../../../prisma/db";

export default defineEventHandler(async (event) => {
    const id = Number(getRouterParam(event, "id"));

    if (!Number.isInteger(id) || id <= 0) {
        throw createError({
            statusCode: 400,
            statusMessage: "Invalid product ID",
        });
    }

    const product = await db.orm.public.Product
        .where({ id })
        .first();

    if (!product) {
        throw createError({
            statusCode: 404,
            statusMessage: "Product not found",
        });
    }

    return product;
});
