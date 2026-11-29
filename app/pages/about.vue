<script setup lang="ts">
useSeoMeta({
  title: 'О нас | My Nuxt Shop',
  description: 'Узнайте больше о нашем интернет-магазине'
})

const features = [
  {
    icon: '🚀',
    title: 'Быстро и удобно',
    description: 'Простой интерфейс и комфортные покупки.'
  },
  {
    icon: '🛍️',
    title: 'Удобный каталог',
    description: 'Находите товары и добавляйте их в избранное.'
  },
  {
    icon: '🔒',
    title: 'Безопасность',
    description: 'Защищённая административная панель и управление заказами.'
  }
]

const steps = [
  { title: 'Выбирайте', description: 'Ищите по названию, фильтруйте по категориям и сортируйте по цене.' },
  { title: 'Сохраняйте', description: 'Добавляйте понравившееся в избранное, чтобы вернуться к нему позже.' },
  { title: 'Оформляйте', description: 'Кладите товары в корзину и завершайте покупку в пару кликов.' }
]
</script>

<template>
  <div class="about-page">
    <div class="glow glow-1" aria-hidden="true" />
    <div class="glow glow-2" aria-hidden="true" />

    <div class="container">
      <!-- HERO -->
      <section class="hero">
        <span class="tag"><i class="dot" /> О нашем магазине</span>
        <h1>Больше, чем просто <span class="gradient-text">интернет-магазин.</span></h1>
        <p>
          Мы создаём удобное пространство для покупок,
          где всё необходимое находится всего в паре кликов.
        </p>
        <NuxtLink to="/" class="btn btn-primary">
          Перейти к покупкам <span aria-hidden="true">→</span>
        </NuxtLink>
      </section>

      <!-- FEATURES -->
      <section class="features">
        <article
          v-for="(feature, i) in features"
          :key="feature.title"
          class="feature-card"
          :style="{ animationDelay: `${i * 90}ms` }"
        >
          <div class="icon">{{ feature.icon }}</div>
          <h2>{{ feature.title }}</h2>
          <p>{{ feature.description }}</p>
        </article>
      </section>

      <!-- HOW IT WORKS -->
      <section class="steps-section">
        <h2 class="section-title">Как это работает</h2>
        <ol class="steps">
          <li v-for="(step, i) in steps" :key="step.title" class="step">
            <span class="step-number">{{ i + 1 }}</span>
            <div>
              <h3>{{ step.title }}</h3>
              <p>{{ step.description }}</p>
            </div>
          </li>
        </ol>
      </section>

      <!-- CTA -->
      <section class="cta">
        <h2>Наша цель — сделать покупки проще.</h2>
        <NuxtLink to="/" class="btn btn-ghost">Вернуться на главную</NuxtLink>
      </section>
    </div>
  </div>
</template>

<style scoped>
.about-page {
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
  padding: 70px 6% 90px;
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
  width: 520px;
  height: 520px;
  border-radius: 50%;
  filter: blur(120px);
  opacity: 0.2;
  pointer-events: none;
}

.glow-1 { top: -140px; left: 50%; margin-left: -520px; background: var(--accent); }
.glow-2 { top: 260px; right: -200px; background: var(--accent-2); }

/* ---------- Hero ---------- */
.hero {
  max-width: 850px;
  margin: 30px auto 90px;
  text-align: center;
}

.tag {
  display: inline-flex;
  align-items: center;
  gap: 8px;
  padding: 8px 16px;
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
  margin: 24px 0 18px;
  font-size: clamp(36px, 6vw, 66px);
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
  max-width: 600px;
  margin: 0 auto 32px;
  color: var(--muted);
  font-size: 18px;
  line-height: 1.7;
}

/* ---------- Кнопки ---------- */
.btn {
  display: inline-flex;
  align-items: center;
  gap: 8px;
  padding: 14px 26px;
  border: 1px solid transparent;
  border-radius: 13px;
  font-weight: 700;
  text-decoration: none;
  transition: transform 0.2s, filter 0.2s, border-color 0.2s;
}

.btn:hover { transform: translateY(-2px); }
.btn span { display: inline-block; transition: transform 0.2s; }
.btn:hover span { transform: translateX(4px); }

.btn-primary {
  background: linear-gradient(135deg, var(--accent), var(--accent-2));
  box-shadow: 0 12px 30px -12px rgba(56, 189, 248, 0.6);
  color: #07101f;
}

.btn-ghost {
  border-color: var(--border-strong);
  background: rgba(15, 23, 42, 0.6);
  color: var(--text);
}

.btn-ghost:hover { border-color: var(--accent); }

/* ---------- Features ---------- */
.features {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(240px, 1fr));
  gap: 22px;
}

.feature-card {
  padding: 30px;
  border: 1px solid var(--border);
  border-radius: 22px;
  background: linear-gradient(180deg, var(--surface-2), var(--surface));
  transition: transform 0.25s, border-color 0.25s, box-shadow 0.25s;
  animation: rise 0.6s both;
}

@keyframes rise {
  from { opacity: 0; transform: translateY(18px); }
  to { opacity: 1; transform: none; }
}

.feature-card:hover {
  transform: translateY(-6px);
  border-color: rgba(56, 189, 248, 0.55);
  box-shadow: 0 18px 40px -18px rgba(56, 189, 248, 0.35);
}

.icon {
  display: grid;
  width: 56px;
  height: 56px;
  place-items: center;
  border: 1px solid var(--border-strong);
  border-radius: 16px;
  background: rgba(56, 189, 248, 0.08);
  font-size: 28px;
}

.feature-card h2 {
  margin: 20px 0 10px;
  font-size: 20px;
}

.feature-card p {
  margin: 0;
  color: var(--muted);
  line-height: 1.6;
}

/* ---------- Steps ---------- */
.steps-section {
  margin-top: 100px;
}

.section-title {
  margin: 0 0 32px;
  font-size: clamp(26px, 4vw, 34px);
  letter-spacing: -0.02em;
  text-align: center;
}

.steps {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(240px, 1fr));
  gap: 22px;
  margin: 0;
  padding: 0;
  list-style: none;
}

.step {
  display: flex;
  align-items: flex-start;
  gap: 16px;
  padding: 24px;
  border: 1px dashed var(--border-strong);
  border-radius: 20px;
  background: rgba(15, 23, 42, 0.5);
}

.step-number {
  display: grid;
  flex-shrink: 0;
  width: 38px;
  height: 38px;
  place-items: center;
  border-radius: 12px;
  background: linear-gradient(135deg, var(--accent), var(--accent-2));
  color: #07101f;
  font-weight: 800;
}

.step h3 { margin: 0 0 6px; font-size: 18px; }
.step p { margin: 0; color: var(--muted); line-height: 1.55; font-size: 15px; }

/* ---------- CTA ---------- */
.cta {
  margin-top: 100px;
  padding: 56px 24px;
  border: 1px solid var(--border-strong);
  border-radius: 28px;
  background:
    radial-gradient(600px 220px at 50% 0%, rgba(56, 189, 248, 0.16), transparent 70%),
    var(--surface);
  text-align: center;
}

.cta h2 {
  margin: 0 0 24px;
  font-size: clamp(24px, 4vw, 36px);
  letter-spacing: -0.02em;
}

/* ---------- Адаптив ---------- */
@media (max-width: 600px) {
  .about-page { padding: 40px 16px 60px; }
  .hero { margin: 20px auto 60px; }
  .steps-section, .cta { margin-top: 64px; }
  .cta { padding: 40px 18px; }
}

@media (prefers-reduced-motion: reduce) {
  * { animation: none !important; transition: none !important; }
}
</style>