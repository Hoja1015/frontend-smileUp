<template>
  <Transition name="toast">
    <div v-if="visible" class="toast">{{ message }}</div>
  </Transition>
</template>

<script setup>
import { useToast } from '@/composables/useToast'
const { message, visible } = useToast()
</script>

<style scoped>
.toast { position:fixed; top:80px; left:50%; transform:translateX(-50%); background:var(--surface2); border:1px solid var(--accent); border-radius:12px; padding:12px 22px; font-size:14px; font-weight:600; color:var(--text); z-index:9999; white-space:nowrap; max-width:90vw; text-align:center; pointer-events:none; }
.toast-enter-active, .toast-leave-active { transition:all .3s ease; }
.toast-enter-from, .toast-leave-to { opacity:0; transform:translateX(-50%) translateY(-16px); }
</style>