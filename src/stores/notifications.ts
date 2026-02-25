import { defineStore }  from 'pinia'
import { ref, computed } from 'vue'

export interface Notification {
  id:        number
  type:      'xp' | 'badge' | 'activity' | 'message' | 'resident' | 'classement' | 'event'
  title:     string
  body:      string
  emoji:     string
  read:      boolean
  createdAt: string
  link?:     string
}

let _id = 1

export const useNotificationStore = defineStore('notifications', () => {
  const notifications = ref<Notification[]>([])

  const unreadCount = computed(() =>
    notifications.value.filter(n => !n.read).length
  )

  const byType = computed(() => (type: string) => {
    const list = type === 'all'
      ? [...notifications.value]
      : notifications.value.filter(n => n.type === type)
    return list.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime())
  })

  function add(payload: Omit<Notification, 'id' | 'read' | 'createdAt'>): void {
    notifications.value.unshift({
      ...payload,
      id:        _id++,
      read:      false,
      createdAt: new Date().toISOString(),
    })
    if (notifications.value.length > 100) {
      notifications.value = notifications.value.slice(0, 100)
    }
  }

  // ── Helpers pour créer facilement les types de notifs ────────

  function addXP(xpGained: number, reason: string, totalXp: number): void {
    add({
      type:  'xp',
      emoji: '⚡',
      title: `+${xpGained} XP gagné${xpGained > 1 ? 's' : ''} !`,
      body:  `${reason} — Tu as maintenant ${totalXp} XP au total.`,
      link:  '/accueil',
    })
  }

  function addBadge(badgeName: string, badgeEmoji: string): void {
    add({
      type:  'badge',
      emoji: badgeEmoji,
      title: `Nouveau badge débloqué !`,
      body:  `Tu as obtenu le badge "${badgeName}" 🎉 Continue comme ça !`,
      link:  '/classement',
    })
  }

  function addActivityAccepted(residentName: string, activityName: string, xp: number): void {
    add({
      type:  'activity',
      emoji: '🎯',
      title: `${residentName} a rejoint ton activité !`,
      body:  `${residentName} participe à "${activityName}". +${xp} XP pour toi !`,
      link:  '/accueil',
    })
  }

  function addNewResident(residentName: string): void {
    add({
      type:  'resident',
      emoji: '👋',
      title: `Nouveau résident dans la résidence !`,
      body:  `${residentName} vient de rejoindre la résidence. Dis-lui bonjour dans le chat ! 💬`,
      link:  '/chat',
    })
  }

  function addEncouragement(xp: number, level: string): void {
    const messages: Record<string, string> = {
      Bronze: `Continue comme ça ! Plus que ${500 - xp} XP pour passer Silver 🥈`,
      Silver: `Excellent niveau ! Plus que ${2000 - xp} XP pour atteindre Gold 🥇`,
      Gold:   `Tu es incroyable ! Plus que ${5000 - xp} XP pour la Legend 👑`,
      Legend: `Tu es une LÉGENDE de la résidence ! 👑 Respect total !`,
    }
    add({
      type:  'xp',
      emoji: '💪',
      title: `Encouragement du jour`,
      body:  messages[level] ?? `Continue tes activités pour gagner plus de points !`,
      link:  '/accueil',
    })
  }

  function addClassementChange(rank: number, total: number): void {
    add({
      type:  'classement',
      emoji: '🏆',
      title: `Ta position dans le classement`,
      body:  `Tu es actuellement ${rank}ème sur ${total} résidents. Lance des activités pour monter ! 🚀`,
      link:  '/classement',
    })
  }

  function markRead(id: number): void {
    const n = notifications.value.find(n => n.id === id)
    if (n) n.read = true
  }

  function markAllRead(): void {
    notifications.value.forEach(n => (n.read = true))
  }

  function remove(id: number): void {
    notifications.value = notifications.value.filter(n => n.id !== id)
  }

  function clear(): void {
    notifications.value = []
  }

  return {
    notifications, unreadCount, byType,
    add, addXP, addBadge, addActivityAccepted,
    addNewResident, addEncouragement, addClassementChange,
    markRead, markAllRead, remove, clear,
  }
})