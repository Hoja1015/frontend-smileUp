<template>
  <AppLayout>
    <div class="sec-title">🎯 Activités & Défis</div>

    <PillTabs :tabs="tabs" v-model="activeTab" />

    <div v-if="actStore.loading" class="loading-text">Chargement des activités…</div>
    <template v-else>
      <div class="sec-title sm">🔥 Défis actifs</div>
      <ActivityItem
        v-for="act in filteredActivities"
        :key="act.id"
        :activity="act"
        @start="startAct(act)"
      />
      <p v-if="filteredActivities.length === 0" class="empty-text">
        Aucune activité dans cette catégorie.
      </p>
    </template>

    <div class="sec-title">📅 Événements à venir</div>
    <EventCard
      v-for="ev in events"
      :key="ev.id"
      :event="ev"
      @join="joinEvent(ev)"
    />
    <p v-if="events.length === 0 && !actStore.loading" class="empty-text">
      Aucun événement prévu pour l'instant.
    </p>
  </AppLayout>
</template>

<script setup lang="ts">
import { ref, computed, onMounted } from 'vue'
import { useRouter }               from 'vue-router'
import AppLayout                   from '@/components/layout/AppLayout.vue'
import PillTabs                    from '@/components/ui/PillTabs.vue'
import ActivityItem                from '@/components/activities/ActivityItem.vue'
import EventCard                   from '@/components/activities/EventCard.vue'
import { useActivitiesStore }      from '@/stores/activities'
import { useAuthStore }            from '@/stores/auth'
import { useChatStore }            from '@/stores/chat'
import { useToast }                from '@/composables/useToast'

const router    = useRouter()
const actStore  = useActivitiesStore()
const auth      = useAuthStore()
const chatStore = useChatStore()
const { toast } = useToast()

const activeTab = ref('tous')
const tabs = [
  { id: 'tous',      label: 'Tous' },
  { id: 'quotidien', label: 'Quotidiens' },
  { id: 'hebdo',     label: 'Hebdo' },
  { id: 'special',   label: 'Spéciaux' },
]

const events = computed(() => actStore.events)

const filteredActivities = computed(() =>
  activeTab.value === 'tous'
    ? actStore.activities
    : actStore.activities.filter(a => a.cat === activeTab.value)
)

onMounted(async () => {
  await actStore.fetchActivities()
  await actStore.fetchEvents()
})

async function startAct(act: any) {
  await actStore.startActivity(act.id)
  const userName = auth.userName || 'Résident'
  const msg = `${act.emoji} Je lance l'activité **${act.name}** ! Qui est partant ? +${act.xp} XP 🔥`
  chatStore.addMessage('general', { from: userName, text: msg, sent: true })
  toast('✅ Activité lancée ! Invitation dans le chat Général 💬')
  setTimeout(() => router.push({ name: 'chat' }), 900)
}

function joinEvent(ev: any) {
  const userName = auth.userName || 'Résident'
  const msg = `${ev.name} — Je participe ! Qui vient ? +${ev.xp} XP pour tous 🎉`
  chatStore.addMessage('general', { from: userName, text: msg, sent: true })
  toast(`🎉 Inscription confirmée ! +${ev.xp} XP prévu`)
  setTimeout(() => router.push({ name: 'chat' }), 900)
}
</script>

<style scoped>
.sec-title   { font-family: 'Syne', sans-serif; font-size: 17px; font-weight: 700; margin-bottom: 14px; }
.sec-title.sm{ margin-top: 0; }
.loading-text{ color: var(--muted); font-size: 14px; text-align: center; padding: 32px 0; }
.empty-text  { color: var(--muted); font-size: 14px; text-align: center; padding: 20px 0; }
</style>
