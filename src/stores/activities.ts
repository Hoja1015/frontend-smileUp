import { defineStore } from 'pinia'
import { ref }         from 'vue'
import { getActivitiesApi, getEventsApi, startActivityApi, updateProgressApi } from '@/api/activities.api'

export interface Activity {
  id: number
  name: string
  emoji: string
  cat: 'hebdo' | 'special' | 'quotidien'
  xp: number
  progress: number
  started: boolean
  status: 'not_started' | 'ongoing' | 'completed'
}

export interface ResidEvent {
  id: number
  day: string
  month: string
  name: string
  meta: string
  xp: number
}

// Activités par défaut affichées même sans backend
const DEFAULT_ACTIVITIES: Activity[] = [
  { id: 1, name: 'Ménage commun',      emoji: '🧹', cat: 'hebdo',     xp: 30, progress: 0, started: false, status: 'not_started' },
  { id: 2, name: 'Défi éco',           emoji: '🌱', cat: 'hebdo',     xp: 50, progress: 0, started: false, status: 'not_started' },
  { id: 3, name: 'Organiser un dîner', emoji: '🍽', cat: 'special',   xp: 40, progress: 0, started: false, status: 'not_started' },
  { id: 4, name: 'Tournoi FIFA',       emoji: '🎮', cat: 'special',   xp: 50, progress: 0, started: false, status: 'not_started' },
  { id: 5, name: 'Check-in quotidien', emoji: '☀️', cat: 'quotidien', xp: 10, progress: 0, started: false, status: 'not_started' },
  { id: 6, name: 'Humeur du jour',     emoji: '😊', cat: 'quotidien', xp: 5,  progress: 0, started: false, status: 'not_started' },
]

const DEFAULT_EVENTS: ResidEvent[] = [
  { id: 1, day: '28', month: 'fév', name: '🎬 Soirée film',     meta: '20h30 • Salle commune', xp: 50 },
  { id: 2, day: '04', month: 'mar', name: '🎮 Tournoi FIFA',    meta: '21h00 • Salle commune', xp: 50 },
  { id: 3, day: '07', month: 'mar', name: '🌿 Troc de plantes', meta: '16h00 • Couloir B',     xp: 30 },
]

export const useActivitiesStore = defineStore('activities', () => {
  // Initialisé avec les activités par défaut — toujours visibles
  const activities = ref<Activity[]>([...DEFAULT_ACTIVITIES])
  const events     = ref<ResidEvent[]>([...DEFAULT_EVENTS])
  const loading    = ref(false)

  async function fetchActivities() {
    loading.value = true
    try {
      const { data } = await getActivitiesApi()
      if (data.activities && data.activities.length > 0) {
        // L'API répond → on utilise ses données (avec progression réelle)
        activities.value = data.activities
      }
      // Sinon on garde les activités par défaut déjà chargées
    } catch {
      // Pas de backend → les activités par défaut restent affichées
      console.warn('API activités non disponible — affichage des activités par défaut')
    } finally {
      loading.value = false
    }
  }

  async function fetchEvents() {
    try {
      const { data } = await getEventsApi()
      if (data.events && data.events.length > 0) {
        events.value = data.events
      }
    } catch {
      console.warn('API événements non disponible — affichage des événements par défaut')
    }
  }

  async function startActivity(id: number) {
    // Mise à jour locale immédiate (optimistic update)
    const act = activities.value.find(a => a.id === id)
    if (act) {
      act.started  = true
      act.status   = 'ongoing'
      act.progress = 10 // démarre à 10% visuellement
    }

    try {
      await startActivityApi(id)
    } catch {
      // Même sans backend, le statut local est mis à jour
    }
  }

  // Appelé quand un étudiant accepte l'invitation dans le chat
  // Augmente la progression de l'activité + simule l'XP gagné
  function acceptInvitation(activityId: number): number {
    const act = activities.value.find(a => a.id === activityId)
    if (!act || act.status === 'completed') return 0

    const oldProgress = act.progress
    act.progress = Math.min(100, act.progress + 25) // +25% par acceptation

    if (act.progress >= 100) {
      act.status    = 'completed'
      act.started   = false
      act.progress  = 100
      return act.xp // XP complet si activité terminée
    }

    return Math.round(act.xp * (act.progress - oldProgress) / 100)
  }

  async function updateProgress(id: number, value: number) {
    const act = activities.value.find(a => a.id === id)
    if (act) act.progress = Math.min(100, Math.max(0, value))
    try {
      await updateProgressApi(id, value)
    } catch {}
  }

  return {
    activities, events, loading,
    fetchActivities, fetchEvents,
    startActivity, updateProgress, acceptInvitation
  }
})