<template>
  <div class="w-full h-full"></div>
</template>

<script>
import { legacyPageContext } from '~/utils/nuxtCompat'
export default defineNuxtComponent({
  asyncData(nuxtApp) {
    const { redirect } = legacyPageContext(nuxtApp)
    return redirect('/bookshelf')
  },
  data() {
    return {}
  },
  computed: {},
  methods: {}
})
</script>
