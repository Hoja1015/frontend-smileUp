<template>
  <div class="strip">

    <!-- Titre + XP -->
    <div class="strip-header">
      <div class="strip-title">🏅 Progression & Badges</div>
      <div class="strip-xp">{{ xp }} / {{ xpMax }} XP — {{ level }} {{ levelEmoji }}</div>
    </div>

    <!-- Barre XP globale -->
    <div class="xp-bar-wrap">
      <div class="xp-bar">
        <div class="xp-fill" :style="{ width: xpPercent + '%' }" />
      </div>
      <span class="xp-pct">{{ xpPercent }}%</span>
    </div>

    <!-- Paliers de niveaux successifs -->
    <div class="levels-row">
      <div
        v-for="lvl in LEVELS"
        :key="lvl.name"
        :class="['level-chip', {
          active:   level === lvl.name,
          unlocked: isUnlocked(lvl.name),
          locked:   !isUnlocked(lvl.name) && level !== lvl.name
        }]"
      >
        <span class="lvl-emoji">{{ lvl.emoji }}</span>
        <span class="lvl-name">{{ lvl.name }}</span>
        <span class="lvl-xp">{{ lvl.xpMin }} XP</span>
      </div>
    </div>

    <!-- Badges obtenus -->
    <div class="badges-section">
      <div class="badges-label">
        Badges obtenus
        <span class="badges-count">{{ badges.length }}</span>
      </div>
      <div class="badges-row">
        <div v-if="badges.length === 0" class="badge-empty">
          🔒 Lance des activités pour gagner tes premiers badges !
        </div>
        <template v-else>
          <div
            v-for="b in allBadges"
            :key="b.emoji"
            :class="['badge-pill', { unlocked: badges.includes(b.emoji), locked: !badges.includes(b.emoji) }]"
            :title="b.hint"
          >
            {{ b.emoji }} {{ b.name }}
            <span v-if="!badges.includes(b.emoji)" class="badge-lock">🔒</span>
          </div>
        </template>
      </div>
    </div>

  </div>
</template>

<script setup lang="ts">
import { computed } from 'vue'

const props = defineProps<{
  badges: string[]
  level:  string
  xp:     number
  xpMax:  number
}>()

const LEVELS = [
  { name: 'Bronze', emoji: '🥉', xpMin: 0    },
  { name: 'Silver', emoji: '🥈', xpMin: 500  },
  { name: 'Gold',   emoji: '🥇', xpMin: 2000 },
  { name: 'Legend', emoji: '👑', xpMin: 5000 },
]

const allBadges = [
  { emoji: '🎯', name: 'Première activité', hint: 'Lance ta première activité'      },
  { emoji: '🔥', name: 'Accro des activités', hint: 'Complète 5 activités'          },
  { emoji: '🌱', name: 'Éco Héros',         hint: 'Complète le défi éco'            },
  { emoji: '🥉', name: 'Maître Bronze',     hint: 'Atteins 500 XP'                 },
  { emoji: '🥈', name: 'Maître Silver',     hint: 'Atteins 2000 XP'                },
  { emoji: '🥇', name: 'Maître Gold',       hint: 'Atteins 5000 XP'                },
  { emoji: '👑', name: 'Légende',           hint: 'Atteins le niveau Legend'       },
]

const ORDER = ['Bronze', 'Silver', 'Gold', 'Legend']

function isUnlocked(name: string): boolean {
  return ORDER.indexOf(name) < ORDER.indexOf(props.level)
}

const levelEmoji = computed(() => {
  const map: Record<string, string> = { Bronze: '🥉', Silver: '🥈', Gold: '🥇', Legend: '👑' }
  return map[props.level] ?? '🥉'
})

const xpPercent = computed(() =>
  Math.min(100, Math.round((props.xp / props.xpMax) * 100))
)
</script>

<style scoped>
.strip         { background: linear-gradient(135deg, rgba(108,99,255,.1), rgba(255,101,132,.06)); border: 1px solid var(--border); border-radius: 20px; padding: 20px 22px; margin-bottom: 16px; display: flex; flex-direction: column; gap: 14px; }

/* Header */
.strip-header  { display: flex; justify-content: space-between; align-items: center; flex-wrap: wrap; gap: 6px; }
.strip-title   { font-family: 'Syne', sans-serif; font-size: 15px; font-weight: 700; }
.strip-xp      { font-size: 12px; color: var(--accent); font-weight: 600; }

/* Barre XP */
.xp-bar-wrap   { display: flex; align-items: center; gap: 10px; }
.xp-bar        { flex: 1; height: 8px; background: var(--border); border-radius: 999px; overflow: hidden; }
.xp-fill       { height: 100%; border-radius: 999px; background: linear-gradient(90deg, var(--accent), var(--accent2)); transition: width 1s ease; }
.xp-pct        { font-size: 12px; font-weight: 700; color: var(--accent); min-width: 36px; text-align: right; }

/* Paliers niveaux */
.levels-row    { display: flex; gap: 8px; flex-wrap: wrap; }
.level-chip    { display: flex; flex-direction: column; align-items: center; gap: 2px; padding: 8px 12px; border-radius: 12px; border: 1.5px solid var(--border); transition: all .2s; min-width: 62px; }
.level-chip.active   { border-color: var(--accent); background: rgba(108,99,255,.15); }
.level-chip.unlocked { border-color: var(--accent3); background: rgba(67,233,123,.08); opacity: .85; }
.level-chip.locked   { opacity: .35; }
.lvl-emoji     { font-size: 20px; }
.lvl-name      { font-size: 11px; font-weight: 700; }
.lvl-xp        { font-size: 10px; color: var(--muted); }

/* Badges */
.badges-section{ display: flex; flex-direction: column; gap: 8px; }
.badges-label  { font-size: 12px; color: var(--muted); font-weight: 600; display: flex; align-items: center; gap: 6px; }
.badges-count  { background: var(--accent); color: white; border-radius: 999px; padding: 1px 7px; font-size: 11px; font-weight: 700; }
.badges-row    { display: flex; gap: 6px; flex-wrap: wrap; }
.badge-empty   { font-size: 12px; color: var(--muted); font-style: italic; }
.badge-pill    { display: flex; align-items: center; gap: 4px; padding: 5px 10px; border-radius: 999px; font-size: 12px; font-weight: 600; border: 1.5px solid var(--border); transition: all .2s; }
.badge-pill.unlocked { border-color: var(--accent); background: rgba(108,99,255,.1); color: var(--text); }
.badge-pill.locked   { opacity: .35; }
.badge-lock    { font-size: 10px; }
</style>