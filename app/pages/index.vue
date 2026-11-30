<script setup lang="ts">
const { data: products, pending, error } = await useFetch('/api/products', {
    key: 'products'
})

const { favorites, toggleFavorite } = useFavorites()
const { cart, addToCart } = useCart()

type Product = NonNullable<typeof products.value>[number]

/* ---------- Toasts (вместо alert) ---------- */
type Toast = { id: number; text: string; type: 'success' | 'error' }
const toasts = ref<Toast[]>([])

function notify(text: string, type: Toast['type'] = 'success') {
    const id = Date.now() + Math.random()
    toasts.value.push({ id, text, type })
    setTimeout(() => {
        toasts.value = toasts.value.filter(t => t.id !== id)
    }, 3200)
}

/* ---------- Фильтры ---------- */
const search = ref('')
const selectedCategory = ref('Все')
const sortOrder = ref('default')

const categories = computed(() => [
    'Все',
    ...new Set(products.value?.map(product => product.category) ?? [])
])

const sortedProducts = computed(() => {
    const query = search.value.trim().toLowerCase()

    const result = (products.value ?? []).filter(product => {
        const matchesSearch = product.name.toLowerCase().includes(query)
        const matchesCategory =
            selectedCategory.value === 'Все' || product.category === selectedCategory.value
        return matchesSearch && matchesCategory
    })

    if (sortOrder.value === 'asc') result.sort((a, b) => a.price - b.price)
    else if (sortOrder.value === 'desc') result.sort((a, b) => b.price - a.price)

    return result
})

const hasActiveFilters = computed(
    () => search.value !== '' || selectedCategory.value !== 'Все' || sortOrder.value !== 'default'
)

function resetFilters() {
    search.value = ''
    selectedCategory.value = 'Все'
    sortOrder.value = 'default'
}

const cartCount = computed(() =>
    cart.value.reduce((sum, item) => sum + item.quantity, 0)
)

const priceFormatter = new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: 'USD',
    minimumFractionDigits: 0, // $800 вместо $800.00
    maximumFractionDigits: 2  // но $799.99 останется как есть
})
const formatPrice = (value: number) => priceFormatter.format(Number(value))

function pluralize(n: number) {
    const mod10 = n % 10
    const mod100 = n % 100
    if (mod10 === 1 && mod100 !== 11) return 'товар'
    if (mod10 >= 2 && mod10 <= 4 && (mod100 < 12 || mod100 > 14)) return 'товара'
    return 'товаров'
}

function handleAddToCart(product: Product) {
    addToCart({
        id: product.id,
        name: product.name,
        price: product.price,
        imageUrl: product.imageUrl
    })
    notify(`«${product.name}» добавлен в корзину`)
}

/* ---------- Битые картинки → заглушка ---------- */
const brokenImages = reactive(new Set<number>())

/* ---------- Админ ---------- */
const isAdmin = ref(false)

onMounted(async () => {
    window.addEventListener('keydown', onKeydown)
    try {
        await $fetch('/api/admin')
        isAdmin.value = true
    } catch {
        isAdmin.value = false
    }
})

onBeforeUnmount(() => {
    window.removeEventListener('keydown', onKeydown)
    document.body.style.overflow = ''
})

function onKeydown(e: KeyboardEvent) {
    if (e.key === 'Escape') showAddModal.value = false
}

/* ---------- Добавление ---------- */
const showAddModal = ref(false)
const name = ref('')
const description = ref('')
const category = ref('Другое')
const imageUrl = ref('')
const price = ref(0)
const isAdding = ref(false)
const isUploading = ref(false)

// Блокируем прокрутку страницы под открытой модалкой (важно на телефонах)
watch(showAddModal, open => {
    document.body.style.overflow = open ? 'hidden' : ''
})

function resetAddForm() {
    name.value = ''
    description.value = ''
    category.value = 'Другое'
    imageUrl.value = ''
    price.value = 0
}

async function addProduct() {
    if (isAdding.value || isUploading.value) return

    if (!name.value.trim() || !Number.isFinite(price.value) || price.value < 0) {
        notify('Проверь название и цену товара', 'error')
        return
    }

    try {
        isAdding.value = true

        await $fetch('/api/products', {
            method: 'POST',
            body: {
                name: name.value.trim(),
                description: description.value.trim(),
                category: category.value.trim() || 'Другое',
                imageUrl: imageUrl.value,
                price: price.value
            }
        })

        resetAddForm()
        showAddModal.value = false
        await refreshNuxtData('products')
        notify('Товар добавлен')
    } catch (e) {
        notify('Не удалось добавить товар', 'error')
        console.error(e)
    } finally {
        isAdding.value = false
    }
}

/* ---------- Удаление ---------- */
const deletingId = ref<number | null>(null)

