import pkg from './package.json'

export default defineNuxtConfig({
  compatibilityDate: '2026-11-30',

  // Keep the Nuxt 2 folder layout (pages/, components/, layouts/ ... at the repo root)
  srcDir: '.',
  dir: {
    public: 'public'
  },

  // Pages update fields of their asyncData objects in place (Nuxt 2 data was deeply reactive)
  experimental: {
    defaults: {
      useAsyncData: { deep: true }
    }
  },

  // Static SPA bundled into the Capacitor shells
  ssr: false,
  telemetry: false,
  devtools: { enabled: false },

  runtimeConfig: {
    public: {
      version: pkg.version,
      PROD: '1',
      ANDROID_APP_URL: 'https://play.google.com/store/apps/details?id=com.audiobookshelf.app',
      IOS_APP_URL: ''
    }
  },

  app: {
    // Capacitor serves the app from the web root
    baseURL: '/',
    buildAssetsDir: '/_nuxt/',
    head: {
      title: 'Audiobookshelf',
      htmlAttrs: {
        lang: 'en'
      },
      meta: [{ charset: 'utf-8' }, { name: 'viewport', content: 'viewport-fit=cover, width=device-width, initial-scale=1, user-scalable=no, maximum-scale=1' }, { name: 'description', content: '' }, { name: 'format-detection', content: 'telephone=no' }],
      link: [{ rel: 'icon', type: 'image/x-icon', href: '/favicon.ico' }]
    }
  },

  css: ['~/assets/tailwind.css', '~/assets/app.css'],

  // Components are registered by path, as in Nuxt 2 (components/modals/Dialog.vue -> <modals-dialog>)
  // global: some views pick a component by name at runtime (<component :is="'readers-epub-reader'">)
  components: [{ path: '~/components', pathPrefix: true, global: true }],

  // The utils folder holds plain modules that are imported explicitly
  imports: {
    scan: false
  },

  postcss: {
    plugins: {
      tailwindcss: {},
      autoprefixer: {}
    }
  },

  vite: {
    define: {
      'process.env.PROD': JSON.stringify('1')
    },
    optimizeDeps: {
      include: ['buffer', 'epubjs', 'socket.io-client', 'date-fns', 'date-fns/locale', 'vuex', 'vue-toastification', 'vuedraggable', 'vue-pdf-embed']
    }
  }
})
