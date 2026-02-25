<template>
  <div class="row" @click="$emit('click')">
    <div class="left">
      <div class="icon" :style="{ background: bg }">{{ icon }}</div>
      {{ label }}
    </div>
    <div class="val">{{ value }}</div>
  </div>
</template>

<script setup>
defineProps({ icon: String, bg: String, label: String, value: String })
defineEmits(['click'])
</script>

<style scoped>
.row  { display:flex; align-items:center; justify-content:space-between; padding:11px 0; border-bottom:1px solid var(--border); cursor:pointer; transition:opacity .2s; }
.row:last-child { border-bottom:none; }
.row:hover { opacity:.75; }
.left { display:flex; align-items:center; gap:12px; font-size:14px; font-weight:500; }
.icon { width:32px; height:32px; border-radius:9px; display:flex; align-items:center; justify-content:center; font-size:15px; }
.val  { font-size:13px; color:var(--muted); }
</style>