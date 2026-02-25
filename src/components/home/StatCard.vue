<template>
  <div class="card">
    <div class="card-label">{{ label }}</div>
    <div v-if="badge" class="card-badge">{{ badge }}</div>
    <div class="card-value">{{ value }}</div>
    <div v-if="sub" class="card-sub">{{ sub }}</div>
    <div v-if="bottom" class="card-bottom">
      <span v-if="live" class="live-dot" /> {{ bottom }}
    </div>
    <div v-if="progress !== undefined" class="prog-wrap">
      <div class="prog-labels">
        <span>XP</span><span>{{ progressLabel }}</span>
      </div>
      <div class="prog-bar">
        <div class="prog-fill" :style="{ width: progress + '%' }" />
      </div>
    </div>
  </div>
</template>

<script setup>
defineProps({
  label: String, badge: String, value: String,
  sub: String, bottom: String, live: Boolean,
  progress: Number, progressLabel: String
})
</script>

<style scoped>
.card        { background:var(--surface); border:1px solid var(--border); border-radius:18px; padding:18px; overflow:hidden; }
.card-label  { font-size:11px; color:var(--muted); font-weight:600; text-transform:uppercase; letter-spacing:.7px; margin-bottom:8px; }
.card-badge  { font-size:32px; margin-bottom:4px; }
.card-value  { font-family:'Syne',sans-serif; font-size:28px; font-weight:800; line-height:1; }
.card-sub    { font-size:12px; color:var(--accent3); margin-top:5px; font-weight:500; }
.card-bottom { font-size:12px; color:var(--muted); margin-top:8px; display:flex; align-items:center; gap:4px; }
.live-dot    { display:inline-block; width:7px; height:7px; background:var(--accent3); border-radius:50%; animation:pulse 1.5s infinite; }
.prog-wrap   { margin-top:10px; }
.prog-labels { display:flex; justify-content:space-between; font-size:11px; color:var(--muted); margin-bottom:6px; }
.prog-bar    { height:5px; background:var(--border); border-radius:999px; overflow:hidden; }
.prog-fill   { height:100%; border-radius:999px; background:linear-gradient(90deg,var(--accent),var(--accent2)); transition:width .8s ease; }
@keyframes pulse { 0%,100%{opacity:1} 50%{opacity:.35} }
</style>