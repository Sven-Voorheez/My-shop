<script setup lang="ts">
useSeoMeta({
  title: 'Вход | My Nuxt Shop',
  robots: 'noindex, nofollow'
})

const username = ref('')
const password = ref('')
const error = ref('')
const isLoading = ref(false)
const showPassword = ref(false)

async function login() {
  if (isLoading.value) return

  error.value = ''

  try {
    isLoading.value = true

    await $fetch('/api/login', {
      method: 'POST',
      body: {
        username: username.value,
        password: password.value,
      },
    })

    useState<boolean>('isLoggedIn').value = true
    await navigateTo('/admin')
  } catch {
    error.value = 'Неверный логин или пароль'
  } finally {
    isLoading.value = false
  }
}
</script>

<template>
  <main class="login-page">
    <div class="glow glow-1" aria-hidden="true" />
    <div class="glow glow-2" aria-hidden="true" />

    <div class="login-card">
      <div class="card-header">
        <span class="logo-icon">N</span>
        <h1>Вход в <span class="gradient-text">админку</span></h1>
        <p>Войдите, чтобы управлять товарами магазина</p>
      </div>

      <form @submit.prevent="login">
        <label class="field">
          <span>Логин</span>
          <input
            v-model="username"
            type="text"
            placeholder="Введите логин"
            autocomplete="username"
            required
            autofocus
          />
        </label>

        <label class="field">
          <span>Пароль</span>
          <div class="password-wrap">
            <input
              v-model="password"
              :type="showPassword ? 'text' : 'password'"
              placeholder="Введите пароль"
              autocomplete="current-password"
              required
            />
            <button
              type="button"
              class="toggle"
              :aria-label="showPassword ? 'Скрыть пароль' : 'Показать пароль'"
              @click="showPassword = !showPassword"
            >
              {{ showPassword ? '🙈' : '👁️' }}
            </button>
          </div>
        </label>

        <Transition name="fade">
          <p v-if="error" class="error" role="alert">⚠️ {{ error }}</p>
        </Transition>

        <button type="submit" class="submit" :disabled="isLoading">
          <span v-if="isLoading" class="spinner" aria-hidden="true" />
          {{ isLoading ? 'Входим...' : 'Войти' }}
        </button>
      </form>

      <NuxtLink to="/" class="back-link"><span aria-hidden="true">←</span> Вернуться в магазин</NuxtLink>
    </div>
  </main>
</template>

<style scoped>
.login-page {
  --bg: #070b16;
  --surface: #0f172a;
  --surface-2: #131d33;
  --border-strong: #2d3d5c;
  --text: #f1f5f9;
  --muted: #8b9ab5;
  --accent: #38bdf8;
  --accent-2: #818cf8;

  position: relative;
  display: grid;
  min-height: 100vh;
  padding: 40px 16px;
  overflow: hidden;
  place-items: center;
  color: var(--text);
  background: var(--bg);
}

/* ---------- Фон ---------- */
.glow {
  position: absolute;
  width: 480px;
  height: 480px;
  border-radius: 50%;
  filter: blur(120px);
  opacity: 0.22;
  pointer-events: none;
}

.glow-1 { top: -140px; left: -100px; background: var(--accent); }
.glow-2 { right: -140px; bottom: -140px; background: var(--accent-2); }

/* ---------- Карточка ---------- */
.login-card {
  position: relative;
  z-index: 1;
  width: 100%;
  max-width: 420px;
  padding: 36px 32px 28px;
  border: 1px solid var(--border-strong);
  border-radius: 26px;
  background:
    radial-gradient(420px 180px at 50% 0%, rgba(56, 189, 248, 0.12), transparent 70%),
    rgba(15, 23, 42, 0.85);
  box-shadow: 0 30px 80px -30px rgba(0, 0, 0, 0.7);
  backdrop-filter: blur(14px);
  animation: rise 0.5s both;
}

@keyframes rise {
  from { opacity: 0; transform: translateY(18px); }
  to { opacity: 1; transform: none; }
}

.card-header {
  margin-bottom: 28px;
  text-align: center;
}

.logo-icon {
  display: inline-grid;
  width: 52px;
  height: 52px;
  place-items: center;
  border-radius: 16px;
  background: linear-gradient(135deg, var(--accent), var(--accent-2));
  box-shadow: 0 10px 26px -8px rgba(56, 189, 248, 0.6);
  color: #07101f;
  font-size: 22px;
  font-weight: 900;
}

.card-header h1 {
  margin: 18px 0 8px;
  font-size: 26px;
  letter-spacing: -0.02em;
}

.gradient-text {
  background: linear-gradient(90deg, var(--accent), var(--accent-2));
  -webkit-background-clip: text;
  background-clip: text;
  color: transparent;
}

.card-header p {
  margin: 0;
  color: var(--muted);
  font-size: 14px;
}

/* ---------- Форма ---------- */
form {
  display: flex;
  flex-direction: column;
  gap: 18px;
}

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

input {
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

input::placeholder { color: #5b6b86; }

input:focus {
  border-color: var(--accent);
  box-shadow: 0 0 0 3px rgba(56, 189, 248, 0.15);
}

.password-wrap { position: relative; }
.password-wrap input { padding-right: 50px; }

.toggle {
  position: absolute;
  top: 50%;
  right: 8px;
  display: grid;
  width: 36px;
  height: 36px;
  transform: translateY(-50%);
  place-items: center;
  border: none;
  border-radius: 9px;
  background: transparent;
  cursor: pointer;
  font-size: 16px;
  transition: background 0.2s;
}

.toggle:hover { background: var(--surface-2); }

.error {
  margin: 0;
  padding: 11px 14px;
  border: 1px solid rgba(239, 68, 68, 0.4);
  border-radius: 11px;
  background: rgba(239, 68, 68, 0.12);
  color: #fca5a5;
  font-size: 14px;
}

.submit {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 10px;
  padding: 14px;
  border: none;
  border-radius: 13px;
  background: linear-gradient(135deg, var(--accent), var(--accent-2));
  box-shadow: 0 12px 30px -12px rgba(56, 189, 248, 0.6);
  color: #07101f;
  cursor: pointer;
  font: inherit;
  font-size: 16px;
  font-weight: 700;
  transition: transform 0.2s, filter 0.2s;
}

.submit:hover:not(:disabled) { transform: translateY(-2px); filter: brightness(1.08); }
.submit:active:not(:disabled) { transform: scale(0.98); }
.submit:disabled { opacity: 0.7; cursor: not-allowed; }

.spinner {
  width: 16px;
  height: 16px;
  border: 2px solid rgba(7, 16, 31, 0.3);
  border-top-color: #07101f;
  border-radius: 50%;
  animation: spin 0.7s linear infinite;
}

@keyframes spin {
  to { transform: rotate(360deg); }
}

.back-link {
  display: block;
  width: fit-content;
  margin: 22px auto 0;
  color: var(--muted);
  font-size: 14px;
  text-decoration: none;
  transition: color 0.2s;
}

.back-link:hover { color: var(--accent); }
.back-link span { display: inline-block; transition: transform 0.2s; }
.back-link:hover span { transform: translateX(-4px); }

.fade-enter-active,
.fade-leave-active { transition: opacity 0.25s, transform 0.25s; }
.fade-enter-from,
.fade-leave-to { opacity: 0; transform: translateY(-6px); }

@media (max-width: 480px) {
  .login-card { padding: 28px 20px 22px; }
}

@media (prefers-reduced-motion: reduce) {
  * { animation: none !important; transition: none !important; }
}
</style>