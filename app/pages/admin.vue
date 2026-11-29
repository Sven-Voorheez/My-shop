
<script setup lang="ts">
definePageMeta({
  middleware: 'auth',
  layout: 'admin'
})

const { data: orders, pending, error, refresh } = await useFetch('/api/orders');

async function updateStatus(id: number, status: string) {
    try {
        await $fetch(`/api/orders/${id}`, {
            method: 'PATCH',
            body: { status },
        });
        await refresh();
    } catch {
        alert('Не удалось изменить статус');
    }
}
async function logout() {
    try {
        await $fetch('/api/logout', { method: 'POST' });
        await navigateTo('/login');
    } catch {
        alert('Не удалось выйти');
    }
}

const totalRevenue = computed(() =>
    (orders.value ?? [])
        .filter(order => order.status !== 'Отменён')
        .reduce((sum, order) => sum + order.total, 0)
);

const newOrders = computed(() =>
    (orders.value ?? []).filter(order => order.status === 'Новый').length
);

const statusClass = (status: string) => ({
    'Новый': 'new',
    'В обработке': 'processing',
    'Доставлен': 'delivered',
    'Отменён': 'cancelled',
}[status] || '');
</script>

<template>
    <main class="admin">
        <header class="topbar">
            <div>
                <p class="eyebrow">STORE MANAGEMENT</p>
                <h1>Панель администратора</h1>
                <p class="subtitle">Управление заказами и продажами</p>
            </div>
            <button class="refresh-btn" @click="refresh()">↻ Обновить</button>
            <button class="logout-btn" @click="logout">Выйти</button>
        </header>

        <section class="stats">
            <article class="stat-card">
                <span>Всего заказов</span>
                <strong>{{ orders?.length ?? 0 }}</strong>
            </article>
            <article class="stat-card">
                <span>Новые заказы</span>
                <strong>{{ newOrders }}</strong>
            </article>
            <article class="stat-card">
                <span>Сумма продаж</span>
                <strong>{{ totalRevenue.toLocaleString('ru-RU') }} сум</strong>
            </article>
        </section>

        <section class="orders-section">
            <div class="section-heading">
                <div>
                    <h2>Последние заказы</h2>
                    <p>Список заказов клиентов</p>
                </div>
                <span class="count">{{ orders?.length ?? 0 }} заказов</span>
            </div>

            <p v-if="pending" class="message">Загрузка заказов...</p>
            <p v-else-if="error" class="message">Ошибка загрузки заказов</p>
            <p v-else-if="!orders?.length" class="message">Заказов пока нет</p>

            <article v-for="order in orders" :key="order.id" class="order-card">
                <div class="order-header">
                    <div>
                        <span class="order-number">ЗАКАЗ №{{ order.id }}</span>
                        <h3>{{ order.name }}</h3>
                        <span class="date">{{ new Date(order.createdAt).toLocaleString('ru-RU') }}</span>
                    </div>

                    <span class="status" :class="statusClass(order.status)">
                        {{ order.status }}
                    </span>
                </div>

                <div class="customer-info">
                    <p><span>Телефон</span>{{ order.phone }}</p>
                    <p><span>Адрес</span>{{ order.address }}</p>
                </div>

                <div class="items">
                    <h4>Товары</h4>
                    <div v-for="item in order.items" :key="item.id" class="item-row">
                        <span>{{ item.name }} × {{ item.quantity }}</span>
                        <strong>{{ (item.price * item.quantity).toLocaleString('ru-RU') }} сум</strong>
                    </div>
                </div>

                <footer class="order-footer">
                    <div>
                        <span>Итого</span>
                        <strong>{{ order.total.toLocaleString('ru-RU') }} сум</strong>
                    </div>

                    <label>
                        Статус заказа
                        <select
                            :value="order.status"
                            @change="updateStatus(order.id, ($event.target as HTMLSelectElement).value)"
                        >
                            <option>Новый</option>
                            <option>В обработке</option>
                            <option>Доставлен</option>
                            <option>Отменён</option>
                        </select>
                    </label>
                </footer>
            </article>
        </section>
    </main>
</template>

<style scoped>
.admin {
    min-height: 100vh;
    background: #0b1120;
    color: #e5e7eb;
    padding: 40px 24px 70px;
    font-family: Arial, sans-serif;
}
.topbar, .section-heading, .order-header, .order-footer {
    display: flex;
    justify-content: space-between;
    align-items: center;
    gap: 20px;
}
.topbar, .stats, .orders-section {
    max-width: 1100px;
    margin: 0 auto 30px;
}
.eyebrow { color: #60a5fa; letter-spacing: 3px; font-size: 11px; }
h1 { font-size: 30px; margin: 8px 0; }
.subtitle, .section-heading p, .date { color: #94a3b8; }
.refresh-btn {
    background: #2563eb; color: white; border: 0;
    border-radius: 9px; padding: 12px 18px; cursor: pointer;
}
.stats {
    display: grid;
    grid-template-columns: repeat(3, 1fr);
    gap: 18px;
}
.stat-card, .order-card {
    background: #151e30;
    border: 1px solid #263449;
    border-radius: 14px;
    padding: 22px;
}
.stat-card span, .order-footer span {
    display: block; color: #94a3b8; font-size: 13px;
}
.stat-card strong {
    display: block; margin-top: 12px; font-size: 25px;
}
.orders-section { margin-top: 45px; }
.section-heading { margin-bottom: 20px; }
.section-heading h2 { margin-bottom: 5px; }
.count, .order-number { color: #60a5fa; font-size: 12px; }
.order-card { margin-bottom: 18px; }
.order-header h3 { margin: 8px 0; }
.status {
    padding: 7px 12px; border-radius: 20px;
    font-size: 12px; background: #334155;
}
.new { color: #fbbf24; background: #422006; }
.processing { color: #60a5fa; background: #172554; }
.delivered { color: #4ade80; background: #052e16; }
.cancelled { color: #f87171; background: #450a0a; }
.customer-info {
    display: grid; grid-template-columns: 1fr 1fr;
    gap: 15px; margin: 22px 0;
}
.customer-info p { margin: 0; overflow-wrap: anywhere; }
.customer-info span {
    display: block; color: #94a3b8; font-size: 12px; margin-bottom: 6px;
}
.items { border-top: 1px solid #263449; padding-top: 12px; }
.items h4 { color: #94a3b8; font-size: 13px; }
.item-row {
    display: flex; justify-content: space-between;
    gap: 15px; padding: 8px 0; font-size: 13px;
}
.order-footer {
    border-top: 1px solid #263449;
    margin-top: 15px; padding-top: 18px;
}
.order-footer strong { display: block; margin-top: 6px; }
.order-footer label { color: #94a3b8; font-size: 12px; }
select {
    display: block; margin-top: 7px; padding: 10px;
    background: #0b1120; color: white;
    border: 1px solid #334155; border-radius: 8px;
}
.message { color: #94a3b8; padding: 25px 0; }
.logout-btn {
    background: #dc2626;
    color: white;
    border: 0;
    border-radius: 9px;
    padding: 12px 18px;
    cursor: pointer;
}
@media (max-width: 650px) {
    .admin { padding: 25px 14px; }
    .stats { grid-template-columns: 1fr; }
    .topbar, .order-footer { align-items: flex-start; flex-direction: column; }
    .customer-info { grid-template-columns: 1fr; }
    .item-row { flex-direction: column; }
}
</style>

