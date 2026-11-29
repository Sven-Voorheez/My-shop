<script setup lang="ts">
const route = useRoute()
const { favorites } = useFavorites()
const { cart } = useCart()

type NavLink = {
  label: string
  to: string
  icon: string
  badge?: 'favorites' | 'cart'
}

const links: NavLink[] = [
  { label: 'Главная', to: '/', icon: '🏠' },
  { label: 'О нас', to: '/about', icon: '✨' },
  { label: 'Избранное', to: '/favourites', icon: '❤️', badge: 'favorites' },
  { label: 'Корзина', to: '/cart', icon: '🛒', badge: 'cart' }
]

const cartCount = computed(() =>
  cart.value.reduce((sum, item) => sum + item.quantity, 0)
)

function badgeValue(key?: 'favorites' | 'cart') {
  if (key === 'favorites') return favorites.value.length
  if (key === 'cart') return cartCount.value
  return 0
}

function isActive(to: string) {
  return to === '/' ? route.path === '/' : route.path.startsWith(to)
}

// Состояние входа: ставится на странице логина, а при обновлении страницы
// восстанавливается проверкой /api/admin (как на главной).
const isLoggedIn = useState<boolean>('isLoggedIn', () => false)

onMounted(async () => {
  if (isLoggedIn.value) return
  try {
    await $fetch('/api/admin')
    isLoggedIn.value = true
  } catch {
    isLoggedIn.value = false
  }
})

const year = new Date().getFullYear()
</script>

<template>
  <div class="site-layout">
    <header class="site-header">
      <div class="header-inner">
        <NuxtLink to="/" class="logo" aria-label="My Shop — на главную">
          <span class="logo-icon">N</span>
          <span class="logo-text">My <strong>Shop</strong></span>
        </NuxtLink>

        <nav class="navigation" aria-label="Основная навигация">
          <NuxtLink
            v-for="link in links"
            :key="link.to"
            :to="link.to"
            :class="{ active: isActive(link.to) }"
            :aria-current="isActive(link.to) ? 'page' : undefined"
          >
            <span class="nav-icon" aria-hidden="true">{{ link.icon }}</span>
            <span class="nav-label">{{ link.label }}</span>
            <span v-if="badgeValue(link.badge)" class="badge">
              {{ badgeValue(link.badge) }}
            </span>
          </NuxtLink>
        </nav>

        <NuxtLink
          :to="isLoggedIn ? '/admin' : '/login'"
          class="admin-link"
          :class="{ 'is-admin': isLoggedIn }"
        >
          <span aria-hidden="true">{{ isLoggedIn ? '⚙️' : '🔑' }}</span>
          {{ isLoggedIn ? 'Админка' : 'Войти' }}
        </NuxtLink>
      </div>
    </header>

    <main class="site-main">
      <slot />
    </main>

    <footer class="site-footer">
      <div class="footer-inner">
        <div class="footer-top">
          <div class="footer-about">
            <div class="footer-brand">
              <span class="logo-icon">N</span>
              <strong>My Shop</strong>
            </div>
            <p>Удобные покупки. Простые решения.</p>
          </div>

          <nav class="footer-links" aria-label="Навигация в подвале">
            <NuxtLink v-for="link in links" :key="link.to" :to="link.to">
              {{ link.label }}
            </NuxtLink>
          </nav>
        </div>

        <div class="footer-bottom">
          <span>© {{ year }} My Shop. Все права защищены.</span>
        </div>
      </div>
    </footer>
  </div>
</template>

<style scoped>
.site-layout {
  --bg: #070b16;
  --surface: #0f172a;
  --surface-2: #131d33;
  --border: #1e2a42;
  --border-strong: #2d3d5c;
  --text: #f1f5f9;
  --muted: #8b9ab5;
  --accent: #38bdf8;
  --accent-2: #818cf8;

  min-height: 100vh;
  display: flex;
  flex-direction: column;
  color: var(--text);
  background: var(--bg);
}

/* ---------- Header ---------- */
.site-header {
  position: sticky;
  top: 0;
  z-index: 100;
  border-bottom: 1px solid var(--border);
  background: rgba(7, 11, 22, 0.72);
  backdrop-filter: blur(18px) saturate(160%);
  -webkit-backdrop-filter: blur(18px) saturate(160%);
}

.header-inner {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 20px;
  max-width: 1250px;
  margin: 0 auto;
  padding: 14px 6%;
}

.logo,
.footer-brand {
  display: flex;
  align-items: center;
  gap: 11px;
  color: var(--text);
  text-decoration: none;
  font-size: 19px;
  letter-spacing: -0.01em;
}

.logo strong {
  background: linear-gradient(90deg, var(--accent), var(--accent-2));
  -webkit-background-clip: text;
  background-clip: text;
  color: transparent;
}

