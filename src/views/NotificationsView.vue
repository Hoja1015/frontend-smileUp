<template>
  <AppLayout>
    <div class="notif-header">
      <div>
        <div class="notif-title">🔔 Notifications</div>
        <div class="notif-sub">{{ store.unreadCount }} non lue{{ store.unreadCount !== 1 ? 's' : '' }}</div>
      </div>
      <div class="notif-actions">
        <button v-if="store.unreadCount > 0" class="btn-read"  @click="store.markAllRead()">Tout lire ✓</button>
        <button v-if="store.notifications.length > 0" class="btn-clear" @click="store.clear()">Effacer</button>
      </div>
    </div>

    <!-- Tabs -->
    <div class="notif-tabs">
      <button
        v-for="tab in TABS" :key="tab.key"
        :class="['ntab', { active: activeTab === tab.key }]"
        @click="activeTab = tab.key"
      >
        {{ tab.emoji }} {{ tab.label }}
        <span v-if="countUnread(tab.key) > 0" class="ntab-badge">{{ countUnread(tab.key) }}</span>
      </button>
    </div>

    <!-- Vide -->
    <div v-if="filtered.length === 0" class="notif-empty">
      <div class="empty-icon">🔕</div>
      <div class="empty-title">Aucune notification</div>
      <div class="empty-sub">Lance des activités pour recevoir des notifications !</div>
    </div>

    <!-- Liste -->
    <div v-else class="notif-list">
      <div
        v-for="notif in filtered" :key="notif.id"
        :class="['notif-card', { unread: !notif.read }]"
        @click="handleClick(notif)"
      >
        <div v-if="!notif.read" class="unread-dot" />
        <div :class="['notif-icon', iconClass(notif.type)]">{{ notif.emoji }}</div>
        <div class="notif-body">
          <div class="notif-row">
            <div class="notif-ttl">{{ notif.title }}</div>
            <div class="notif-time">{{ timeAgo(notif.createdAt) }}</div>
          </div>
          <div class="notif-msg">{{ notif.body }}</div>
          <div class="notif-foot">
            <span :class="['notif-tag', tagClass(notif.type)]">{{ typeLabel(notif.type) }}</span>
            <!-- Bouton "Envoyer un message" pour les notifs résidents -->
            <button
              v-if="notif.type === 'resident' && notif.link"
              class="btn-msg"
              @click.stop="goToChat(notif)"
            >💬 Dire bonjour</button>
          </div>
        </div>
        <button class="notif-del" @click.stop="store.remove(notif.id)">×</button>
      </div>
    </div>
  </AppLayout>
</template>

<script setup lang="ts">
import { ref, computed, onMounted } from 'vue'
import { useRouter }                from 'vue-router'
import AppLayout                    from '@/components/layout/AppLayout.vue'
import { useNotificationStore }     from '@/stores/notifications'
import { useActivitiesStore }       from '@/stores/activities'
import { useAuthStore }             from '@/stores/auth'
import { useChatStore }             from '@/stores/chat'

const store    = useNotificationStore()
const actStore = useActivitiesStore()
const auth     = useAuthStore()
const chat     = useChatStore()
const router   = useRouter()

const TABS = [
  { key: 'all',      label: 'Tout',       emoji: '📋' },
  { key: 'xp',       label: 'XP',         emoji: '⚡' },
  { key: 'badge',    label: 'Badges',     emoji: '🏅' },
  { key: 'activity', label: 'Activités',  emoji: '🎯' },
  { key: 'resident', label: 'Résidents',  emoji: '👋' },
  { key: 'event',    label: 'Événements', emoji: '📅' },
]

const activeTab = ref('all')
const filtered  = computed(() => store.byType(activeTab.value))

function countUnread(type: string) {
  return store.byType(type).filter(n => !n.read).length
}

function handleClick(notif: any) {
  store.markRead(notif.id)
  if (notif.link) router.push(notif.link)
}

// Envoyer un message de bienvenue dans le chat à un nouveau résident
function goToChat(notif: any) {
  store.markRead(notif.id)
  // Extraire le prénom depuis le titre
  const match = notif.title.match(/^([\w\-]+)/)
  const name  = match ? match[1] : 'nouveau résident'
  chat.addMessage('general', {
    from:  auth.userName || 'Moi',
    text:  `Bienvenue ${name} dans la résidence ! 👋 N'hésite pas si tu as des questions 😊`,
    sent:  true,
    color: auth.user?.color ?? '#6c63ff',
  })
  router.push({ name: 'chat' })
}

