<script setup lang="ts">
const route = useRoute()

const links = [
  { label: 'Dashboard', to: '/admin', icon: '📊' }
]

function isActive(to: string) {
  return to === '/admin' ? route.path === '/admin' : route.path.startsWith(to)
}
</script>

<template>
  <div class="admin-layout">
    <header class="admin-header">
      <div class="header-left">
        <span class="logo-icon">N</span>
        <h1>Admin <span>Panel</span></h1>
      </div>

      <NuxtLink to="/" class="back-link">
        <span aria-hidden="true">←</span> Вернуться в магазин
      </NuxtLink>
    </header>

    <div class="admin-body">
      <aside class="admin-sidebar">
        <p class="sidebar-title">Меню</p>
        <nav aria-label="Навигация админки">
          <NuxtLink
            v-for="link in links"
            :key="link.to"
            :to="link.to"
            :class="{ active: isActive(link.to) }"
            :aria-current="isActive(link.to) ? 'page' : undefined"
          >
            <span class="nav-icon" aria-hidden="true">{{ link.icon }}</span>
            <span>{{ link.label }}</span>
          </NuxtLink>
        </nav>
      </aside>

      <main class="admin-main">
        <slot />
      </main>
    </div>
  </div>
</template>

<style scoped>
.admin-layout {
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
.admin-header {
  position: sticky;
  top: 0;
  z-index: 50;
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 16px;
  padding: 14px 30px;
  border-bottom: 1px solid var(--border);
  background: rgba(7, 11, 22, 0.75);
  backdrop-filter: blur(18px) saturate(160%);
  -webkit-backdrop-filter: blur(18px) saturate(160%);
}

.header-left {
  display: flex;
  align-items: center;
  gap: 12px;
}

.header-left h1 {
  margin: 0;
  font-size: 19px;
  letter-spacing: -0.01em;
}

.header-left h1 span {
  background: linear-gradient(90deg, var(--accent), var(--accent-2));
  -webkit-background-clip: text;
  background-clip: text;
  color: transparent;
}

.logo-icon {
  display: grid;
  width: 36px;
  height: 36px;
  place-items: center;
  border-radius: 11px;
  background: linear-gradient(135deg, var(--accent), var(--accent-2));
  color: #07101f;
  font-weight: 900;
}

.back-link {
  display: inline-flex;
  align-items: center;
  gap: 8px;
  padding: 9px 15px;
  border: 1px solid var(--border-strong);
  border-radius: 11px;
  background: var(--surface);
  color: var(--text);
  font-size: 14px;
  font-weight: 600;
  text-decoration: none;
  transition: border-color 0.2s, transform 0.2s;
}

.back-link span {
  display: inline-block;
  transition: transform 0.2s;
}

.back-link:hover {
  border-color: var(--accent);
}

.back-link:hover span {
  transform: translateX(-3px);
}

/* ---------- Body ---------- */
.admin-body {
  display: flex;
  flex: 1;
}

.admin-sidebar {
  position: sticky;
  top: 65px;
  align-self: flex-start;
  flex-shrink: 0;
  width: 230px;
  height: calc(100vh - 65px);
  padding: 24px 16px;
  border-right: 1px solid var(--border);
  background: var(--surface);
}

.sidebar-title {
  margin: 0 0 12px 12px;
  color: #5b6b86;
  font-size: 11px;
  font-weight: 700;
  letter-spacing: 1.5px;
  text-transform: uppercase;
}

.admin-sidebar nav {
  display: flex;
  flex-direction: column;
  gap: 4px;
}

.admin-sidebar a {
  display: flex;
  align-items: center;
  gap: 11px;
  padding: 11px 12px;
  border-radius: 11px;
  color: var(--muted);
  font-size: 14px;
  font-weight: 600;
  text-decoration: none;
  transition: background 0.2s, color 0.2s;
}

.admin-sidebar a:hover {
  background: var(--surface-2);
  color: var(--text);
}

.admin-sidebar a.active {
  background: linear-gradient(135deg, rgba(56, 189, 248, 0.18), rgba(129, 140, 248, 0.18));
  box-shadow: inset 0 0 0 1px rgba(56, 189, 248, 0.35);
  color: var(--accent);
}

.admin-main {
  flex: 1;
  min-width: 0;
  padding: 30px;
}

/* ---------- Адаптив ---------- */
@media (max-width: 800px) {
  .admin-header {
    padding: 12px 16px;
  }

  .back-link {
    padding: 8px 12px;
    font-size: 13px;
  }

  .admin-body {
    flex-direction: column;
  }

  .admin-sidebar {
    position: static;
    width: 100%;
    height: auto;
    padding: 12px 16px;
    border-right: none;
    border-bottom: 1px solid var(--border);
  }

  .sidebar-title {
    display: none;
  }

  .admin-sidebar nav {
    flex-direction: row;
    overflow-x: auto;
  }

  .admin-sidebar a {
    flex-shrink: 0;
  }

  .admin-main {
    padding: 20px 16px;
  }
}

@media (max-width: 480px) {
  .header-left h1 {
    font-size: 17px;
  }
}

@media (prefers-reduced-motion: reduce) {
  * {
    transition: none !important;
  }
}
</style>