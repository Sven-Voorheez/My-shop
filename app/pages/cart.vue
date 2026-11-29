<script setup lang="ts">
useSeoMeta({
  title: 'Корзина | My Nuxt Shop'
})

const { cart, removeFromCart, updateQuantity, total } = useCart()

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

function clearCart() {
  if (confirm('Очистить всю корзину?')) {
    cart.value = []
  }
}
</script>

<template>
  <main class="cart-page">
    <div class="glow glow-1" aria-hidden="true" />
    <div class="glow glow-2" aria-hidden="true" />

    <div class="container">
      <section class="hero">
        <span class="tag"><i class="dot" /> Ваша корзина</span>
        <h1>Моя <span class="gradient-text">корзина</span> 🛒</h1>
        <p>Всё готово? Проверь товары и переходи к оформлению.</p>
      </section>

      <!-- Пустая корзина -->
      <div v-if="cart.length === 0" class="empty">
        <div class="empty-icon">🛍️</div>
        <h2>Корзина пока пуста</h2>
        <p>Самое время найти что-нибудь интересное!</p>
        <NuxtLink to="/" class="btn btn-primary">
          Перейти в магазин <span aria-hidden="true">→</span>
        </NuxtLink>
      </div>

      <div v-else class="cart-content">
        <section class="cart-list">
          <div class="list-header">
            <span>{{ itemsCount }} {{ pluralize(itemsCount) }}</span>
            <button class="clear-btn" @click="clearCart">🗑 Очистить корзину</button>
          </div>

          <TransitionGroup name="item" tag="div" class="items">
            <article v-for="item in cart" :key="item.id" class="cart-item">
              <div class="item-image">
                <img v-if="item.imageUrl" :src="item.imageUrl" :alt="item.name" loading="lazy" />
                <div v-else class="placeholder">📦</div>
              </div>

              <div class="item-info">
                <h2>{{ item.name }}</h2>
                <p class="unit-price">{{ formatPrice(item.price) }} / шт.</p>
                <strong class="item-total">{{ formatPrice(item.price * item.quantity) }}</strong>
              </div>

              <div class="item-controls">
                <div class="quantity" role="group" :aria-label="`Количество: ${item.name}`">
                  <button
                    :disabled="item.quantity <= 1"
                    aria-label="Уменьшить количество"
                    @click="updateQuantity(item.id, item.quantity - 1)"
                  >−</button>
                  <span>{{ item.quantity }}</span>
                  <button
                    aria-label="Увеличить количество"
                    @click="updateQuantity(item.id, item.quantity + 1)"
                  >+</button>
                </div>

                <button class="remove-btn" :aria-label="`Удалить ${item.name}`" @click="removeFromCart(item.id)">
                  <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor"
                    stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
                    <path d="M3 6h18" />
                    <path d="M8 6V4h8v2" />
                    <path d="M19 6l-1 14H6L5 6" />
                  </svg>
                  <span>Удалить</span>
                </button>
              </div>
            </article>
          </TransitionGroup>
        </section>

        <aside class="summary">
          <h2>Ваш заказ</h2>

          <div class="summary-row">
            <span>Товаров</span>
            <span>{{ itemsCount }}</span>
          </div>

          <div class="summary-row total-row">
            <span>Итого</span>
            <strong>{{ formatPrice(total) }}</strong>
          </div>

          <NuxtLink to="/checkout" class="btn btn-primary btn-block">
            Перейти к оформлению <span aria-hidden="true">→</span>
          </NuxtLink>

          <p class="secure-note">🔒 Безопасное оформление заказа</p>
        </aside>
      </div>

      <NuxtLink to="/" class="back-link"><span aria-hidden="true">←</span> Продолжить покупки</NuxtLink>
    </div>
  </main>
</template>

<style scoped>
.cart-page {
  --bg: #070b16;
  --surface: #0f172a;
  --surface-2: #131d33;
  --border: #1e2a42;
  --border-strong: #2d3d5c;
  --text: #f1f5f9;
  --muted: #8b9ab5;
  --accent: #38bdf8;
  --accent-2: #818cf8;
  --danger: #ef4444;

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
  max-width: 1200px;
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
.glow-2 { top: 200px; right: -180px; background: var(--accent-2); }

/* ---------- Hero ---------- */
.hero {
  margin: 20px auto 48px;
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
  font-size: clamp(34px, 5vw, 54px);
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
  gap: 8px;
  padding: 14px 24px;
  border: 1px solid transparent;
  border-radius: 13px;
  font-weight: 700;
  text-decoration: none;
  transition: transform 0.2s, filter 0.2s;
}

.btn:hover { transform: translateY(-2px); filter: brightness(1.08); }
.btn span { display: inline-block; transition: transform 0.2s; }
.btn:hover span { transform: translateX(4px); }

.btn-primary {
  background: linear-gradient(135deg, var(--accent), var(--accent-2));
  box-shadow: 0 12px 30px -12px rgba(56, 189, 248, 0.6);
  color: #07101f;
}

.btn-block { display: flex; width: 100%; box-sizing: border-box; }

/* ---------- Раскладка ---------- */
.cart-content {
  display: grid;
  grid-template-columns: minmax(0, 1fr) 340px;
  gap: 28px;
  align-items: start;
}

.list-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin-bottom: 14px;
  color: var(--muted);
  font-size: 14px;
  font-weight: 600;
}

.clear-btn {
  padding: 8px 13px;
  border: 1px solid rgba(239, 68, 68, 0.35);
  border-radius: 10px;
  background: rgba(239, 68, 68, 0.12);
  color: #fca5a5;
  cursor: pointer;
  font: inherit;
  font-size: 13px;
  font-weight: 600;
  transition: background 0.2s;
}

