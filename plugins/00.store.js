import { createStore } from 'vuex'
import * as rootModule from '../store/index.js'

// Nuxt 2 built a Vuex store from store/*.js; build the same namespaced store with Vuex 4
const moduleFiles = import.meta.glob('../store/*.js', { eager: true })

export default defineNuxtPlugin((nuxtApp) => {
  const modules = {}
  for (const [path, mod] of Object.entries(moduleFiles)) {
    const name = path.split('/').pop().replace(/\.js$/, '')
    if (name === 'index') continue
    modules[name] = {
      namespaced: true,
      state: mod.state || {},
      getters: mod.getters || {},
      mutations: mod.mutations || {},
      actions: mod.actions || {}
    }
  }

  const store = createStore({
    state: rootModule.state,
    getters: rootModule.getters || {},
    mutations: rootModule.mutations || {},
    actions: rootModule.actions || {},
    modules
  })
  store.$router = nuxtApp.$router

  nuxtApp.vueApp.use(store)
  nuxtApp.provide('store', store)
})
