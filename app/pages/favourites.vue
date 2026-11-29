
<script setup lang="ts">
const { favorites, toggleFavorite, loadFavorites } = useFavorites()
const { addToCart } = useCart()

const products = ref<any[]>([])
const loading = ref(true)

async function loadProducts() {
  try {
    const allProducts = await $fetch<any[]>('/api/products')
    products.value = allProducts.filter(product =>
      favorites.value.includes(product.id)
    )
  } catch {
    products.value = []
  } finally {
    loading.value = false
  }
}

function removeFavorite(id: number) {
  toggleFavorite(id)
  products.value = products.value.filter(product => product.id !== id)
}

onMounted(async () => {
  loadFavorites()
  await loadProducts()
})
</script>

<template>
  <div class="favorites-page">
    <section class="hero">
      <span class="tag">YOUR COLLECTION</span>
      <h1>Избранное <span>❤️</span></h1>
      <p>Всё, что тебе понравилось, в одном месте.</p>
    </section>

    <div v-if="loading" class="message">
      Загружаем избранное...
    </div>

    <div v-else-if="products.length === 0" class="empty">
      <div class="empty-icon">🤍</div>
      <h2>Пока здесь пусто</h2>
      <p>Добавляй понравившиеся товары, чтобы не потерять их.</p>
      <NuxtLink to="/" class="shop-btn">Перейти в магазин →</NuxtLink>
    </div>

    <section v-else class="products-grid">
      <article v-for="product in products" :key="product.id" class="product-card">
        <div class="image-wrapper">
          <img
            v-if="product.imageUrl"
            :src="product.imageUrl"
            :alt="product.name"
          />
          <div v-else class="placeholder">📦</div>

          <button class="remove-btn" @click="removeFavorite(product.id)">
            ❤️
          </button>
        </div>

        <div class="product-info">
          <span class="category">{{ product.category }}</span>
          <h2>{{ product.name }}</h2>
          <p class="description">{{ product.description }}</p>

          <div class="card-bottom">
            <strong>${{ Number(product.price).toFixed(2) }}</strong>
            <button
              class="cart-btn"
              @click="addToCart({
                id: product.id,
                name: product.name,
                price: product.price,
                imageUrl: product.imageUrl
              })"
            >
              🛒 В корзину
            </button>
          </div>
        </div>
      </article>
    </section>
  </div>
</template>

<style scoped>
.favorites-page {
  min-height: 100vh;
  padding: 55px 7%;
  color: #f8fafc;
  background: #0b1120;
}

.hero {
  margin: 25px auto 55px;
  text-align: center;
}

.tag {
  color: #38bdf8;
  font-size: 12px;
  letter-spacing: 2px;
}

.hero h1 {
  margin: 18px 0 10px;
  font-size: clamp(36px, 5vw, 52px);
}

.hero h1 span {
  color: #f43f5e;
}

.hero p,
.description,
.empty p {
  color: #94a3b8;
}

.products-grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(250px, 1fr));
  gap: 25px;
  max-width: 1200px;
  margin: auto;
}

.product-card {
  overflow: hidden;
  border: 1px solid #263449;
  border-radius: 18px;
  background: #111c30;
  transition: transform 0.2s, border-color 0.2s;
}

.product-card:hover {
  transform: translateY(-5px);
  border-color: #38bdf8;
}

.image-wrapper {
  position: relative;
  height: 220px;
  background: #1e293b;
}

.image-wrapper img {
  width: 100%;
  height: 100%;
   object-fit: contain;
}

.placeholder {
  display: grid;
  height: 100%;
  place-items: center;
  font-size: 55px;
}

.remove-btn {
  position: absolute;
  top: 12px;
  right: 12px;
  width: 42px;
  height: 42px;
  border: none;
  border-radius: 50%;
  background: #fff;
  cursor: pointer;
  font-size: 19px;
}

.product-info {
  padding: 20px;
}

.category {
  color: #38bdf8;
  font-size: 12px;
}

.product-info h2 {
  margin: 10px 0;
  font-size: 20px;
}

.description {
  min-height: 35px;
  font-size: 14px;
}

.card-bottom {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 10px;
  margin-top: 20px;
}

.card-bottom strong {
  font-size: 20px;
}

.cart-btn,
.shop-btn {
  padding: 11px 15px;
  border: none;
  border-radius: 10px;
  background: #38bdf8;
  color: #0b1120;
  font-weight: 600;
  cursor: pointer;
  text-decoration: none;
}

.empty,
.message {
  max-width: 600px;
  margin: 70px auto;
  text-align: center;
}

.empty-icon {
  font-size: 65px;
}

.empty h2 {
  font-size: 28px;
}

.shop-btn {
  display: inline-block;
  margin-top: 20px;
}

@media (max-width: 600px) {
  .favorites-page {
    padding: 35px 18px;
  }
}
</style>
