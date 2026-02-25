<template>
  <div class="tabs">
    <button
      v-for="tab in tabs"
      :key="tab.id"
      :class="['tab', { active: modelValue === tab.id }]"
      @click="$emit('update:modelValue', tab.id)"
    >{{ tab.label }}</button>
  </div>
</template>

<script setup>
defineProps({ tabs: Array, modelValue: String })
defineEmits(['update:modelValue'])
</script>

<style scoped>
.tabs { display:flex; gap:8px; margin-bottom:20px; overflow-x:auto; padding-bottom:2px; }
.tabs::-webkit-scrollbar { display:none; }
.tab  { background:var(--surface); border:1.5px solid var(--border); border-radius:999px; padding:7px 16px; font-size:13px; font-weight:600; cursor:pointer; white-space:nowrap; transition:all .2s; color:var(--muted); }
.tab.active { background:var(--accent); border-color:var(--accent); color:white; }
</style>