async function deleteProduct(id: number) {
    if (deletingId.value !== null) return
    if (!confirm('Точно удалить этот товар?')) return

    try {
        deletingId.value = id
        await $fetch(`/api/products/${id}`, { method: 'DELETE' })
        await refreshNuxtData('products')
        notify('Товар удалён')
    } catch (e) {
        notify('Не удалось удалить товар', 'error')
        console.error(e)
    } finally {
        deletingId.value = null
    }
}

/* ---------- Редактирование ---------- */
const editingId = ref<number | null>(null)
const isSaving = ref(false)
const isEditUploading = ref(false)

const editName = ref('')
const editDescription = ref('')
const editCategory = ref('')
const editImageUrl = ref('')
const editPrice = ref(0)

function startEdit(product: Product) {
    if (editingId.value !== null) return

    editingId.value = product.id
    editName.value = product.name
    editDescription.value = product.description
    editCategory.value = product.category
    editImageUrl.value = product.imageUrl
    editPrice.value = product.price
}

function cancelEdit() {
    editingId.value = null
    editName.value = ''
    editDescription.value = ''
    editCategory.value = ''
    editImageUrl.value = ''
    editPrice.value = 0
}

async function editProduct(id: number) {
    if (editingId.value !== id || isSaving.value || isEditUploading.value) return

    if (!editName.value.trim()) {
        notify('Название товара не может быть пустым', 'error')
        return
    }

    if (!Number.isFinite(editPrice.value) || editPrice.value < 0) {
        notify('Цена должна быть корректной', 'error')
        return
    }

    try {
        isSaving.value = true

        await $fetch(`/api/products/${id}`, {
            method: 'PATCH',
            body: {
                name: editName.value.trim(),
                description: editDescription.value.trim(),
                category: editCategory.value.trim() || 'Другое',
                imageUrl: editImageUrl.value,
                price: editPrice.value
            }
        })

        cancelEdit()
        await refreshNuxtData('products')
        notify('Изменения сохранены')
    } catch (e) {
        notify('Не удалось сохранить товар', 'error')
        console.error(e)
    } finally {
        isSaving.value = false
    }
}

/* ---------- Загрузка изображений (общая логика) ---------- */
const ALLOWED_TYPES = ['image/jpeg', 'image/png', 'image/webp']
const MAX_IMAGE_SIZE = 5 * 1024 * 1024

async function uploadImage(file: File): Promise<string> {
    const formData = new FormData()
    formData.append('image', file)

    const result = await $fetch<{ imageUrl: string }>('/api/upload', {
        method: 'POST',
        body: formData
    })

    return result.imageUrl
}

async function handleImageSelect(event: Event, mode: 'add' | 'edit') {
    const input = event.target as HTMLInputElement
    const file = input.files?.[0]

    if (!file) return

    if (!ALLOWED_TYPES.includes(file.type)) {
        notify('Разрешены только JPG, PNG и WEBP', 'error')
        input.value = ''
        return
    }

    if (file.size > MAX_IMAGE_SIZE) {
        notify('Размер изображения не должен превышать 5 МБ', 'error')
        input.value = ''
        return
    }

    const busy = mode === 'add' ? isUploading : isEditUploading
    const target = mode === 'add' ? imageUrl : editImageUrl

    try {
        busy.value = true
        target.value = await uploadImage(file)
    } catch (e) {
        notify('Не удалось загрузить изображение', 'error')
        console.error(e)
        input.value = ''
    } finally {
        busy.value = false
    }
}
</script>

