export default defineEventHandler((event) => {
  const config = useRuntimeConfig(event)

  return {
    message: 'Hello from server',
    appName: config.public.appName,
    secretExists: Boolean(config.appSecret)
  }
})