.clear-btn:hover { background: rgba(239, 68, 68, 0.22); }

.items {
  position: relative;
  display: flex;
  flex-direction: column;
  gap: 14px;
}

/* ---------- Товар ---------- */
.cart-item {
  display: flex;
  align-items: center;
  gap: 18px;
  padding: 16px;
  border: 1px solid var(--border);
  border-radius: 20px;
  background: linear-gradient(180deg, var(--surface-2), var(--surface));
  transition: border-color 0.25s, box-shadow 0.25s;
}

.cart-item:hover {
  border-color: rgba(56, 189, 248, 0.45);
  box-shadow: 0 14px 34px -20px rgba(56, 189, 248, 0.4);
}

.item-image {
  width: 104px;
  height: 104px;
  flex-shrink: 0;
  overflow: hidden;
  border-radius: 14px;
  background: #f8fafc;
}

.item-image img {
  width: 100%;
  height: 100%;
  padding: 8px;
  box-sizing: border-box;
  object-fit: contain;
}

.placeholder {
  display: grid;
  width: 100%;
  height: 100%;
  place-items: center;
  background: #1e293b;
  font-size: 36px;
}

.item-info {
  flex: 1;
  min-width: 0;
}

.item-info h2 {
  display: -webkit-box;
  margin: 0 0 6px;
  overflow: hidden;
  font-size: 18px;
  line-height: 1.3;
  -webkit-line-clamp: 2;
  -webkit-box-orient: vertical;
}

.unit-price {
  margin: 0 0 8px;
  color: var(--muted);
  font-size: 13px;
}

.item-total {
  color: var(--accent);
  font-size: 19px;
  letter-spacing: -0.01em;
}

.item-controls {
  display: flex;
  flex-direction: column;
  align-items: flex-end;
  gap: 12px;
}

.quantity {
  display: inline-flex;
  align-items: center;
  padding: 4px;
  border: 1px solid var(--border-strong);
  border-radius: 12px;
  background: var(--bg);
}

.quantity button {
  width: 34px;
  height: 34px;
  border: none;
  border-radius: 9px;
  background: var(--surface-2);
  color: var(--text);
  cursor: pointer;
  font-size: 18px;
  font-weight: 700;
  transition: background 0.2s;
}

.quantity button:hover:not(:disabled) { background: #1d2b49; color: var(--accent); }
.quantity button:disabled { opacity: 0.35; cursor: not-allowed; }

.quantity span {
  min-width: 38px;
  font-weight: 700;
  text-align: center;
}

.remove-btn {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  padding: 6px 4px;
  border: none;
  background: none;
  color: var(--muted);
  cursor: pointer;
  font: inherit;
  font-size: 13px;
  transition: color 0.2s;
}

.remove-btn:hover { color: #fca5a5; }

/* ---------- Итог ---------- */
.summary {
  position: sticky;
  top: 90px;
  padding: 26px;
  border: 1px solid var(--border-strong);
  border-radius: 22px;
  background:
    radial-gradient(360px 160px at 50% 0%, rgba(56, 189, 248, 0.12), transparent 70%),
    var(--surface);
}

.summary h2 {
  margin: 0 0 6px;
  font-size: 22px;
}

.summary-row {
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin: 18px 0;
  color: #cbd5e1;
}

.total-row {
  padding-top: 18px;
  border-top: 1px solid var(--border-strong);
  font-size: 20px;
}

.total-row strong {
  background: linear-gradient(90deg, var(--accent), var(--accent-2));
  -webkit-background-clip: text;
  background-clip: text;
  color: transparent;
  font-size: 26px;
  letter-spacing: -0.02em;
}

.secure-note {
  margin: 16px 0 0;
  color: var(--muted);
  font-size: 12px;
  text-align: center;
}

/* ---------- Пустая корзина ---------- */
.empty {
  max-width: 500px;
  margin: 50px auto;
  padding: 48px 28px;
  border: 1px dashed var(--border-strong);
  border-radius: 24px;
  background: rgba(15, 23, 42, 0.5);
  text-align: center;
}

.empty-icon { font-size: 64px; }
.empty h2 { margin: 14px 0 8px; font-size: 26px; }
.empty p { margin: 0 0 26px; color: var(--muted); }

.back-link {
  display: block;
  width: fit-content;
  margin: 40px auto 0;
  color: var(--accent);
  font-weight: 600;
  text-decoration: none;
}

.back-link span { display: inline-block; transition: transform 0.2s; }
.back-link:hover span { transform: translateX(-4px); }

/* ---------- Анимации ---------- */
.item-enter-active,
.item-leave-active { transition: all 0.3s; }
.item-enter-from,
.item-leave-to { opacity: 0; transform: translateX(-24px); }
.item-leave-active { position: absolute; width: 100%; }

@media (prefers-reduced-motion: reduce) {
  * { animation: none !important; transition: none !important; }
}

/* ---------- Адаптив ---------- */
@media (max-width: 900px) {
  .cart-content { grid-template-columns: 1fr; }
  .summary { position: static; }
}

@media (max-width: 600px) {
  .cart-page { padding: 30px 14px 60px; }

  .cart-item {
    flex-wrap: wrap;
    gap: 14px;
    padding: 14px;
  }

  .item-image { width: 80px; height: 80px; }
  .item-info { flex-basis: calc(100% - 100px); }

  .item-controls {
    flex-direction: row;
    align-items: center;
    justify-content: space-between;
    width: 100%;
  }

  .item-info h2 { font-size: 16px; }
}
</style>