// Au montage : générer des notifs réelles basées sur les données de l'app
onMounted(async () => {
  await actStore.fetchActivities()
  await actStore.fetchEvents()

  // Notif de bienvenue XP si premier chargement
  if (auth.userXP === 0 && !store.notifications.find(n => n.type === 'xp')) {
    store.add({
      type:  'xp',
      emoji: '🎮',
      title: 'Bienvenue dans Résid\'Up !',
      body:  `Commence par lancer une activité pour gagner tes premiers XP. Actuellement : ${auth.userXP} XP.`,
      link:  '/accueil',
    })
  }

  // Notif activités à venir cette semaine (vraies activités du store)
  const upcoming = actStore.activities.filter(a => a.status === 'not_started').slice(0, 3)
  if (upcoming.length > 0 && !store.notifications.find(n => n.title.includes('cette semaine'))) {
    store.add({
      type:  'activity',
      emoji: '📅',
      title: `${upcoming.length} activités disponibles cette semaine`,
      body:  `${upcoming.map(a => `${a.emoji} ${a.name}`).join(', ')}. Lance-toi pour gagner des XP !`,
      link:  '/accueil',
    })
  }

  // Notif événements à venir (vrais événements du store)
  const nextEvents = actStore.events.slice(0, 2)
  if (nextEvents.length > 0 && !store.notifications.find(n => n.title.includes('prochain'))) {
    nextEvents.forEach(evt => {
      store.add({
        type:  'event',
        emoji: '📅',
        title: `Événement à venir : ${evt.name}`,
        body:  `${evt.meta || evt.day + ' ' + evt.month} — +${evt.xp} XP pour les participants !`,
        link:  '/activites',
      })
    })
  }

  // Notif classement (rang réel de l'utilisateur)
  if (auth.user?.rank && !store.notifications.find(n => n.type === 'classement')) {
    store.add({
      type:  'classement',
      emoji: '🏆',
      title: `Tu es ${auth.user.rank}ème du classement`,
      body:  `Continue les activités pour monter dans le classement et dépasser tes voisins !`,
      link:  '/classement',
    })
  }

  // Notif points cette semaine
  if (auth.userXP > 0 && !store.notifications.find(n => n.title.includes('XP cette semaine'))) {
    store.add({
      type:  'xp',
      emoji: '⚡',
      title: `Tu as ${auth.userXP} XP cette semaine`,
      body:  `Niveau actuel : ${auth.userLevel}. Plus que ${(auth.userXPMax) - auth.userXP} XP pour le niveau suivant !`,
      link:  '/accueil',
    })
  }
})

function iconClass(type: string): string {
  const m: Record<string, string> = { xp: 'ic-blue', badge: 'ic-orange', activity: 'ic-green', resident: 'ic-purple', event: 'ic-pink', classement: 'ic-yellow', message: 'ic-violet' }
  return m[type] ?? 'ic-purple'
}
function tagClass(type: string): string {
  const m: Record<string, string> = { xp: 'tag-blue', badge: 'tag-orange', activity: 'tag-green', resident: 'tag-purple', event: 'tag-pink', classement: 'tag-yellow', message: 'tag-violet' }
  return m[type] ?? 'tag-purple'
}
function typeLabel(type: string): string {
  const m: Record<string, string> = { xp: 'XP', badge: 'Badge', activity: 'Activité', resident: 'Nouveau résident', event: 'Événement', classement: 'Classement', message: 'Message' }
  return m[type] ?? type
}
function timeAgo(iso: string): string {
  const diff = Math.floor((Date.now() - new Date(iso).getTime()) / 1000)
  if (diff < 60)    return "À l'instant"
  if (diff < 3600)  return `${Math.floor(diff / 60)} min`
  if (diff < 86400) return `${Math.floor(diff / 3600)} h`
  return new Date(iso).toLocaleDateString('fr-FR', { day: 'numeric', month: 'short' })
}
</script>

<style scoped>
.notif-header  { display: flex; justify-content: space-between; align-items: flex-start; margin-bottom: 20px; }
.notif-title   { font-family: 'Syne', sans-serif; font-size: 22px; font-weight: 800; }
.notif-sub     { font-size: 13px; color: var(--muted); margin-top: 3px; }
.notif-actions { display: flex; gap: 8px; }
.btn-read  { font-size: 13px; color: var(--accent); font-weight: 600; padding: 7px 12px; border-radius: 10px; background: rgba(108,99,255,.1); border: none; cursor: pointer; }
.btn-clear { font-size: 13px; color: var(--accent2); font-weight: 600; padding: 7px 12px; border-radius: 10px; background: rgba(255,101,132,.1); border: none; cursor: pointer; }

