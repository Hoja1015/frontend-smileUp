<template>
  <AppLayout>
    <div class="sec-title">🏆 Classement résidence</div>
    <PillTabs :tabs="periodTabs" v-model="period" />

    <div v-if="lbStore.loading" class="loading-text">Chargement du classement…</div>
    <template v-else>
      <!-- Ma position -->
      <div v-if="lbStore.myRank > 0" class="my-rank">
        <div class="mr-label">Ta position</div>
        <div class="mr-val">{{ lbStore.myRank }}<span class="mr-sub">ème</span></div>
        <div class="mr-trend">/ {{ lbStore.total }} résidents</div>
      </div>

      <!-- Podium -->
      <Podium v-if="lbStore.top3.length >= 3" :top3="podiumData" />

      <!-- Full list -->
      <div class="sec-title">Classement complet</div>
      <LeaderboardItem
        v-for="player in lbStore.entries"
        :key="player.id"
        :player="player"
        :rank="player.rank"
        :is-me="player.isMe"
      />
      <p v-if="lbStore.entries.length === 0" class="empty-text">
        Aucun résident dans le classement pour l'instant.
      </p>

      <!-- Badges depuis l'API -->
      <div class="sec-title">🏅 Mes badges</div>
      <div v-if="apiBadges.length === 0" class="empty-text">
        Lance des activités pour gagner tes premiers badges ! 🎯
      </div>
      <div v-else class="badges-grid">
        <div
          v-for="b in apiBadges"
          :key="b.id"
          :class="['badge-card', { locked: !b.unlocked }]"
          @click="b.unlocked ? toast(`${b.emoji} ${b.name} !`) : toast(`🔒 ${b.hint}`)"
        >
          <span class="badge-emoji">{{ b.emoji }}</span>
          <span class="badge-name">{{ b.name }}</span>
        </div>
      </div>
    </template>
  </AppLayout>
</template>

<script setup lang="ts">
import { ref, computed, onMounted } from 'vue'
import AppLayout                    from '@/components/layout/AppLayout.vue'
import PillTabs                     from '@/components/ui/PillTabs.vue'
import Podium                       from '@/components/leaderboard/Podium.vue'
import LeaderboardItem              from '@/components/leaderboard/LeaderboardItem.vue'
import { useLeaderboardStore }      from '@/stores/leaderboard'
import { useToast }                 from '@/composables/useToast'
import { getBadgesApi }             from '@/api/activities.api'

interface ApiBadge { id: number; name: string; emoji: string; unlocked: boolean; hint: string }

const lbStore   = useLeaderboardStore()
const { toast } = useToast()
const period    = ref('week')
const apiBadges = ref<ApiBadge[]>([])

const periodTabs = [
  { id: 'week',  label: 'Cette semaine' },
  { id: 'month', label: 'Ce mois' },
  { id: 'all',   label: 'Tout temps' },
]

// Le Podium reçoit directement les entrées API (fields: name, initials, pts, color)
const podiumData = computed(() => lbStore.top3)


onMounted(async () => {
  await lbStore.fetchLeaderboard()
  try {
    const { data } = await getBadgesApi()
    apiBadges.value = data.badges
  } catch { apiBadges.value = [] }
})
</script>

<style scoped>
.sec-title    { font-family: 'Syne', sans-serif; font-size: 17px; font-weight: 700; margin-bottom: 14px; }
.loading-text { color: var(--muted); font-size: 14px; text-align: center; padding: 32px 0; }
.empty-text   { color: var(--muted); font-size: 13px; text-align: center; padding: 16px 0; }
.my-rank      { background: linear-gradient(135deg,rgba(108,99,255,.1),rgba(255,215,0,.05)); border: 1px solid rgba(255,215,0,.25); border-radius: 16px; padding: 18px 20px; margin-bottom: 24px; }
.mr-label     { font-size: 13px; color: var(--muted); margin-bottom: 4px; }
.mr-val       { font-family: 'Syne', sans-serif; font-size: 36px; font-weight: 800; }
.mr-sub       { font-size: 20px; color: var(--muted); }
.mr-trend     { font-size: 13px; color: var(--accent3); margin-top: 4px; }
.badges-grid  { display: grid; grid-template-columns: repeat(3, 1fr); gap: 10px; }
.badge-card   { background: var(--surface); border: 1px solid var(--border); border-radius: 14px; padding: 16px 12px; display: flex; flex-direction: column; align-items: center; gap: 8px; cursor: pointer; transition: border-color .2s, transform .15s; }
.badge-card:hover:not(.locked) { border-color: var(--accent); transform: translateY(-3px); }
.badge-card.locked { opacity: .35; }
.badge-emoji  { font-size: 30px; }
.badge-name   { font-size: 11px; font-weight: 600; text-align: center; color: var(--muted); }
</style>
