import { db } from "../../prisma/db";

export default defineEventHandler(async () => {
  return await db.orm.public.Product.all();
});