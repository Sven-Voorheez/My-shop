import { db } from "../../prisma/db";

export default defineEventHandler(async (event) => {
    const body = await readBody(event);

    if (
        typeof body.name !== "string" || !body.name.trim() ||
        typeof body.phone !== "string" || !body.phone.trim() ||
        typeof body.address !== "string" || !body.address.trim() ||
        !Array.isArray(body.items) || body.items.length === 0
    ) {
        throw createError({
            statusCode: 400,
            statusMessage: "Invalid order data",
        });
    }

    const items = body.items;

    for (const item of items) {
        if (
            !Number.isInteger(item.id) || item.id <= 0 ||
            !Number.isInteger(item.quantity) || item.quantity <= 0
        ) {
            throw createError({
                statusCode: 400,
                statusMessage: "Invalid order item",
            });
        }
    }

    const productIds = [...new Set(items.map((item: any) => item.id))];

    const allProducts = await db.orm.public.Product.all();

    const products = allProducts.filter(product =>
        productIds.includes(product.id)
    );

    if (products.length !== productIds.length) {
        throw createError({
            statusCode: 400,
            statusMessage: "Some products no longer exist",
        });
    }

    const orderItems = items.map((item: any) => {
        const product = products.find(p => p.id === item.id)!;

        return {
            productId: product.id,
            name: product.name,
            price: product.price,
            quantity: item.quantity,
        };
    });

    const total = orderItems.reduce(
        (sum: number, item: { price: number; quantity: number }) =>
            sum + item.price * item.quantity,
        0
    );

    await db.transaction(async (tx) => {
        const order = await tx.orm.public.Order.create({
            name: body.name.trim(),
            phone: body.phone.trim(),
            address: body.address.trim(),
            total,
        });

        for (const item of orderItems) {
            await tx.orm.public.OrderItem.create({
                orderId: order.id,
                ...item,
            });
        }
    });

    return {
        message: "Order created successfully",
        total,
    };
});