.logo-icon {
  display: grid;
  width: 38px;
  height: 38px;
  place-items: center;
  border-radius: 12px;
  background: linear-gradient(135deg, var(--accent), var(--accent-2));
  box-shadow: 0 6px 18px -6px rgba(56, 189, 248, 0.6);
  color: #07101f;
  font-weight: 900;
  transition: transform 0.25s;
}

.logo:hover .logo-icon {
  transform: rotate(-8deg) scale(1.06);
}

/* ---------- Navigation ---------- */
.navigation {
  display: flex;
  align-items: center;
  gap: 6px;
  padding: 5px;
  border: 1px solid var(--border);
  border-radius: 14px;
  background: rgba(15, 23, 42, 0.6);
}

.navigation a {
  display: inline-flex;
  align-items: center;
  gap: 8px;
  padding: 9px 14px;
  border-radius: 10px;
  color: var(--muted);
  font-size: 14px;
  font-weight: 600;
  text-decoration: none;
  transition: background 0.2s, color 0.2s;
}

.navigation a:hover {
  background: var(--surface-2);
  color: var(--text);
}

.navigation a.active {
  background: linear-gradient(135deg, rgba(56, 189, 248, 0.18), rgba(129, 140, 248, 0.18));
  box-shadow: inset 0 0 0 1px rgba(56, 189, 248, 0.35);
  color: var(--accent);
}

.nav-icon {
  display: none;
  font-size: 16px;
}

.badge {
  min-width: 20px;
  padding: 1px 7px;
  border-radius: 999px;
  background: linear-gradient(135deg, var(--accent), var(--accent-2));
  color: #07101f;
  font-size: 12px;
  font-weight: 800;
  line-height: 18px;
  text-align: center;
}

/* ---------- Кнопка входа / админки ---------- */
.admin-link {
  display: inline-flex;
  align-items: center;
  gap: 8px;
  flex-shrink: 0;
  padding: 10px 16px;
  border: 1px solid var(--border-strong);
  border-radius: 12px;
  background: rgba(15, 23, 42, 0.6);
  color: var(--text);
  font-size: 14px;
  font-weight: 700;
  text-decoration: none;
  transition: transform 0.2s, border-color 0.2s, filter 0.2s;
}

.admin-link:hover {
  transform: translateY(-2px);
  border-color: var(--accent);
}

.admin-link.is-admin {
  border-color: transparent;
  background: linear-gradient(135deg, var(--accent), var(--accent-2));
  color: #07101f;
}

/* ---------- Main ---------- */
.site-main {
  flex: 1;
}

/* ---------- Footer ---------- */
.site-footer {
  border-top: 1px solid var(--border);
  background: linear-gradient(180deg, var(--bg), #050810);
}

.footer-inner {
  max-width: 1250px;
  margin: 0 auto;
  padding: 44px 6% 28px;
}

.footer-top {
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
  flex-wrap: wrap;
  gap: 28px;
}

.footer-about p {
  margin: 12px 0 0;
  color: var(--muted);
}

.footer-links {
  display: flex;
  flex-wrap: wrap;
  gap: 8px 22px;
}

.footer-links a {
  color: var(--muted);
  font-size: 14px;
  text-decoration: none;
  transition: color 0.2s;
}

.footer-links a:hover {
  color: var(--accent);
}

.footer-bottom {
  margin-top: 32px;
  padding-top: 20px;
  border-top: 1px solid var(--border);
  color: #5b6b86;
  font-size: 13px;
}

/* ---------- Адаптив ---------- */
@media (max-width: 700px) {
  .header-inner {
    flex-wrap: wrap;
    justify-content: space-between;
    padding: 12px 14px;
  }

  .navigation {
    order: 3;
    width: 100%;
    justify-content: space-between;
  }

  .admin-link {
    padding: 8px 13px;
    font-size: 13px;
  }

  .navigation a {
    flex: 1;
    flex-direction: column;
    justify-content: center;
    gap: 3px;
    padding: 8px 4px;
    font-size: 11px;
  }

  .nav-icon {
    display: block;
  }

  .badge {
    position: absolute;
    transform: translate(16px, -14px);
    min-width: 18px;
    padding: 0 5px;
    font-size: 11px;
    line-height: 16px;
  }

  .navigation a {
    position: relative;
  }

  .logo-text {
    font-size: 18px;
  }

  .footer-top {
    flex-direction: column;
    align-items: center;
    text-align: center;
  }

  .footer-brand {
    justify-content: center;
  }

  .footer-links {
    justify-content: center;
  }

  .footer-bottom {
    text-align: center;
  }
}

@media (prefers-reduced-motion: reduce) {
  * {
    transition: none !important;
  }
}
</style>