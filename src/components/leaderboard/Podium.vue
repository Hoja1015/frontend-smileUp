<template>
  <div class="podium">
    <!-- 2nd -->
    <div class="col">
      <div class="av" :style="{ background: top3[1].color, borderColor: top3[1].color }">{{ top3[1].initials }}</div>
      <div class="pname">{{ top3[1].name }}</div>
      <div class="ppts">{{ top3[1].pts }} XP</div>
      <div class="base s2">2</div>
    </div>
    <!-- 1st -->
    <div class="col">
      <div class="crown">👑</div>
      <div class="av lg" :style="{ background: top3[0].color, borderColor: top3[0].color }">{{ top3[0].initials }}</div>
      <div class="pname">{{ top3[0].name }}</div>
      <div class="ppts gold">{{ top3[0].pts }} XP</div>
      <div class="base s1">1</div>
    </div>
    <!-- 3rd -->
    <div class="col">
      <div class="av" :style="{ background: top3[2].color, borderColor: top3[2].color }">{{ top3[2].initials }}</div>
      <div class="pname">{{ top3[2].name }}</div>
      <div class="ppts">{{ top3[2].pts }} XP</div>
      <div class="base s3">3</div>
    </div>
  </div>
</template>

<script setup lang="ts">
defineProps<{ top3: any[] }>()
</script>

<style scoped>
.podium  { display:flex; justify-content:center; align-items:flex-end; gap:10px; margin:24px 0; }
.col     { display:flex; flex-direction:column; align-items:center; flex:1; }
.crown   { font-size:22px; margin-bottom:4px; }
.av      { border-radius:50%; display:flex; align-items:center; justify-content:center; font-weight:800; border:3px solid transparent; width:52px; height:52px; font-size:20px; }
.av.lg   { width:60px; height:60px; font-size:24px; }
.pname   { font-weight:700; font-size:13px; margin-top:6px; }
.ppts    { font-size:11px; color:var(--muted); margin-bottom:8px; }
.ppts.gold { color:var(--gold); }
.base    { width:100%; border-radius:10px 10px 0 0; display:flex; align-items:center; justify-content:center; font-family:'Syne',sans-serif; font-weight:800; }
.s1      { height:80px; background:rgba(255,215,0,.12); border:1px solid rgba(255,215,0,.4); font-size:28px; color:var(--gold); }
.s2      { height:60px; background:rgba(192,192,192,.12); border:1px solid rgba(192,192,192,.4); font-size:22px; color:#c0c0c0; }
.s3      { height:44px; background:rgba(205,127,50,.12); border:1px solid rgba(205,127,50,.4); font-size:18px; color:#cd7f32; }
</style>