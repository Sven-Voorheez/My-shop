<script setup lang="ts">
useSeoMeta({
    title: 'Оформление заказа | My Nuxt Shop',
    robots: 'noindex, nofollow'
})

const { cart, total } = useCart()

const name = ref('')
const phone = ref('')
const address = ref('')

const isSubmitting = ref(false)
const orderPlaced = ref(false)
const errorMessage = ref('')

const itemsCount = computed(() =>
    cart.value.reduce((sum, item) => sum + item.quantity, 0)
)

const priceFormatter = new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: 'USD'
})
const formatPrice = (value: number) => priceFormatter.format(Number(value))

function pluralize(n: number) {
    const mod10 = n % 10
    const mod100 = n % 100
    if (mod10 === 1 && mod100 !== 11) return 'товар'
    if (mod10 >= 2 && mod10 <= 4 && (mod100 < 12 || mod100 > 14)) return 'товара'
    return 'товаров'
}

async function placeOrder() {
    if (isSubmitting.value) return

    errorMessage.value = ''

    if (!name.value.trim() || !phone.value.trim() || !address.value.trim()) {
        errorMessage.value = 'Заполните все поля'
        return
    }

    if (cart.value.length === 0) {
        errorMessage.value = 'Корзина пуста'
        return
    }

    try {
        isSubmitting.value = true

        await $fetch('/api/orders', {
            method: 'POST',
            body: {
                name: name.value,
                phone: phone.value,
                address: address.value,
                items: cart.value.map(item => ({
                    id: item.id,
                    quantity: item.quantity,
                })),
            },
        })

        orderPlaced.value = true
        cart.value = []
        name.value = ''
        phone.value = ''
        address.value = ''
    } catch (error: any) {
        errorMessage.value = error.data?.statusMessage || 'Ошибка при оформлении заказа'
    } finally {
        isSubmitting.value = false
    }
}
</script>

<template>
    <main class="checkout-page">
        <div class="glow glow-1" aria-hidden="true" />
        <div class="glow glow-2" aria-hidden="true" />

        <div class="container">
            <!-- Заказ оформлен -->
            <section v-if="orderPlaced" class="state-box success">
                <div class="success-icon">✓</div>
                <h1>Заказ успешно сохранён!</h1>
                <p>Спасибо за покупку. Мы свяжемся с вами по указанному телефону.</p>
                <NuxtLink to="/" class="btn btn-primary">
                    Продолжить покупки <span aria-hidden="true">→</span>
                </NuxtLink>
            </section>

            <!-- Пустая корзина -->
            <section v-else-if="cart.length === 0" class="state-box">
                <div class="state-icon">🛍️</div>
                <h1>Корзина пуста</h1>
                <p>Добавьте товары, чтобы оформить заказ.</p>
                <NuxtLink to="/" class="btn btn-primary">
                    Перейти в магазин <span aria-hidden="true">→</span>
                </NuxtLink>
            </section>

            <!-- Оформление -->
            <template v-else>
                <section class="hero">
                    <span class="tag"><i class="dot" /> Последний шаг</span>
                    <h1>Оформление <span class="gradient-text">заказа</span></h1>
                    <p>Укажите контактные данные и адрес доставки.</p>
                </section>

                <div class="checkout-content">
                    <form class="form-card" @submit.prevent="placeOrder">
                        <h2>Данные для доставки</h2>

                        <label class="field">
                            <span>Ваше имя</span>
                            <input v-model="name" type="text" placeholder="Например, Алексей" autocomplete="name"
                                required />
                        </label>

                        <label class="field">
                            <span>Телефон</span>
                            <input v-model="phone" type="tel" placeholder="+998 90 123 45 67" autocomplete="tel"
                                inputmode="tel" required />
                        </label>

                        <label class="field">
                            <span>Адрес доставки</span>
                            <textarea v-model="address" placeholder="Город, улица, дом, квартира"
                                autocomplete="street-address" required />
                        </label>

                        <Transition name="fade">
                            <p v-if="errorMessage" class="error" role="alert">⚠️ {{ errorMessage }}</p>
                        </Transition>

                        <button type="submit" class="btn btn-primary btn-block" :disabled="isSubmitting">
                            <span v-if="isSubmitting" class="spinner" aria-hidden="true" />
                            {{ isSubmitting ? 'Оформляем...' : `Подтвердить заказ · ${formatPrice(total)}` }}
                        </button>

                        <p class="secure-note">🔒 Безопасное оформление заказа</p>
                    </form>

                    <aside class="summary">
                        <h2>Ваш заказ</h2>
                        <p class="summary-count">{{ itemsCount }} {{ pluralize(itemsCount) }}</p>

                        <ul class="summary-list">
                            <li v-for="item in cart" :key="item.id" class="summary-item">
                                <div class="thumb">
                                    <img v-if="item.imageUrl" :src="item.imageUrl" :alt="item.name" loading="lazy" />
                                    <span v-else>📦</span>
                                    <em class="qty">{{ item.quantity }}</em>
                                </div>

                                <div class="summary-name">
                                    <strong>{{ item.name }}</strong>
                                    <small>{{ formatPrice(item.price) }} × {{ item.quantity }}</small>
                                </div>

                                <span class="summary-price">{{ formatPrice(item.price * item.quantity) }}</span>
                            </li>
                        </ul>

                        <div class="total-row">
                            <span>Итого</span>
                            <strong>{{ formatPrice(total) }}</strong>
                        </div>
                    </aside>
                </div>

                <NuxtLink to="/cart" class="back-link"><span aria-hidden="true">←</span> Назад в корзину</NuxtLink>
            </template>
        </div>
    </main>
