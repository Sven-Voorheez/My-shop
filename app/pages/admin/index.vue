<script setup lang="ts">
definePageMeta({
  middleware: 'auth'
})

async function logout() {
  try {
    await $fetch('/api/logout', {
      method: 'POST'
    })

    useState<boolean>('isLoggedIn').value = false
    await navigateTo('/login')
  } catch {
    alert('Не удалось выйти')
  }
}
</script>

<template>
  <div>
    <h2>Welcome to Admin Dashboard</h2>
    <button @click="logout">Выйти</button>
  </div>
</template>