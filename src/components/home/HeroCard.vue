<template>
  <div class="hero">
    <div class="hero-greeting">🎮 Bienvenue, {{ firstName }} !</div>
    <div class="hero-sub">Heureux de te revoir • {{ todayDate }}</div>
    <div class="hero-goal">
      <div class="goal-label">🔥 Objectif du moment</div>
      <div class="goal-text">
        <template v-if="xpToNext > 0">Plus que {{ xpToNext }} XP pour passer {{ nextLevel }} ⚡</template>
        <template v-else>Tu es au niveau maximum 👑 Incroyable !</template>
      </div>
    </div>
    <button class="btn-hero" @click="$emit('start')">Commencer une activité →</button>
  </div>
</template>

<script setup lang="ts">
import { computed } from 'vue'

const props = defineProps<{ user: any }>()
defineEmits(['start'])

const firstName = computed(() => (props.user?.firstName || props.user?.name || 'Résident').split(' ')[0])

// XP réel venant de l'API — 0 si nouveau
const xp    = computed(() => props.user?.xp    ?? 0)
const xpMax = computed(() => props.user?.xpMax ?? 500)

const xpToNext   = computed(() => Math.max(0, xpMax.value - xp.value))
const nextLevel  = computed(() => {
  const map: Record<string, string> = { Bronze: 'Silver 🥈', Silver: 'Gold 🥇', Gold: 'Legend 👑', Legend: 'niveau suivant' }
  return map[props.user?.level ?? 'Bronze']
})
const todayDate  = computed(() => new Date().toLocaleDateString('fr-FR', { weekday: 'long', day: 'numeric', month: 'long' }))
</script>

<style scoped>
.hero          { background: linear-gradient(135deg, #14103a 0%, #0d0d2b 50%, #180d2e 100%); border: 1px solid rgba(108,99,255,.35); border-radius: 22px; padding: 28px; margin-bottom: 16px; position: relative; overflow: hidden; }
.hero::before  { content: '🎮'; position: absolute; right: 24px; top: 50%; transform: translateY(-50%); font-size: 72px; opacity: .07; pointer-events: none; }
[data-theme="light"] .hero { background: linear-gradient(135deg, #e8e6ff, #f0eeff, #ffe8f0); border-color: rgba(90,82,232,.25); }
.hero-greeting { font-family: 'Syne', sans-serif; font-size: 22px; font-weight: 800; margin-bottom: 5px; }
.hero-sub      { color: var(--muted); font-size: 14px; margin-bottom: 18px; }
.hero-goal     { background: rgba(108,99,255,.12); border: 1px solid rgba(108,99,255,.25); border-radius: 12px; padding: 12px 16px; margin-bottom: 18px; display: inline-block; }
.goal-label    { font-size: 11px; color: var(--accent); font-weight: 600; text-transform: uppercase; letter-spacing: .8px; margin-bottom: 3px; }
.goal-text     { font-family: 'Syne', sans-serif; font-size: 15px; font-weight: 700; }
.btn-hero      { background: linear-gradient(135deg, var(--accent), #8b7cf8); border: none; border-radius: 10px; padding: 12px 22px; color: white; font-family: 'Syne', sans-serif; font-size: 14px; font-weight: 700; cursor: pointer; transition: transform .15s; }
.btn-hero:hover { transform: translateY(-2px); }
</style>
