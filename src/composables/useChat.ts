import { useChatStore }          from '@/stores/chat'
import { useActivitiesStore }    from '@/stores/activities'
import { useAuthStore }          from '@/stores/auth'
import { useNotificationStore }  from '@/stores/notifications'
import { useToast }              from '@/composables/useToast'
import { updateProgressApi }     from '@/api/activities.api'

type RoomId = 'general' | 'menage' | 'events' | 'eco' | 'emma' | 'ia'

const RESIDENTS = [
  { name: 'Emma',    color: 'linear-gradient(135deg,#ffd700,#ffa500)' },
  { name: 'Marc',    color: 'linear-gradient(135deg,#6c63ff,#8b7cf8)' },
  { name: 'Léa',     color: 'linear-gradient(135deg,#fa709a,#fee140)' },
  { name: 'Sofia',   color: 'linear-gradient(135deg,#4facfe,#00f2fe)' },
  { name: 'Tom',     color: 'linear-gradient(135deg,#43e97b,#38f9d7)' },
  { name: 'Raphaël', color: 'linear-gradient(135deg,#f093fb,#f5576c)' },
]

const ACCEPTANCES = [
  'Je suis partant(e) ! 🙌',
  "J'arrive ! Comptez sur moi 💪",
  'Présent(e) ! +1 🔥',
  'Je participe ! On y va 🚀',
  'Avec plaisir ! 😄',
]

const DECLINES = [
  'Pas dispo cette fois, bonne chance ! 👋',
  'Je passe ce coup-ci mais amusez-vous bien ! 😊',
  'Je rattraperai la prochaine fois ! 🙏',
]

