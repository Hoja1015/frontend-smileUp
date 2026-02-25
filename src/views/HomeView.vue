<template>
  <AppLayout>
    <!-- BADGES + NIVEAUX STRIP -->
    <BadgesStrip :badges="userBadges" :level="userLevel" :xp="userXP" :xp-max="userXPMax" />

    <!-- HERO CARD -->
    <HeroCard :user="user" @start="$router.push({ name: 'activities' })" />

    <!-- STATS ROW -->
    <div class="stats-row">
      <StatCard
        label="🏅 Niveau"
        :value="userLevel"
        :progress="xpPercent"
        :progress-label="`${userXP} / ${userXPMax} XP`"
      />
      <StatCard
        label="⚡ XP total"
        :value="String(userXP)"
        :sub="rankLabel"
        :live="true"
      />
    </div>

    <!-- ACTIVITÉS -->
    <div class="sec-title">
      📅 Mes activités de la semaine
      <span class="sec-link" @click="$router.push({ name: 'activities' })">Voir tout →</span>
    </div>

    <!-- Filtres catégorie -->
    <div class="cat-tabs">
      <button
        v-for="tab in tabs"
        :key="tab.id"
        :class="['cat-tab', { active: activeTab === tab.id }]"
        @click="activeTab = tab.id"
      >{{ tab.label }}</button>
    </div>

    <!-- Liste activités -->
    <div v-if="actStore.loading" class="loading-text">Chargement des activités…</div>
    <template v-else>
      <div
        v-for="act in displayedActivities"
        :key="act.id"
        :class="['act-card', { started: act.started, completed: act.status === 'completed' }]"
      >
        <div class="act-left">
          <div class="act-icon" :style="{ background: iconBg(act.emoji) }">{{ act.emoji }}</div>
          <div class="act-info">
            <div class="act-name">
              {{ act.name }}
              <span class="act-chip">{{ catLabel(act.cat) }}</span>
            </div>
            <div class="act-detail">
              <span v-if="act.status === 'completed'" class="status completed-txt">✅ Terminée</span>
              <span v-else-if="act.started" class="status ongoing-txt">🟢 En cours — {{ act.progress }}%</span>
              <span v-else class="status pending-txt">⏳ Non commencée</span>
            </div>
            <div class="prog-bar">
              <div
                class="prog-fill"
                :style="{
                  width: act.progress + '%',
                  background: act.status === 'completed'
                    ? 'var(--accent3)'
                    : 'linear-gradient(90deg, var(--accent), var(--accent2))'
                }"
              />
            </div>
          </div>
        </div>

        <div class="act-right">
          <span class="act-xp">+{{ act.xp }} XP</span>
          <button v-if="act.status === 'completed'" class="btn-done" disabled>✅ Fait</button>
          <button v-else-if="act.started"           class="btn-ongoing" disabled>▶ En cours</button>
          <button v-else                             class="btn-start" @click="startAct(act)">Commencer</button>
        </div>
      </div>

      <p v-if="displayedActivities.length === 0" class="empty-text">
        Aucune activité dans cette catégorie.
      </p>

      <button
        v-if="filteredActivities.length > 4 && !showAll"
        class="btn-more"
        @click="showAll = true"
      >
        Voir toutes les activités ({{ filteredActivities.length - 4 }} de plus) ↓
      </button>
    </template>
  </AppLayout>
</template>

<script setup lang="ts">
import { ref, computed, onMounted } from 'vue'
import { useRouter }                from 'vue-router'
import AppLayout                    from '@/components/layout/AppLayout.vue'
import BadgesStrip                  from '@/components/home/BadgesStrip.vue'
import HeroCard                     from '@/components/home/HeroCard.vue'
import StatCard                     from '@/components/home/StatCard.vue'
import { useAuthStore }             from '@/stores/auth'
import { useActivitiesStore }       from '@/stores/activities'
import { useNotificationStore }     from '@/stores/notifications'
import { useChat }                  from '@/composables/useChat'
import { useToast }                 from '@/composables/useToast'