<template>
    <main class="shop-page">
        <!-- Фоновые световые пятна -->
        <div class="glow glow-1" aria-hidden="true" />
        <div class="glow glow-2" aria-hidden="true" />

        <div class="container">
            <!-- HERO -->
            <section class="hero">
                <div class="hero-text">
                    <span class="tag"><i class="dot" /> Добро пожаловать в магазин</span>
                    <h1>Найди то, что <span class="gradient-text">тебе нравится.</span></h1>
                    <p>Выбирай товары, добавляй в избранное и оформляй покупки за пару кликов.</p>
                </div>

                <div class="hero-actions">
                    <NuxtLink to="/favourites" class="action-link">
                        <span class="action-icon" aria-hidden="true">❤️</span>
                        <span>Избранное</span>
                        <span v-if="favorites.length" class="badge">{{ favorites.length }}</span>
                    </NuxtLink>
                    <NuxtLink to="/cart" class="action-link primary">
                        <span class="action-icon" aria-hidden="true">🛒</span>
                        <span>Корзина</span>
                        <span class="badge">{{ cartCount }}</span>
                    </NuxtLink>
                </div>
            </section>

            <!-- КАТАЛОГ -->
            <section class="catalog">
                <div class="section-heading">
                    <div>
                        <h2>Наши товары</h2>
                        <p>
                            <template v-if="!pending && !error">
                                {{ sortedProducts.length }} {{ pluralize(sortedProducts.length) }}
                            </template>
                            <template v-else>Найди что-нибудь интересное</template>
                        </p>
                    </div>

                    <button v-if="isAdmin" class="btn btn-primary" @click="showAddModal = true">
                        ＋ Добавить товар
                    </button>
                </div>

                <!-- Фильтры (на телефоне прилипают к верху экрана) -->
                <div class="filters">
                    <div class="toolbar">
                        <div class="search-box">
                            <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor"
                                stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
                                <circle cx="11" cy="11" r="7" />
                                <path d="m20 20-3.5-3.5" />
                            </svg>
                            <input v-model="search" type="search" placeholder="Поиск товаров..."
                                aria-label="Поиск товаров" />
                        </div>

                        <select v-model="sortOrder" aria-label="Сортировка">
                            <option value="default">По умолчанию</option>
                            <option value="asc">Цена ↑ дешевле</option>
                            <option value="desc">Цена ↓ дороже</option>
                        </select>
                    </div>

                    <div class="chips" role="group" aria-label="Категории">
                        <button v-for="item in categories" :key="item" type="button" class="chip"
                            :class="{ active: selectedCategory === item }"
                            :aria-pressed="selectedCategory === item" @click="selectedCategory = item">
                            {{ item === 'Все' ? 'Все категории' : item }}
                        </button>
                    </div>
                </div>

                <!-- Загрузка: скелетоны -->
                <div v-if="pending" class="products-grid" aria-busy="true">
                    <div v-for="n in 8" :key="n" class="product-card skeleton-card">
                        <div class="skeleton skeleton-img" />
                        <div class="skeleton-body">
                            <div class="skeleton skeleton-line short" />
                            <div class="skeleton skeleton-line" />
                            <div class="skeleton skeleton-line medium" />
                        </div>
                    </div>
                </div>

                <!-- Ошибка -->
                <div v-else-if="error" class="state-box error">
                    <div class="state-icon">⚠️</div>
                    <h3>Не удалось загрузить товары</h3>
                    <p>{{ error.message }}</p>
                    <button class="btn btn-ghost" @click="refreshNuxtData('products')">Попробовать снова</button>
                </div>

                <!-- Пусто -->
                <div v-else-if="sortedProducts.length === 0" class="state-box">
                    <div class="state-icon">📦</div>
                    <h3>Товары не найдены</h3>
                    <p>Попробуй изменить поиск или фильтры.</p>
                    <button v-if="hasActiveFilters" class="btn btn-ghost" @click="resetFilters">
                        Сбросить фильтры
                    </button>
                </div>

                <!-- Сетка товаров -->
                <TransitionGroup v-else name="grid" tag="div" class="products-grid">
                    <article v-for="product in sortedProducts" :key="product.id" class="product-card">
                        <template v-if="editingId !== product.id">
                            <div class="product-image-wrapper">
                                <!-- Вся картинка кликабельна: удобно пальцем -->
                                <NuxtLink :to="`/products/${product.id}`" class="image-link"
                                    :aria-label="`Открыть: ${product.name}`">
                                    <img v-if="product.imageUrl && !brokenImages.has(product.id)"
                                        :src="product.imageUrl" :alt="product.name" class="product-image"
                                        width="400" height="400" loading="lazy" decoding="async"
                                        @error="brokenImages.add(product.id)" />
                                    <div v-else class="product-icon" aria-hidden="true">📦</div>
                                </NuxtLink>

                                <span class="category-chip">{{ product.category }}</span>

                                <button type="button" class="favorite-btn"
                                    :class="{ active: favorites.includes(product.id) }"
                                    :aria-label="favorites.includes(product.id) ? 'Убрать из избранного' : 'Добавить в избранное'"
                                    @click="toggleFavorite(product.id)">
                                    {{ favorites.includes(product.id) ? '❤️' : '🤍' }}
                                </button>
                            </div>

                            <div class="product-info">
                                <h3>{{ product.name }}</h3>

                                <p class="description">{{ product.description || 'Без описания' }}</p>

                                <NuxtLink :to="`/products/${product.id}`" class="details-link">
                                    Подробнее <span aria-hidden="true">→</span>
                                </NuxtLink>

                                <div class="product-bottom">
                                    <strong class="price">{{ formatPrice(product.price) }}</strong>

                                    <button class="btn btn-primary btn-sm btn-cart" @click="handleAddToCart(product)">
                                        <span aria-hidden="true">🛒</span> В корзину
                                    </button>
                                </div>
                            </div>

                            <div v-if="isAdmin" class="admin-actions">
                                <button class="btn btn-ghost btn-sm" @click="startEdit(product)">
                                    ✏️ Редактировать
                                </button>
                                <button class="btn btn-danger btn-sm" :disabled="deletingId === product.id"
                                    @click="deleteProduct(product.id)">
                                    {{ deletingId === product.id ? 'Удаляем...' : '🗑 Удалить' }}
                                </button>
                            </div>
                        </template>

                        <div v-else-if="isAdmin" class="edit-form">
                            <h3>Редактирование товара</h3>

                            <input v-model="editName" placeholder="Название" />
                            <textarea v-model="editDescription" placeholder="Описание" />
                            <input v-model="editCategory" placeholder="Категория" />

                            <label class="file-input">
                                <input type="file" accept="image/jpeg,image/png,image/webp"
                                    @change="handleImageSelect($event, 'edit')" />
                                <span>📷 Выбрать изображение</span>
                            </label>

                            <p v-if="isEditUploading" class="upload-status">Загрузка изображения...</p>

                            <img v-if="editImageUrl" :src="editImageUrl" alt="Предпросмотр" class="image-preview" />

                            <input v-model.number="editPrice" type="number" min="0" step="0.01" placeholder="Цена" />

                            <div class="edit-buttons">
                                <button class="btn btn-primary" :disabled="isSaving || isEditUploading"
                                    @click="editProduct(product.id)">
                                    {{ isSaving ? 'Сохраняем...' : 'Сохранить' }}
                                </button>
                                <button class="btn btn-ghost" @click="cancelEdit">Отмена</button>
                            </div>
                        </div>
                    </article>
                </TransitionGroup>
            </section>
        </div>

        <!-- МОДАЛКА ДОБАВЛЕНИЯ -->
        <Teleport to="body">
            <Transition name="modal">
                <div v-if="isAdmin && showAddModal" class="modal-overlay" @click.self="showAddModal = false">
                    <div class="modal" role="dialog" aria-modal="true" aria-labelledby="add-title">
                        <div class="modal-header">
                            <div>
                                <h2 id="add-title">Добавить товар</h2>
                                <p>Заполни информацию о новом товаре</p>
                            </div>
                            <button class="close-btn" aria-label="Закрыть" @click="showAddModal = false">✕</button>
                        </div>

                        <form class="add-form" @submit.prevent="addProduct">
                            <input v-model="name" type="text" placeholder="Название товара" required />
                            <textarea v-model="description" placeholder="Описание товара" />
                            <input v-model="category" type="text" placeholder="Категория" />

                            <label class="file-input">
                                <input type="file" accept="image/jpeg,image/png,image/webp"
                                    @change="handleImageSelect($event, 'add')" />
                                <span>📷 Выбрать изображение (JPG, PNG, WEBP до 5 МБ)</span>
                            </label>

                            <p v-if="isUploading" class="upload-status">Загружаем изображение...</p>

                            <img v-if="imageUrl" :src="imageUrl" alt="Предпросмотр товара" class="image-preview" />

                            <input v-model.number="price" type="number" min="0" step="0.01" placeholder="Цена"
                                required />

                            <button type="submit" class="btn btn-primary btn-lg" :disabled="isAdding || isUploading">
                                {{ isAdding ? 'Добавляем...' : '＋ Добавить товар' }}
                            </button>
                        </form>
                    </div>
                </div>
            </Transition>
        </Teleport>

        <!-- ТОСТЫ -->
        <Teleport to="body">
            <TransitionGroup name="toast" tag="div" class="toasts" aria-live="polite">
                <div v-for="toast in toasts" :key="toast.id" class="toast" :class="toast.type">
                    <span>{{ toast.type === 'success' ? '✅' : '⚠️' }}</span>
                    {{ toast.text }}
                </div>
            </TransitionGroup>
        </Teleport>
    </main>