</template>

<style scoped>
.checkout-page {
    --bg: #070b16;
    --surface: #0f172a;
    --surface-2: #131d33;
    --border: #1e2a42;
    --border-strong: #2d3d5c;
    --text: #f1f5f9;
    --muted: #8b9ab5;
    --accent: #38bdf8;
    --accent-2: #818cf8;

    position: relative;
    min-height: 100vh;
    padding: 45px 6% 80px;
    overflow: hidden;
    color: var(--text);
    background: var(--bg);
}

.container {
    position: relative;
    z-index: 1;
    max-width: 1100px;
    margin: 0 auto;
}

/* ---------- Фон ---------- */
.glow {
    position: absolute;
    z-index: 0;
    width: 480px;
    height: 480px;
    border-radius: 50%;
    filter: blur(120px);
    opacity: 0.2;
    pointer-events: none;
}

.glow-1 { top: -160px; left: -120px; background: var(--accent); }
.glow-2 { top: 240px; right: -180px; background: var(--accent-2); }

/* ---------- Hero ---------- */
.hero {
    margin: 20px auto 44px;
    text-align: center;
}

.tag {
    display: inline-flex;
    align-items: center;
    gap: 8px;
    padding: 7px 14px;
    border: 1px solid var(--border-strong);
    border-radius: 999px;
    background: rgba(56, 189, 248, 0.08);
    color: var(--accent);
    font-size: 13px;
    font-weight: 600;
    backdrop-filter: blur(6px);
}

.dot {
    width: 7px;
    height: 7px;
    border-radius: 50%;
    background: var(--accent);
    box-shadow: 0 0 0 0 rgba(56, 189, 248, 0.7);
    animation: pulse 2s infinite;
}

@keyframes pulse {
    70% { box-shadow: 0 0 0 8px rgba(56, 189, 248, 0); }
    100% { box-shadow: 0 0 0 0 rgba(56, 189, 248, 0); }
}

.hero h1 {
    margin: 20px 0 12px;
    font-size: clamp(34px, 5vw, 52px);
    letter-spacing: -0.03em;
}

.gradient-text {
    background: linear-gradient(90deg, var(--accent), var(--accent-2));
    -webkit-background-clip: text;
    background-clip: text;
    color: transparent;
}

