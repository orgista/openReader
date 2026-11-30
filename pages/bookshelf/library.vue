<template>
  <bookshelf-lazy-bookshelf page="books" />
</template>

<script>
import { legacyPageContext } from '~/utils/nuxtCompat'
export default defineNuxtComponent({
  async asyncData(nuxtApp) {
    const { store, params, query } = legacyPageContext(nuxtApp)
    // Set filter by
    if (query.filter) {
      await store.dispatch('user/updateUserSettings', { mobileFilterBy: query.filter })
    }
    return {}
  }
})
</script>