export function useChat() {
  const store     = useChatStore()
  const actStore  = useActivitiesStore()
  const auth      = useAuthStore()
  const notifs    = useNotificationStore()
  const { toast } = useToast()

  function getAIReply(msg: string): string {
    const m = msg.toLowerCase()
    if (m.includes('dîner') || m.includes('diner'))
      return "🍽 Pour organiser un dîner, envoie une invitation dans **Général** !"
    if (m.includes('fifa') || m.includes('tournoi'))
      return '🎮 Pour le Tournoi FIFA : poste dans **Général** et inscrivez-vous !'
    if (m.includes('xp') || m.includes('point'))
      return `⚡ Tu as ${auth.userXP} XP (${auth.userLevel}). Continue les activités !`
    if (m.includes('badge'))
      return '🏅 Continue les activités pour débloquer des badges !'
    if (m.includes('bonjour') || m.includes('salut'))
      return "👋 Bonjour ! Comment puis-je t'aider ?"
    const d = ['💡 Pose-moi une question sur la résidence !', '🎯 Lance une activité et invite tes voisins !']
    return d[Math.floor(Math.random() * d.length)]
  }

  /**
   * Simule les réponses des résidents.
   * Chaque acceptation → progression sauvegardée en BDD via l'API → XP réel persisté
   */
  function simulateActivityResponses(
    roomId: RoomId,
    activityId: number,
    activityName: string,
    totalXpReward: number
  ) {
    const count       = 2 + Math.floor(Math.random() * 3)
    const shuffled    = [...RESIDENTS].sort(() => Math.random() - .5).slice(0, count)
    let   currentProgress = actStore.activities.find(a => a.id === activityId)?.progress ?? 10

    shuffled.forEach((resident, i) => {
      const delay   = 1800 + i * 1400 + Math.random() * 600
      const accepts = Math.random() > 0.25

      setTimeout(async () => {
        // 1. Message du résident dans le chat
        store.addMessage(roomId, {
          from:  resident.name,
          color: resident.color,
          text:  accepts
            ? ACCEPTANCES[Math.floor(Math.random() * ACCEPTANCES.length)]
            : DECLINES[Math.floor(Math.random() * DECLINES.length)],
          sent: false,
        })

        if (accepts) {
          // 2. Calculer la nouvelle progression (+25% par acceptation, max 100)
          currentProgress = Math.min(100, currentProgress + 25)

          // 3. Mettre à jour localement (UI immédiate)
          actStore.acceptInvitation(activityId)

          // 4. Sauvegarder en BDD via l'API → le backend calcule et persiste l'XP
          try {
            const { data } = await updateProgressApi(activityId, currentProgress)

            // 5. Si l'API retourne les nouvelles données user (XP mis à jour en BDD)
            if (data?.user) {
              // Recharge le vrai XP depuis la BDD — persisté même après déconnexion
              auth.updateUserFromApi(data.user)

              // Badges débloqués par le backend
              if (data.newBadges?.length) {
                data.newBadges.forEach((b: any) => {
                  notifs.addBadge(b.name, b.emoji)
                  toast(`🏅 Badge débloqué : ${b.emoji} ${b.name} !`)
                })
              }
            } else {
              // Fallback : mise à jour locale si l'API ne répond pas
              const xpPerAccept = Math.round(totalXpReward / 5)
              auth.addXP(xpPerAccept)
            }

            // XP gagné affiché
            const xpGained = data?.xpEarned ?? Math.round(totalXpReward / 5)
            if (xpGained > 0) {
              notifs.addXP(xpGained, `${resident.name} a rejoint "${activityName}"`, auth.userXP)
              notifs.addActivityAccepted(resident.name, activityName, xpGained)
              toast(`🎉 ${resident.name} a accepté ! +${xpGained} XP`)
            }

          } catch {
            // Sans backend : mise à jour locale uniquement
            const xpPerAccept = Math.round(totalXpReward / 5)
            auth.addXP(xpPerAccept)
            toast(`🎉 ${resident.name} a accepté ! +${xpPerAccept} XP`)
          }

          // 6. Réponse de l'utilisateur dans le chat
          setTimeout(() => {
            store.addMessage(roomId, {
              from:  auth.userName || 'Toi',
              text:  `Super ${resident.name} ! À tout à l'heure pour **${activityName}** 🎯`,
              sent:  true,
              color: auth.user?.color ?? '#6c63ff',
            })
          }, 500)
        }
      }, delay)
    })
  }

  async function sendAndReply(
    roomId: RoomId,
    text: string,
    activityId?: number,
    activityName?: string,
    xpReward?: number
  ): Promise<void> {
    store.addMessage(roomId, {
      from:  auth.userName || 'Toi',
      text,
      sent:  true,
      color: auth.user?.color ?? '#6c63ff',
    })

    if (activityId && activityName && roomId === 'general') {
      simulateActivityResponses(roomId, activityId, activityName, xpReward ?? 10)
      return
    }

    if (roomId === 'ia') {
      return new Promise<void>((resolve) => {
        setTimeout(() => {
          store.addMessage('ia', {
            from: 'Assistant', color: 'linear-gradient(135deg,#6c63ff,#38f9d7)',
            text: getAIReply(text), sent: false,
          })
          resolve()
        }, 1400)
      })
    }

    const peersByRoom: Record<string, typeof RESIDENTS> = {
      general: RESIDENTS.slice(0, 3),
      menage:  [RESIDENTS[1], RESIDENTS[3]],
      events:  [{ name: 'Admin', color: 'linear-gradient(135deg,#ff6584,#ff9a9e)' }],
      eco:     [RESIDENTS[3], RESIDENTS[4]],
      emma:    [RESIDENTS[0]],
    }
    const peers   = peersByRoom[roomId] ?? [RESIDENTS[0]]
    const peer    = peers[Math.floor(Math.random() * peers.length)]
    const replies = ['😄 Super !', '👍 Vu !', 'On y est ! 🔥', 'Merci !', '💯']

    return new Promise<void>((resolve) => {
      setTimeout(() => {
        store.addMessage(roomId, {
          from: peer.name, color: peer.color,
          text: replies[Math.floor(Math.random() * replies.length)], sent: false,
        })
        resolve()
      }, 900 + Math.random() * 500)
    })
  }

  return { sendAndReply, simulateActivityResponses }
}