.notif-tabs    { display: flex; gap: 8px; margin-bottom: 18px; overflow-x: auto; padding-bottom: 4px; }
.notif-tabs::-webkit-scrollbar { display: none; }
.ntab          { display: flex; align-items: center; gap: 5px; padding: 7px 14px; border-radius: 999px; font-size: 13px; font-weight: 600; white-space: nowrap; cursor: pointer; background: var(--surface); border: 1.5px solid var(--border); color: var(--muted); transition: all .2s; }
.ntab.active   { background: var(--accent); border-color: var(--accent); color: white; }
.ntab-badge    { background: var(--accent2); color: white; border-radius: 999px; padding: 1px 6px; font-size: 10px; font-weight: 700; }

.notif-empty   { text-align: center; padding: 48px 20px; }
.empty-icon    { font-size: 48px; margin-bottom: 12px; }
.empty-title   { font-family: 'Syne', sans-serif; font-size: 18px; font-weight: 700; margin-bottom: 6px; }
.empty-sub     { font-size: 13px; color: var(--muted); }

.notif-list    { display: flex; flex-direction: column; gap: 10px; }
.notif-card    { display: flex; align-items: flex-start; gap: 12px; padding: 14px 16px; border-radius: 16px; border: 1px solid var(--border); background: var(--surface); cursor: pointer; transition: all .2s; position: relative; }
.notif-card:hover  { border-color: var(--accent); transform: translateX(3px); }
.notif-card.unread { background: rgba(108,99,255,.05); border-color: rgba(108,99,255,.2); }
.unread-dot    { position: absolute; left: 6px; top: 50%; transform: translateY(-50%); width: 7px; height: 7px; border-radius: 50%; background: var(--accent); }
.notif-icon    { width: 44px; height: 44px; border-radius: 14px; display: flex; align-items: center; justify-content: center; font-size: 22px; flex-shrink: 0; }
.ic-blue   { background: rgba(79,172,254,.15); }
.ic-orange { background: rgba(255,165,0,.15); }
.ic-green  { background: rgba(67,233,123,.15); }
.ic-purple { background: rgba(108,99,255,.15); }
.ic-violet { background: rgba(240,147,251,.15); }
.ic-yellow { background: rgba(255,215,0,.15); }
.ic-pink   { background: rgba(255,101,132,.15); }
.notif-body    { flex: 1; min-width: 0; }
.notif-row     { display: flex; justify-content: space-between; align-items: flex-start; gap: 8px; margin-bottom: 4px; }
.notif-ttl     { font-weight: 700; font-size: 14px; line-height: 1.3; }
.notif-time    { font-size: 11px; color: var(--muted); white-space: nowrap; flex-shrink: 0; }
.notif-msg     { font-size: 13px; color: var(--muted); line-height: 1.5; margin-bottom: 7px; }
.notif-foot    { display: flex; align-items: center; gap: 8px; flex-wrap: wrap; }
.notif-tag     { display: inline-block; font-size: 11px; font-weight: 600; padding: 2px 9px; border-radius: 999px; }
.tag-blue   { background: rgba(79,172,254,.15);  color: #4facfe; }
.tag-orange { background: rgba(255,165,0,.15);   color: #ffa500; }
.tag-green  { background: rgba(67,233,123,.15);  color: #43e97b; }
.tag-purple { background: rgba(108,99,255,.15);  color: var(--accent); }
.tag-violet { background: rgba(240,147,251,.15); color: #f093fb; }
.tag-yellow { background: rgba(255,215,0,.15);   color: #ffd700; }
.tag-pink   { background: rgba(255,101,132,.15); color: var(--accent2); }
.btn-msg    { font-size: 12px; font-weight: 600; color: var(--accent); background: rgba(108,99,255,.1); border: none; border-radius: 7px; padding: 4px 10px; cursor: pointer; white-space: nowrap; }
.notif-del  { background: none; border: none; font-size: 20px; color: var(--muted); cursor: pointer; padding: 0 4px; opacity: 0; transition: opacity .2s; flex-shrink: 0; }
.notif-card:hover .notif-del { opacity: 1; }
</style>