</template>

<style scoped>
/* Переменные нужны и телепортированным в body элементам (модалка, тосты) */
.shop-page,
.modal-overlay,
.toasts {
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
}

.shop-page {
    position: relative;
    min-height: 100vh;
    min-height: 100dvh;
    padding: 40px 6% 80px;
    /* clip вместо hidden: не ломает position: sticky у фильтров */
    overflow-x: clip;
    color: var(--text);
    background: var(--bg);
    -webkit-tap-highlight-color: transparent;
}

.container {
    position: relative;
    z-index: 1;
    max-width: 1320px;
    margin: 0 auto;
}

/* Видимый фокус для клавиатуры */
.shop-page :focus-visible,
.modal-overlay :focus-visible {
    outline: 2px solid var(--accent);
    outline-offset: 2px;
}

/* ---------- Фон ---------- */
.glow {
    position: absolute;
    z-index: 0;
    width: 520px;
    height: 520px;
    border-radius: 50%;
    filter: blur(120px);
    opacity: 0.22;
    pointer-events: none;
}

.glow-1 {
    top: -160px;
    left: -120px;
    background: var(--accent);
}

.glow-2 {
    top: 120px;
    right: -180px;
    background: var(--accent-2);
}

/* ---------- Hero ---------- */
.hero {
    display: flex;
    align-items: center;
    justify-content: space-between;
    flex-wrap: wrap;
    gap: 30px;
    margin: 20px 0 56px;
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
    max-width: 700px;
    margin: 20px 0 14px;
    font-size: clamp(32px, 5.5vw, 62px);
    line-height: 1.08;
    letter-spacing: -0.03em;
}