const router           = useRouter()
const auth             = useAuthStore()
const actStore         = useActivitiesStore()
const notifs           = useNotificationStore()
const { sendAndReply } = useChat()
const { toast }        = useToast()

const activeTab = ref('tous')
const showAll   = ref(false)

const tabs = [
  { id: 'tous',      label: '🔥 Tous'       },
  { id: 'hebdo',     label: '📅 Hebdo'      },
  { id: 'quotidien', label: '☀️ Quotidiens' },
  { id: 'special',   label: '⭐ Spéciaux'  },
]

// --- Données réactives depuis le store ---
const user       = computed(() => auth.user)
// XP mis à jour en temps réel (modifié par useChat quand un résident accepte)
const userXP     = computed(() => auth.user?.xp     ?? 0)
const userXPMax  = computed(() => auth.user?.xpMax  ?? 500)
const userLevel  = computed(() => auth.user?.level  ?? 'Bronze')
const userBadges = computed(() => auth.user?.badges ?? [])
const xpPercent  = computed(() => Math.min(100, Math.round((userXP.value / userXPMax.value) * 100)))
const rankLabel  = computed(() => user.value?.rank ? `${user.value.rank}ème du classement` : 'Pas encore classé')

const filteredActivities = computed(() =>
  activeTab.value === 'tous'
    ? actStore.activities
    : actStore.activities.filter(a => a.cat === activeTab.value)
)

const displayedActivities = computed(() =>
  showAll.value ? filteredActivities.value : filteredActivities.value.slice(0, 4)
)

onMounted(async () => {
  await auth.fetchMe()
  await actStore.fetchActivities()
  await actStore.fetchEvents()

  // Notification de classement au chargement
  if (auth.user?.rank) {
    setTimeout(() => {
      notifs.addClassementChange(auth.user!.rank!, 28)
    }, 2000)
  }

  // Simulation : nouveau résident rejoint la résidence après 5s
  setTimeout(() => {
    const newResidents = ['Camille', 'Antoine', 'Yasmine', 'Lucas', 'Inès']
    const name = newResidents[Math.floor(Math.random() * newResidents.length)]
    notifs.addNewResident(name)
  }, 5000)
})

async function startAct(act: any) {
  await actStore.startActivity(act.id)

  const userName = auth.userName || 'Un résident'
  const msg = `${act.emoji} **${userName}** lance l'activité **${act.name}** ! Qui est partant ? +${act.xp} XP pour tous 🔥`

  // sendAndReply déclenche les réponses des résidents avec XP + notifications
  await sendAndReply('general', msg, act.id, act.name, act.xp)

  toast(`✅ Bravo ! Invitation envoyée dans le chat Général 💬`)
  setTimeout(() => router.push({ name: 'chat' }), 1200)
}

function iconBg(emoji: string): string {
  const map: Record<string, string> = {
    '🧹': 'rgba(108,99,255,.15)',
    '🌱': 'rgba(67,233,123,.15)',
    '🍽': 'rgba(255,101,132,.15)',
    '🎮': 'rgba(255,215,0,.15)',
    '☀️': 'rgba(255,215,0,.15)',
    '😊': 'rgba(255,101,132,.15)',
  }
  return map[emoji] ?? 'rgba(108,99,255,.15)'
}

function catLabel(cat: string): string {
  const map: Record<string, string> = { hebdo: 'hebdo', quotidien: 'quotidien', special: 'spécial' }
  return map[cat] ?? cat
}
</script>

