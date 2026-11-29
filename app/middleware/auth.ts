export default defineNuxtRouteMiddleware(async () => {
  try {
    const requestFetch = useRequestFetch()
    await requestFetch('/api/admin')
  } catch {
    return navigateTo('/login')
  }
})