.gradient-text {
    background: linear-gradient(90deg, var(--accent), var(--accent-2));
    -webkit-background-clip: text;
    background-clip: text;
    color: transparent;
}

.hero p {
    max-width: 520px;
    margin: 0;
    color: var(--muted);
    font-size: 17px;
    line-height: 1.6;
}

.hero-actions {
    display: flex;
    flex-wrap: wrap;
    gap: 12px;
}

.action-link {
    display: inline-flex;
    align-items: center;
    gap: 9px;
    padding: 13px 20px;
    border: 1px solid var(--border-strong);
    border-radius: 14px;
    background: rgba(15, 23, 42, 0.6);
    color: var(--text);
    font-weight: 600;
    text-decoration: none;
    backdrop-filter: blur(8px);
    transition: transform 0.2s, border-color 0.2s, background 0.2s;
}

.action-link.primary {
    border-color: transparent;
    background: linear-gradient(135deg, var(--accent), var(--accent-2));
    color: #07101f;
}

.badge {
    min-width: 22px;
    padding: 2px 7px;
    border-radius: 999px;
    background: rgba(255, 255, 255, 0.14);
    font-size: 12px;
    text-align: center;
}

.action-link.primary .badge {
    background: rgba(7, 16, 31, 0.85);
    color: var(--accent);
}

/* ---------- Заголовок секции ---------- */
.section-heading {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 15px;
    margin-bottom: 24px;
}

.section-heading h2 {
    margin: 0 0 6px;
    font-size: 30px;
    letter-spacing: -0.02em;
}

.section-heading p {
    margin: 0;
    color: var(--muted);
}

/* ---------- Кнопки ---------- */
.btn {
    padding: 11px 18px;
    border: 1px solid transparent;
    border-radius: 11px;
    cursor: pointer;
    font: inherit;
    font-weight: 700;
    transition: transform 0.15s, filter 0.2s, background 0.2s;
}

.btn:active:not(:disabled) {
    transform: scale(0.97);
}

.btn-sm { padding: 9px 13px; font-size: 14px; }
.btn-lg { padding: 15px; font-size: 16px; }

.btn-primary {
    background: linear-gradient(135deg, var(--accent), var(--accent-2));
    color: #07101f;
}

.btn-ghost {
    border-color: var(--border-strong);
    background: var(--surface-2);
    color: var(--text);
}

.btn-danger {
    background: rgba(239, 68, 68, 0.15);
    border-color: rgba(239, 68, 68, 0.35);
    color: #fca5a5;
}

.btn:disabled { opacity: 0.5; cursor: not-allowed; }

/* ---------- Панель фильтров ---------- */
.toolbar {
    display: flex;
    gap: 12px;
    margin-bottom: 16px;
}

.search-box {
    position: relative;
    flex: 1;
    min-width: 0;
    color: var(--muted);
}

.search-box svg {
    position: absolute;
    top: 50%;
    left: 15px;
    transform: translateY(-50%);
    pointer-events: none;
}

.toolbar .search-box input {
    padding-left: 46px;
}

.toolbar input,
.toolbar select,
.add-form input:not([type='file']),
.add-form textarea,
.edit-form input:not([type='file']),
.edit-form textarea {
    width: 100%;
    box-sizing: border-box;
    padding: 13px 16px;
    border: 1px solid var(--border-strong);
    border-radius: 12px;
    outline: none;
    background: var(--surface);
    color: var(--text);
    font: inherit;
    transition: border-color 0.2s, box-shadow 0.2s;
}

.toolbar select { width: auto; min-width: 200px; cursor: pointer; }

.toolbar input:focus,
.toolbar select:focus,
.add-form input:focus,
.add-form textarea:focus,
.edit-form input:focus,
.edit-form textarea:focus {
    border-color: var(--accent);
    box-shadow: 0 0 0 3px rgba(56, 189, 248, 0.15);
}

/* ---------- Чипы категорий ---------- */
.chips {
    display: flex;
    gap: 8px;
    margin-bottom: 28px;
    padding-bottom: 4px;
    overflow-x: auto;
    scrollbar-width: none;
    -webkit-overflow-scrolling: touch;
}

.chips::-webkit-scrollbar { display: none; }

