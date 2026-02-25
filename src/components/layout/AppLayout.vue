<template>
  <div class="app-shell">
    <AppHeader />
    <MobileDrawer :open="drawerOpen" @close="drawerOpen = false" />
    <main class="app-main" ref="mainRef">
      <div class="page-inner">
        <slot />
      </div>
    </main>
    <AppFooter />
  </div>
</template>

<script setup>
import { ref, provide } from 'vue'
import AppHeader        from './AppHeader.vue'
import MobileDrawer     from './MobileDrawer.vue'
import AppFooter        from './AppFooter.vue'

const drawerOpen = ref(false)
const mainRef    = ref(null)

provide('toggleDrawer', () => { drawerOpen.value = !drawerOpen.value })
provide('mainRef', mainRef)
</script>

<style scoped>
.app-shell { display:flex; flex-direction:column; min-height:100vh; }
.app-main  { flex:1; overflow-y:auto; }
.page-inner{ max-width:860px; margin:0 auto; padding:24px 24px 40px; }
@media (max-width:640px) { .page-inner { padding:16px 16px 32px; } }
</style>