.hero p {
    margin: 0;
    color: var(--muted);
    font-size: 17px;
}

/* ---------- Кнопки ---------- */
.btn {
    display: inline-flex;
    align-items: center;
    justify-content: center;
    gap: 10px;
    padding: 14px 24px;
    border: 1px solid transparent;
    border-radius: 13px;
    cursor: pointer;
    font: inherit;
    font-weight: 700;
    text-decoration: none;
    transition: transform 0.2s, filter 0.2s;
}

.btn:hover:not(:disabled) { transform: translateY(-2px); filter: brightness(1.08); }
.btn:active:not(:disabled) { transform: scale(0.98); }
.btn:disabled { opacity: 0.7; cursor: not-allowed; }
.btn span { display: inline-block; transition: transform 0.2s; }
.btn:hover:not(:disabled) span { transform: translateX(4px); }

.btn-primary {
    background: linear-gradient(135deg, var(--accent), var(--accent-2));
    box-shadow: 0 12px 30px -12px rgba(56, 189, 248, 0.6);
    color: #07101f;
}

.btn-block { width: 100%; padding: 16px; font-size: 16px; }

.spinner {
    width: 16px;
    height: 16px;
    border: 2px solid rgba(7, 16, 31, 0.3);
    border-top-color: #07101f;
    border-radius: 50%;
    animation: spin 0.7s linear infinite;
}

.btn:hover .spinner { transform: none; }

@keyframes spin {
    to { transform: rotate(360deg); }
}

/* ---------- Раскладка ---------- */
.checkout-content {
    display: grid;
    grid-template-columns: minmax(0, 1fr) 380px;
    gap: 28px;
    align-items: start;
}

.form-card,
.summary {
    padding: 28px;
    border: 1px solid var(--border-strong);
    border-radius: 24px;
    background: linear-gradient(180deg, var(--surface-2), var(--surface));
}

.form-card h2,
.summary h2 {
    margin: 0 0 20px;
    font-size: 22px;
}

.form-card {
    display: flex;
    flex-direction: column;
    gap: 18px;
}

.form-card h2 { margin-bottom: 4px; }

.field {
    display: flex;
    flex-direction: column;
    gap: 8px;
}

.field > span {
    color: #cbd5e1;
    font-size: 13px;
    font-weight: 600;
}

.field input,
.field textarea {
    width: 100%;
    box-sizing: border-box;
    padding: 13px 16px;
    border: 1px solid var(--border-strong);
    border-radius: 12px;
    outline: none;
    background: var(--bg);
    color: var(--text);
    font: inherit;
    transition: border-color 0.2s, box-shadow 0.2s;
}

