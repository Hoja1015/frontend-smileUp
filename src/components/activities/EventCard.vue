<template>
  <div class="card" @click="$emit('join', event)">
    <div class="date">
      <div class="day">{{ event.day }}</div>
      <div class="month">{{ event.month }}</div>
    </div>
    <div class="info">
      <div class="name">{{ event.name }}</div>
      <div class="meta">{{ event.meta }}</div>
      <div class="tag">+{{ event.xp }} XP par participation</div>
    </div>
  </div>
</template>

<script setup>
defineProps({ event: Object })
defineEmits(['join'])
</script>

<style scoped>
.card      { background:var(--surface); border:1px solid var(--border); border-radius:16px; padding:18px; margin-bottom:12px; display:flex; gap:16px; cursor:pointer; transition:border-color .2s, transform .15s; }
.card:hover{ border-color:var(--accent2); transform:translateY(-2px); }
.date      { display:flex; flex-direction:column; align-items:center; justify-content:center; background:var(--surface2); border-radius:12px; padding:12px 14px; min-width:58px; }
.day       { font-family:'Syne',sans-serif; font-size:24px; font-weight:800; line-height:1; }
.month     { font-size:11px; color:var(--muted); text-transform:uppercase; letter-spacing:.5px; }
.name      { font-family:'Syne',sans-serif; font-size:15px; font-weight:700; margin-bottom:4px; }
.meta      { font-size:12px; color:var(--muted); margin-bottom:10px; }
.tag       { display:inline-flex; background:rgba(67,233,123,.1); border:1px solid rgba(67,233,123,.3); border-radius:6px; padding:3px 9px; font-size:11px; color:var(--accent3); font-weight:600; }
</style>