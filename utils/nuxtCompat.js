// Helpers that keep the Nuxt 2 plugin shape ({ app, store, ... }, inject) working on Nuxt 4

/**
 * Nuxt 2 style context for a plugin
 * @param {import('#app').NuxtApp} nuxtApp
 */
export function legacyContext(nuxtApp) {
  if (!nuxtApp._legacyApp) {
    nuxtApp._legacyApp = { router: nuxtApp.$router }
  }
  const store = nuxtApp.$store
  const app = nuxtApp._legacyApp
  return {
    app,
    store,
    get $axios() {
      return nuxtApp.$axios
    },
    get $db() {
      return nuxtApp.$db
    },
    get $socket() {
      return nuxtApp.$socket
    },
    get $localStore() {
      return nuxtApp.$localStore
    }
  }
}

/**
 * Nuxt 2 inject(): exposes $key on components, the app context and the store
 * @param {import('#app').NuxtApp} nuxtApp
 */
export function legacyInject(nuxtApp) {
  const ctx = legacyContext(nuxtApp)
  return (key, value) => {
    nuxtApp.provide(key, value)
    ctx.app['$' + key] = value
    if (ctx.store) ctx.store['$' + key] = value
  }
}

/**
 * Nuxt 2 Vue.prototype.$x = y
 * @param {import('#app').NuxtApp} nuxtApp
 * @param {Object<string, any>} globals
 */
export function setGlobals(nuxtApp, globals) {
  Object.assign(nuxtApp.vueApp.config.globalProperties, globals)
}

/**
 * Nuxt 2 asyncData context ({ app, store, params, query, route, redirect }) for defineNuxtComponent pages
 * @param {import('#app').NuxtApp} nuxtApp
 */
export function legacyPageContext(nuxtApp) {
  const route = nuxtApp.$router.currentRoute.value
  const { app, store } = legacyContext(nuxtApp)
  return {
    app,
    store,
    route,
    params: route.params,
    query: route.query,
    // Nuxt 2 stopped rendering the page on redirect; keep the page pending while the router moves on
    redirect(path) {
      navigateTo(path, { replace: true })
      return new Promise(() => {})
    }
  }
}
