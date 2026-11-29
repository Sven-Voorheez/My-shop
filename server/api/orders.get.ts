import { db } from "../../prisma/db";
import { verifySession } from '../utils/session'

export default defineEventHandler(async (event) => {
    const session = getCookie(event, 'session')

if (!verifySession(session)) {
  throw createError({
    statusCode: 401,
    statusMessage: 'Unauthorized',
  })
}
    const orders = await db.orm.public.Order.all();
    const orderItems = await db.orm.public.OrderItem.all();

    return orders
        .map(order => ({
            ...order,
            items: orderItems.filter(item => item.orderId === order.id),
        }))
        .sort((a, b) => b.id - a.id);
});