.field textarea { min-height: 110px; resize: vertical; }
.field input::placeholder,
.field textarea::placeholder { color: #5b6b86; }

.field input:focus,
.field textarea:focus {
    border-color: var(--accent);
    box-shadow: 0 0 0 3px rgba(56, 189, 248, 0.15);
}

.error {
    margin: 0;
    padding: 11px 14px;
    border: 1px solid rgba(239, 68, 68, 0.4);
    border-radius: 11px;
    background: rgba(239, 68, 68, 0.12);
    color: #fca5a5;
    font-size: 14px;
}

.secure-note {
    margin: 0;
    color: var(--muted);
    font-size: 12px;
    text-align: center;
}

/* ---------- Итог ---------- */
.summary {
    position: sticky;
    top: 90px;
    background:
        radial-gradient(360px 160px at 50% 0%, rgba(56, 189, 248, 0.12), transparent 70%),
        var(--surface);
}

.summary h2 { margin-bottom: 4px; }

.summary-count {
    margin: 0 0 18px;
    color: var(--muted);
    font-size: 14px;
}

.summary-list {
    display: flex;
    flex-direction: column;
    gap: 14px;
    max-height: 340px;
    margin: 0;
    padding: 0 4px 0 0;
    overflow-y: auto;
    list-style: none;
}

.summary-item {
    display: flex;
    align-items: center;
    gap: 14px;
}

.thumb {
    position: relative;
    display: grid;
    width: 56px;
    height: 56px;
    flex-shrink: 0;
    place-items: center;
    border-radius: 12px;
    background: #f8fafc;
}

.thumb img {
    width: 100%;
    height: 100%;
    padding: 4px;
    box-sizing: border-box;
    border-radius: 12px;
    object-fit: contain;
}

.thumb span { font-size: 22px; }

.qty {
    position: absolute;
    top: -7px;
    right: -7px;
    min-width: 20px;
    padding: 0 5px;
    border-radius: 999px;
    background: linear-gradient(135deg, var(--accent), var(--accent-2));
    color: #07101f;
    font-size: 11px;
    font-style: normal;
    font-weight: 800;
    line-height: 20px;
    text-align: center;
}

.summary-name {
    display: flex;
    flex: 1;
    min-width: 0;
    flex-direction: column;
    gap: 3px;
}

.summary-name strong {
    overflow: hidden;
    font-size: 15px;
    text-overflow: ellipsis;
    white-space: nowrap;
}

.summary-name small { color: var(--muted); font-size: 12px; }

.summary-price { font-weight: 700; font-size: 15px; }

.total-row {
    display: flex;
    align-items: center;
    justify-content: space-between;
    margin-top: 22px;
    padding-top: 20px;
    border-top: 1px solid var(--border-strong);
    font-size: 18px;
}

.total-row strong {
    background: linear-gradient(90deg, var(--accent), var(--accent-2));
    -webkit-background-clip: text;
    background-clip: text;
    color: transparent;
    font-size: 28px;
    letter-spacing: -0.02em;
}

/* ---------- Состояния (успех / пусто) ---------- */
.state-box {
    max-width: 520px;
    margin: 60px auto;
    padding: 52px 28px;
    border: 1px dashed var(--border-strong);
    border-radius: 26px;
    background: rgba(15, 23, 42, 0.55);
    text-align: center;
    animation: rise 0.5s both;
}

.state-box.success {
    border-style: solid;
    background:
        radial-gradient(420px 180px at 50% 0%, rgba(34, 197, 94, 0.16), transparent 70%),
        var(--surface);
}

@keyframes rise {
    from { opacity: 0; transform: translateY(18px); }
    to { opacity: 1; transform: none; }
}

.state-icon { font-size: 64px; }

.success-icon {
    display: inline-grid;
    width: 76px;
    height: 76px;
    place-items: center;
    border-radius: 50%;
    background: rgba(34, 197, 94, 0.15);
    box-shadow: inset 0 0 0 2px rgba(34, 197, 94, 0.5);
    color: #4ade80;
    font-size: 38px;
    font-weight: 800;
}

.state-box h1 { margin: 20px 0 10px; font-size: 28px; }
.state-box p { margin: 0 0 28px; color: var(--muted); line-height: 1.6; }

.back-link {
    display: block;
    width: fit-content;
    margin: 36px auto 0;
    color: var(--accent);
    font-weight: 600;
    text-decoration: none;
}

.back-link span { display: inline-block; transition: transform 0.2s; }
.back-link:hover span { transform: translateX(-4px); }

.fade-enter-active,
.fade-leave-active { transition: opacity 0.25s, transform 0.25s; }
.fade-enter-from,
.fade-leave-to { opacity: 0; transform: translateY(-6px); }

@media (prefers-reduced-motion: reduce) {
    * { animation: none !important; transition: none !important; }
}

/* ---------- Адаптив ---------- */
@media (max-width: 900px) {
    .checkout-content { grid-template-columns: 1fr; }
    .summary { position: static; order: -1; }
}

@media (max-width: 600px) {
    .checkout-page { padding: 30px 14px 60px; }
    .form-card,
    .summary { padding: 20px; }
    .state-box { margin: 30px auto; padding: 40px 20px; }
}
</style>