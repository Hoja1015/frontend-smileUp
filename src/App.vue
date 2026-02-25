<template>
  <div :data-theme="dark ? 'dark' : 'light'">
    <RouterView />
    <Toast />
    <ScrollTopBtn />
  </div>
</template>

<script setup>
import { RouterView } from 'vue-router'
import Toast         from '@/components/ui/Toast.vue'
import ScrollTopBtn  from '@/components/ui/ScrollTopBtn.vue'
import { useTheme }  from '@/composables/useTheme'

const { dark } = useTheme()
</script>