.chip {
    flex-shrink: 0;
    padding: 9px 16px;
    border: 1px solid var(--border);
    border-radius: 999px;
    background: var(--surface);
    color: var(--muted);
    cursor: pointer;
    font: inherit;
    font-size: 14px;
    font-weight: 600;
    white-space: nowrap;
    transition: all 0.2s;
}

.chip.active {
    border-color: transparent;
    background: linear-gradient(135deg, var(--accent), var(--accent-2));
    color: #07101f;
}

/* ---------- Сетка ---------- */
.products-grid {
    position: relative;
    display: grid;
    grid-template-columns: repeat(auto-fill, minmax(250px, 1fr));
    gap: 22px;
}

.product-card {
    display: flex;
    flex-direction: column;
    overflow: hidden;
    border: 1px solid var(--border);
    border-radius: 20px;
    background: linear-gradient(180deg, var(--surface-2), var(--surface));
    transition: transform 0.25s, border-color 0.25s, box-shadow 0.25s;
}

/* ---------- Фото товара ---------- */
.product-image-wrapper {
    position: relative;
    aspect-ratio: 5 / 4;
    overflow: hidden;
    /* мягкий «студийный» фон вместо глухого белого */
    background: radial-gradient(circle at 50% 30%, #ffffff 0%, #eaf0f8 70%, #dde6f2 100%);
}

.image-link {
    position: absolute;
    inset: 0;
    display: grid;
    padding: 8%;
    place-items: center;
}

.product-image {
    width: 100%;
    height: 100%;
    object-fit: contain;
    /* белый фон у фото растворяется в «студийном» фоне */
    mix-blend-mode: multiply;
    transition: transform 0.4s;
}

.product-icon {
    display: grid;
    width: 100%;
    height: 100%;
    place-items: center;
    border-radius: 12px;
    background: #cbd5e1;
    font-size: 56px;
}

.category-chip {
    position: absolute;
    top: 12px;
    left: 12px;
    max-width: calc(100% - 68px);
    padding: 5px 11px;
    overflow: hidden;
    border-radius: 999px;
    background: rgba(7, 11, 22, 0.78);
    color: var(--accent);
    font-size: 12px;
    font-weight: 600;
    text-overflow: ellipsis;
    white-space: nowrap;
    backdrop-filter: blur(6px);
    pointer-events: none;
}

.favorite-btn {
    position: absolute;
    top: 10px;
    right: 10px;
    display: grid;
    width: 40px;
    height: 40px;
    place-items: center;
    border: none;
    border-radius: 50%;
    background: rgba(255, 255, 255, 0.95);
    box-shadow: 0 4px 12px rgba(0, 0, 0, 0.18);
    cursor: pointer;
    font-size: 18px;
    transition: transform 0.2s;
}

.favorite-btn.active { animation: pop 0.35s; }

@keyframes pop {
    50% { transform: scale(1.3); }
}

.product-info {
    display: flex;
    flex: 1;
    flex-direction: column;
    padding: 18px;
}

.product-info h3 {
    margin: 0 0 8px;
    display: -webkit-box;
    overflow: hidden;
    font-size: 18px;
    line-height: 1.3;
    -webkit-line-clamp: 2;
    line-clamp: 2;
    -webkit-box-orient: vertical;
}

.description {
    display: -webkit-box;
    min-height: 42px;
    margin: 0;
    overflow: hidden;
    color: var(--muted);
    font-size: 14px;
    line-height: 1.5;
    -webkit-line-clamp: 2;
    line-clamp: 2;
    -webkit-box-orient: vertical;
}

.details-link {
    display: inline-block;
    margin: 10px 0 0;
    padding: 4px 0;
    color: var(--accent);
    font-size: 14px;
    font-weight: 600;
    text-decoration: none;
}

.details-link span { display: inline-block; transition: transform 0.2s; }

.product-bottom {
    display: flex;
    align-items: center;
    justify-content: space-between;
    flex-wrap: wrap;
    gap: 10px;
    margin-top: auto;
    padding-top: 16px;
}

.price {
    font-size: 22px;
    letter-spacing: -0.02em;
    font-variant-numeric: tabular-nums;
}

/* Hover-эффекты только там, где есть мышь (на телефонах «залипают») */
@media (hover: hover) {
    .action-link:hover {
        transform: translateY(-2px);
        border-color: var(--accent);
    }

    .btn:hover:not(:disabled) { filter: brightness(1.12); }
    .chip:hover { color: var(--text); border-color: var(--border-strong); }

    .product-card:hover {
        transform: translateY(-6px);
        border-color: rgba(56, 189, 248, 0.55);
        box-shadow: 0 18px 40px -18px rgba(56, 189, 248, 0.35);
    }

    .product-card:hover .product-image { transform: scale(1.06); }
    .favorite-btn:hover { transform: scale(1.12); }
    .details-link:hover span { transform: translateX(4px); }
    .close-btn:hover { color: var(--text); border-color: var(--accent); }
    .file-input:hover { border-color: var(--accent); color: var(--accent); }
}

/* ---------- Админ ---------- */
.admin-actions {
    display: flex;
    gap: 8px;
    padding: 0 18px 18px;
}

.admin-actions .btn { flex: 1; }

.edit-form {
    display: flex;
    flex-direction: column;
    gap: 12px;
    padding: 18px;
}

.edit-form h3 { margin: 0; }

.edit-buttons { display: flex; gap: 8px; }
.edit-buttons .btn { flex: 1; }

.file-input {
    display: block;
    padding: 14px;
    border: 1.5px dashed var(--border-strong);
    border-radius: 12px;
    color: var(--muted);
    cursor: pointer;
    font-size: 14px;
    text-align: center;
    transition: border-color 0.2s, color 0.2s;
}

.file-input input { display: none; }

.upload-status { margin: 0; color: var(--accent); font-size: 14px; }

.image-preview {
    width: 160px;
    height: 160px;
    padding: 8px;
    border: 1px solid var(--border-strong);
    border-radius: 14px;
    background: white;
    object-fit: contain;
}

/* ---------- Состояния ---------- */
.state-box {
    padding: 56px 24px;
    border: 1px dashed var(--border-strong);
    border-radius: 20px;
    background: rgba(15, 23, 42, 0.5);
    color: var(--muted);
    text-align: center;
}

.state-box.error { border-color: rgba(239, 68, 68, 0.45); }
.state-icon { font-size: 48px; }
.state-box h3 { margin: 12px 0 6px; color: var(--text); }
.state-box p { margin: 0 0 18px; }

/* ---------- Скелетон ---------- */
.skeleton-card { pointer-events: none; }

.skeleton {
    background: linear-gradient(90deg, #17223a 25%, #1f2d4a 50%, #17223a 75%);
    background-size: 200% 100%;
    animation: shimmer 1.4s infinite linear;
}

@keyframes shimmer {
    to { background-position: -200% 0; }
}

.skeleton-img { aspect-ratio: 5 / 4; }
.skeleton-body { display: grid; gap: 12px; padding: 18px; }
.skeleton-line { height: 14px; border-radius: 7px; }
.skeleton-line.short { width: 40%; }
.skeleton-line.medium { width: 70%; }

/* ---------- Модалка ---------- */
.modal-overlay {
    position: fixed;
    inset: 0;
    z-index: 100;
    display: grid;
    padding: 20px;
    overflow-y: auto;
    place-items: center;
    background: rgba(3, 6, 14, 0.72);
    backdrop-filter: blur(6px);
}

.modal {
    width: 100%;
    max-width: 540px;
    padding: 28px;
    border: 1px solid var(--border-strong);
    border-radius: 22px;
    background: var(--surface);
    box-shadow: 0 30px 80px -20px rgba(0, 0, 0, 0.7);
    color: var(--text);
}

.modal-header {
    display: flex;
    align-items: flex-start;
    justify-content: space-between;
    gap: 12px;
    margin-bottom: 22px;
}

.modal-header h2 { margin: 0 0 4px; font-size: 24px; }
.modal-header p { margin: 0; color: var(--muted); }

.close-btn {
    flex-shrink: 0;
    width: 40px;
    height: 40px;
    border: 1px solid var(--border-strong);
    border-radius: 50%;
    background: var(--surface-2);
    color: var(--muted);
    cursor: pointer;
    transition: color 0.2s, border-color 0.2s;
}

.add-form { display: grid; gap: 14px; }
.add-form textarea,
.edit-form textarea { min-height: 90px; resize: vertical; }

/* ---------- Тосты ---------- */
.toasts {
    position: fixed;
    right: 20px;
    bottom: 20px;
    z-index: 200;
    display: flex;
    flex-direction: column;
    gap: 10px;
    pointer-events: none;
}

.toast {
    display: flex;
    align-items: center;
    gap: 10px;
    max-width: 340px;
    padding: 13px 18px;
    border: 1px solid var(--border-strong);
    border-radius: 14px;
    background: rgba(15, 23, 42, 0.95);
    box-shadow: 0 12px 30px rgba(0, 0, 0, 0.45);
    color: #f1f5f9;
    font-size: 14px;
    backdrop-filter: blur(10px);
}

.toast.success { border-left: 3px solid #22c55e; }
.toast.error { border-left: 3px solid var(--danger); }

/* ---------- Анимации ---------- */
.grid-enter-active,
.grid-leave-active { transition: all 0.3s; }
.grid-move { transition: transform 0.3s; }
.grid-enter-from,
.grid-leave-to { opacity: 0; transform: scale(0.94); }
.grid-leave-active { position: absolute; }

.modal-enter-active,
.modal-leave-active { transition: opacity 0.25s; }
.modal-enter-active .modal,
.modal-leave-active .modal { transition: transform 0.25s; }
.modal-enter-from,
.modal-leave-to { opacity: 0; }
.modal-enter-from .modal,
.modal-leave-to .modal { transform: translateY(20px) scale(0.97); }

.toast-enter-active,
.toast-leave-active { transition: all 0.3s; }
.toast-enter-from,
.toast-leave-to { opacity: 0; transform: translateX(30px); }

@media (prefers-reduced-motion: reduce) {
    * { animation: none !important; transition: none !important; }
}

/* ---------- Адаптив: большие экраны ---------- */
@media (min-width: 1500px) {
    .products-grid { grid-template-columns: repeat(auto-fill, minmax(280px, 1fr)); gap: 26px; }
}

/* ---------- Адаптив: планшеты ---------- */
@media (max-width: 750px) {
    .hero { text-align: center; justify-content: center; margin-bottom: 36px; }
    .hero p { margin: 0 auto; }
    .hero-text { display: flex; flex-direction: column; align-items: center; }

    /* две кнопки hero в один ряд на всю ширину */
    .hero-actions {
        display: grid;
        grid-template-columns: 1fr 1fr;
        width: 100%;
    }

    .action-link { justify-content: center; padding: 14px 12px; }

    .section-heading { flex-wrap: wrap; }
    .section-heading h2 { font-size: 26px; }

    /* поиск и сортировка — в один ряд, блок прилипает к верху */
    .filters {
        position: sticky;
        top: 0;
        z-index: 20;
        margin: 0 -14px 20px;
        padding: 10px 14px 4px;
        border-bottom: 1px solid var(--border);
        background: rgba(7, 11, 22, 0.88);
        backdrop-filter: blur(14px);
    }

    .toolbar { gap: 8px; margin-bottom: 10px; }
    .toolbar select { width: 132px; min-width: 0; padding-right: 8px; }
    .chips { margin-bottom: 8px; }

    /* 16px — иначе iOS Safari приближает страницу при фокусе на поле */
    .toolbar input,
    .toolbar select,
    .add-form input:not([type='file']),
    .add-form textarea,
    .edit-form input:not([type='file']),
    .edit-form textarea { font-size: 16px; }
}

/* ---------- Адаптив: телефоны ---------- */
@media (max-width: 600px) {
    .shop-page { padding: 24px 14px 60px; }

    .section-heading .btn { width: 100%; }

    .products-grid {
        grid-template-columns: repeat(2, minmax(0, 1fr));
        gap: 12px;
    }

    .product-card { border-radius: 16px; }

    /* квадратное фото — больше места для товара на узкой карточке */
    .product-image-wrapper,
    .skeleton-img { aspect-ratio: 1 / 1; }

    .image-link { padding: 10%; }

    .category-chip {
        top: 8px;
        left: 8px;
        max-width: calc(100% - 52px);
        padding: 3px 8px;
        font-size: 10.5px;
    }

    .favorite-btn { top: 6px; right: 6px; width: 36px; height: 36px; font-size: 16px; }

    .product-info { padding: 12px; }
    .product-info h3 { margin-bottom: 6px; font-size: 14.5px; }

    .description { min-height: 0; font-size: 12.5px; line-height: 1.45; }

    .details-link { margin-top: 6px; font-size: 13px; }

    .product-bottom { align-items: stretch; flex-direction: column; gap: 8px; padding-top: 10px; }
    .price { font-size: 17px; }
    .product-bottom .btn { width: 100%; padding: 10px 8px; font-size: 13.5px; }

    .skeleton-body { padding: 12px; }

    .admin-actions { flex-direction: column; padding: 0 12px 12px; }

    /* модалка выезжает снизу, как «шторка» */
    .modal-overlay { padding: 0; place-items: end center; }

    .modal {
        max-width: none;
        max-height: 92vh;
        max-height: 92dvh;
        padding: 20px 18px calc(20px + env(safe-area-inset-bottom));
        overflow-y: auto;
        border-bottom: none;
        border-radius: 22px 22px 0 0;
    }

    .modal-enter-from .modal,
    .modal-leave-to .modal { transform: translateY(40px); }

    .toasts {
        right: 12px;
        left: 12px;
        bottom: calc(12px + env(safe-area-inset-bottom));
    }

    .toast { max-width: none; }
}

/* ---------- Адаптив: очень узкие экраны ---------- */
@media (max-width: 340px) {
    .products-grid { grid-template-columns: 1fr; }
    .product-image-wrapper,
    .skeleton-img { aspect-ratio: 5 / 4; }
}
</style>
