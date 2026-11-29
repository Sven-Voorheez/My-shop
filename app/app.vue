<script setup lang="ts">
const { loadFavorites } = useFavorites()

onMounted(() => {
  loadFavorites()
})
</script>

<template>
  <NuxtLayout>
    <NuxtPage />
  </NuxtLayout>
</template>