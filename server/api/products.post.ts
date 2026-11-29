import { db } from "../../prisma/db";
import { verifySession } from "../utils/session";

export default defineEventHandler(async (event) => {
    const session = getCookie(event, "session");

  if (!verifySession(session)) {
    throw createError({
      statusCode: 401,
      statusMessage: "Unauthorized",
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

  return await db.orm.public.Product.create({
    name: body.name.trim(),
    description: body.description?.trim() ?? "",
    category: body.category?.trim() ?? "Другое",
    imageUrl: body.imageUrl?.trim() ?? "",
    price: body.price,
  });
});