<template>
  <div class="item">
    <div class="item-icon" :style="{ background: iconBg }">{{ activity.emoji }}</div>
    <div class="item-body">
      <div class="item-name">{{ activity.name }} <span v-if="activity.cat" class="chip">{{ activity.cat }}</span></div>
      <div class="item-detail">{{ detail }}</div>
      <div class="prog-mini">
        <div class="prog-fill" :style="{ width: activity.progress + '%', background: barColor }" />
      </div>
    </div>
    <div class="item-right">
      <span class="xp">+{{ activity.xp }} XP</span>
      <button v-if="!activity.started" class="btn-start" @click="$emit('start', activity)">Commencer</button>
      <span v-else class="btn-started">▶ En cours {{ activity.progress }}%</span>
    </div>
  </div>
</template>

<script setup>
import { computed } from 'vue'

const props = defineProps({ activity: Object })
defineEmits(['start'])

const colors = {
  '🧹': { bg:'rgba(108,99,255,.15)', bar:'linear-gradient(90deg,#6c63ff,#8b7cf8)' },
  '🌱': { bg:'rgba(67,233,123,.15)',  bar:'linear-gradient(90deg,#43e97b,#38f9d7)' },
  '🍽': { bg:'rgba(255,101,132,.15)', bar:'#ff6584' },
  '🎮': { bg:'rgba(255,215,0,.15)',   bar:'#ffd700' },
  '☀️': { bg:'rgba(255,215,0,.15)',   bar:'#ffd700' },
  '😊': { bg:'rgba(255,101,132,.15)', bar:'#ff6584' },
}

const iconBg   = computed(() => colors[props.activity.emoji]?.bg   || 'rgba(108,99,255,.15)')
const barColor = computed(() => colors[props.activity.emoji]?.bar  || 'var(--accent)')
const detail   = computed(() => props.activity.started ? `Progression : ${props.activity.progress}%` : 'Non commencé')
</script>

<style scoped>
.item        { background:var(--surface); border:1px solid var(--border); border-radius:14px; padding:14px 16px; display:flex; align-items:center; gap:14px; margin-bottom:10px; transition:border-color .2s, transform .15s; }
.item:hover  { border-color:var(--accent); transform:translateX(3px); }
.item-icon   { width:46px; height:46px; border-radius:13px; display:flex; align-items:center; justify-content:center; font-size:22px; flex-shrink:0; }
.item-body   { flex:1; min-width:0; }
.item-name   { font-weight:600; font-size:14px; margin-bottom:2px; }
.item-detail { font-size:12px; color:var(--muted); }
.prog-mini   { height:4px; background:var(--border); border-radius:999px; margin-top:7px; overflow:hidden; }
.prog-fill   { height:100%; border-radius:999px; }
.item-right  { display:flex; flex-direction:column; align-items:flex-end; gap:8px; flex-shrink:0; }
.xp          { font-family:'Syne',sans-serif; font-weight:700; font-size:13px; color:var(--accent3); white-space:nowrap; }
.btn-start   { background:linear-gradient(135deg,var(--accent),#8b7cf8); border:none; border-radius:8px; padding:7px 13px; color:white; font-family:'Syne',sans-serif; font-size:12px; font-weight:700; cursor:pointer; white-space:nowrap; transition:transform .15s; }
.btn-start:hover { transform:scale(1.04); }
.btn-started { border:1px solid var(--accent3); color:var(--accent3); border-radius:8px; padding:6px 10px; font-size:11px; font-weight:600; white-space:nowrap; }
.chip        { background:var(--surface2); border-radius:6px; padding:2px 8px; font-size:11px; color:var(--muted); font-weight:500; margin-left:6px; }
</style>