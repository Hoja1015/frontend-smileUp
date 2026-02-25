<template>
  <div class="bar">
    <div class="fill" :style="{ width: value + '%' }" />
  </div>
</template>

<script setup>
defineProps({ value: { type: Number, default: 0 } })
</script>

<style scoped>
.bar  { height:5px; background:var(--border); border-radius:999px; overflow:hidden; }
.fill { height:100%; border-radius:999px; background:linear-gradient(90deg,var(--accent),var(--accent2)); transition:width .8s ease; }
</style>