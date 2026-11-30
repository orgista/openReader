export default defineNuxtRouteMiddleware((to) => {
  const store = useNuxtApp().$store
  // If the user is not authenticated
  if (!store.state.user.user) {
    return navigateTo(`/connect?redirect=${to.path}`)
  }
})
