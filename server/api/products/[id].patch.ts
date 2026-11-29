import { db } from "../../../prisma/db";
import { unlink } from "node:fs/promises";
import { join } from "node:path";
import { verifySession } from "../../utils/session";

export default defineEventHandler(async (event) => {
    const session = getCookie(event, "session");

  if (!verifySession(session)) {
    throw createError({
      statusCode: 401,
      statusMessage: "Unauthorized",
    });
  }
  
  const id = Number(getRouterParam(event, "id"));
  if (!Number.isInteger(id) || id <= 0) {
  throw createError({
    statusCode: 400,
    statusMessage: "Invalid product ID",
  });
}
  const body = await readBody(event);

  if (
    typeof body.name !== "string" ||
    body.name.trim() === "" ||
    typeof body.price !== "number" ||
    !Number.isFinite(body.price) ||
    body.price < 0
  ) {
    throw createError({
      statusCode: 400,
      statusMessage: "Invalid product data",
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
const newImageUrl = body.imageUrl?.trim() ?? product.imageUrl;

const updatedProduct = await db.orm.public.Product
  .where({ id })
  .update({
    name: body.name.trim(),
    description: body.description?.trim() ?? product.description,
    category: body.category?.trim() ?? product.category,
    imageUrl: newImageUrl,
    price: body.price,
  });

if (product.imageUrl && product.imageUrl !== newImageUrl) {
  const filename = product.imageUrl.split("/").pop();

  if (filename && /^[\w-]+\.(jpg|png|webp)$/.test(filename)) {
    await unlink(join(process.cwd(), "public", "uploads", filename)).catch(() => {});
  }
}

return updatedProduct;
});