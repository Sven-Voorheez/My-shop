import { db } from "../../../prisma/db";
import { verifySession } from '../../utils/session'


export default defineEventHandler(async (event) => {
    const session = getCookie(event, 'session')

if (!verifySession(session)) {
  throw createError({
    statusCode: 401,
    statusMessage: 'Unauthorized',
  })
}

    const id = Number(getRouterParam(event, "id"));
    const body = await readBody(event);

    if (!Number.isInteger(id) || id <= 0) {
        throw createError({
            statusCode: 400,
            statusMessage: "Invalid order ID",
        });
    }

    const allowedStatuses = ["Новый", "В обработке", "Доставлен", "Отменён"];

    if (!allowedStatuses.includes(body.status)) {
        throw createError({
            statusCode: 400,
            statusMessage: "Invalid status",
        });
    }

    const order = await db.orm.public.Order
        .where({ id })
        .first();

    if (!order) {
        throw createError({
            statusCode: 404,
            statusMessage: "Order not found",
        });
    }

 await db.orm.public.Order
    .where({ id })
    .update({ status: body.status });

    return { message: "Status updated" };
});