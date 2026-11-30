import Toast, { useToast } from 'vue-toastification'
import 'vue-toastification/dist/index.css'

const options = {
  hideProgressBar: true,
  position: 'bottom-center'
}

export default defineNuxtPlugin((nuxtApp) => {
  nuxtApp.vueApp.use(Toast, options)
  // vue-toastification 2 no longer adds this.$toast
  nuxtApp.provide('toast', useToast())
})
