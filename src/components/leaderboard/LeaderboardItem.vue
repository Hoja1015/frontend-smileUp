<template>
  <div :class="['item', { me: isMe }]">
    <div class="rank" :style="{ color: rankColor }">{{ rank }}</div>
    <div class="av" :style="{ background: player.color }">{{ player.initials }}</div>
    <div class="info">
      <div class="name">{{ player.fullName || player.name }} <span v-if="isMe">✨ (Toi)</span></div>
      <div class="level">{{ levelEmoji }} {{ player.level }} • {{ player.badgeCount }} badge{{ player.badgeCount !== 1 ? 's' : '' }}</div>
    </div>
    <div class="pts" :style="{ color: isMe ? 'var(--accent)' : 'var(--accent3)' }">{{ player.pts }} XP</div>
  </div>
</template>

<script setup lang="ts">
import { computed } from 'vue'

const props = defineProps<{ player: any; rank: number; isMe: boolean }>()

const rankColor = computed(() => {
  if (props.rank === 1) return 'var(--gold)'
  if (props.rank === 2) return '#c0c0c0'
  if (props.rank === 3) return '#cd7f32'
  return 'var(--text)'
})

const levelEmoji = computed(() => {
  const map: Record<string, string> = { Bronze: '🥉', Silver: '🥈', Gold: '🥇', Legend: '👑' }
  return map[props.player?.level] ?? '🥉'
})
</script>

<style scoped>
.item     { background:var(--surface); border:1px solid var(--border); border-radius:14px; padding:14px 16px; display:flex; align-items:center; gap:14px; margin-bottom:10px; transition:transform .15s; }
.item:hover { transform:translateX(3px); }
.item.me  { border-color:var(--accent); background:rgba(108,99,255,.08); }
.rank     { font-family:'Syne',sans-serif; font-size:18px; font-weight:800; width:28px; text-align:center; }
.av       { width:42px; height:42px; border-radius:50%; display:flex; align-items:center; justify-content:center; font-weight:700; font-size:16px; flex-shrink:0; }
.info     { flex:1; }
.name     { font-weight:600; font-size:14px; }
.level    { font-size:11px; color:var(--muted); }
.pts      { font-family:'Syne',sans-serif; font-weight:800; font-size:15px; }
</style>