<style scoped>
.stats-row    { display: grid; grid-template-columns: 1fr 1fr; gap: 12px; margin-bottom: 20px; }
.sec-title    { font-family: 'Syne', sans-serif; font-size: 17px; font-weight: 700; margin-bottom: 14px; display: flex; align-items: center; justify-content: space-between; }
.sec-link     { font-size: 13px; color: var(--accent); font-weight: 600; cursor: pointer; }
.loading-text { color: var(--muted); font-size: 14px; text-align: center; padding: 24px 0; }
.empty-text   { color: var(--muted); font-size: 14px; text-align: center; padding: 24px 0; }

.cat-tabs     { display: flex; gap: 8px; margin-bottom: 16px; overflow-x: auto; padding-bottom: 4px; }
.cat-tabs::-webkit-scrollbar { display: none; }
.cat-tab      { background: var(--surface); border: 1.5px solid var(--border); border-radius: 999px; padding: 7px 14px; font-size: 13px; font-weight: 600; cursor: pointer; white-space: nowrap; transition: all .2s; color: var(--muted); }
.cat-tab.active { background: var(--accent); border-color: var(--accent); color: white; }

.act-card     { background: var(--surface); border: 1px solid var(--border); border-radius: 16px; padding: 16px; display: flex; align-items: center; gap: 14px; margin-bottom: 10px; transition: border-color .2s, transform .15s; }
.act-card:not(.started):not(.completed):hover { border-color: var(--accent); transform: translateX(3px); }
.act-card.started   { border-color: rgba(67,233,123,.4); background: rgba(67,233,123,.03); }
.act-card.completed { border-color: rgba(67,233,123,.6); background: rgba(67,233,123,.05); opacity: .85; }

.act-left     { display: flex; align-items: center; gap: 14px; flex: 1; min-width: 0; }
.act-icon     { width: 46px; height: 46px; border-radius: 13px; display: flex; align-items: center; justify-content: center; font-size: 22px; flex-shrink: 0; }
.act-info     { flex: 1; min-width: 0; }
.act-name     { font-weight: 600; font-size: 14px; margin-bottom: 3px; }
.act-chip     { background: var(--surface2); border-radius: 6px; padding: 2px 7px; font-size: 10px; color: var(--muted); font-weight: 500; margin-left: 6px; }
.act-detail   { font-size: 12px; margin-bottom: 6px; }
.status         { font-weight: 600; }
.completed-txt  { color: var(--accent3); }
.ongoing-txt    { color: #43e97b; }
.pending-txt    { color: var(--muted); }
.prog-bar     { height: 4px; background: var(--border); border-radius: 999px; overflow: hidden; }
.prog-fill    { height: 100%; border-radius: 999px; transition: width .8s ease; }

.act-right    { display: flex; flex-direction: column; align-items: flex-end; gap: 8px; flex-shrink: 0; }
.act-xp       { font-family: 'Syne', sans-serif; font-weight: 700; font-size: 13px; color: var(--accent3); white-space: nowrap; }
.btn-start    { background: linear-gradient(135deg, var(--accent), #8b7cf8); border: none; border-radius: 8px; padding: 7px 13px; color: white; font-family: 'Syne', sans-serif; font-size: 12px; font-weight: 700; cursor: pointer; white-space: nowrap; transition: transform .15s; }
.btn-start:hover  { transform: scale(1.04); }
.btn-ongoing  { border: 1px solid #43e97b; color: #43e97b; background: transparent; border-radius: 8px; padding: 6px 10px; font-size: 11px; font-weight: 600; white-space: nowrap; cursor: default; }
.btn-done     { border: 1px solid var(--accent3); color: var(--accent3); background: transparent; border-radius: 8px; padding: 6px 10px; font-size: 11px; font-weight: 600; white-space: nowrap; cursor: default; }

.btn-more     { width: 100%; background: var(--surface); border: 1.5px dashed var(--border); border-radius: 12px; padding: 12px; color: var(--muted); font-family: 'Syne', sans-serif; font-size: 13px; font-weight: 600; cursor: pointer; margin-top: 4px; transition: all .2s; }
.btn-more:hover { border-color: var(--accent); color: var(--accent); }
</style>