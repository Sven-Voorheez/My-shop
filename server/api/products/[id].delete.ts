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

  const product = await db.orm.public.Product
    .where({ id })
    .first();

  if (!product) {
    throw createError({
      statusCode: 404,
      statusMessage: "Product not found",
    });
  }

  const deleted = await db.orm.public.Product
    .where({ id })
    .delete();

  if (product.imageUrl) {
    const filename = product.imageUrl.split("/").pop();

    if (filename && /^[\w-]+\.(jpg|png|webp)$/.test(filename)) {
      await unlink(join('/app/uploads', filename)).catch(() => {});
    }
  }

  return deleted;
});