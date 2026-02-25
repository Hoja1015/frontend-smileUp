<template>
  <Transition name="scroll-btn">
    <button v-if="visible" class="btn" @click="scrollTop">↑</button>
  </Transition>
</template>

<script setup>
import { ref, inject, onMounted, onUnmounted } from 'vue'

const visible = ref(false)
const mainRef = inject('mainRef', null)

function scrollTop() {
  mainRef?.value?.scrollTo({ top: 0, behavior: 'smooth' })
}

function onScroll() {
  visible.value = (mainRef?.value?.scrollTop || 0) > 200
}

onMounted(()   => mainRef?.value?.addEventListener('scroll', onScroll))
onUnmounted(() => mainRef?.value?.removeEventListener('scroll', onScroll))
</script>

<style scoped>
.btn { position:fixed; bottom:32px; right:24px; z-index:500; width:44px; height:44px; border-radius:50%; background:var(--accent); border:none; color:white; font-size:18px; cursor:pointer; box-shadow:0 4px 20px rgba(108,99,255,.5); display:flex; align-items:center; justify-content:center; }
.btn:hover { transform:translateY(-3px); }
.scroll-btn-enter-active, .scroll-btn-leave-active { transition:all .3s; }
.scroll-btn-enter-from, .scroll-btn-leave-to { opacity:0; transform:translateY(16px) scale(.8); }
</style>