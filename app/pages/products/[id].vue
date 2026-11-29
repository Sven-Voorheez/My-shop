<script setup lang="ts">
const route = useRoute()
const productId = Number(route.params.id)
const { data, pending, error } = await useFetch<{
    id: number;
    name: string;
    price: number;
    description: string;
    category: string;
    imageUrl: string;
}>(`/api/products/${productId}`)



const { favorites, toggleFavorite } = useFavorites()



const { addToCart } = useCart();

function handleBuy() {
    if (!data.value) return;

    addToCart({
        id: data.value.id,
        name: data.value.name,
        price: data.value.price,
        imageUrl: data.value.imageUrl,
    });

    alert('Товар добавлен в корзину!');
}
</script>

<template>
    <main class="product-page">
        <p v-if="pending">Загрузка товара...</p>

        <p v-else-if="error">
            Не удалось загрузить товар.
        </p>

        <div v-else-if="data" class="product-details">
            <img
                v-if="data.imageUrl"
                :src="data.imageUrl"
                :alt="data.name"
                class="product-image"
            />

            <div>
                <span class="category">{{ data.category }}</span>
                <h1>{{ data.name }}</h1>
                <p>{{ data.description }}</p>
                <p class="price">${{ data.price }}</p>

                <button @click="toggleFavorite(data.id)">
                    {{ favorites.includes(data.id)
                        ? 'Удалить из избранного'
                        : 'В избранное' }}
                </button>

                <button @click="handleBuy()">
                    В корзину
                </button>
            </div>
        </div>

        <p v-else>Товар не найден.</p>

        <NuxtLink to="/">← Назад в каталог</NuxtLink>
    </main>
</template>

<style scoped>
.product-page {
    max-width: 1000px;
    margin: 40px auto;
    padding: 20px;
    font-family: Arial, sans-serif;
}

.product-details {
    display: grid;
    grid-template-columns: 1fr 1fr;
    gap: 30px;
    align-items: start;
    margin-bottom: 25px;
}

.product-image {
    width: 100%;
    max-height: 420px;
    object-fit: contain;
    border-radius: 16px;
    background: #f8fafc;
}

.category {
    color: #2563eb;
    background: #dbeafe;
    padding: 6px 12px;
    border-radius: 20px;
}

.price {
    color: #16a34a;
    font-size: 28px;
    font-weight: bold;
}

button {
    padding: 12px 18px;
    margin: 8px 8px 8px 0;
    border: none;
    border-radius: 8px;
    background: #2563eb;
    color: white;
    cursor: pointer;
}

@media (max-width: 650px) {
    .product-details {
        grid-template-columns: 1fr;
    }
}
</style>
