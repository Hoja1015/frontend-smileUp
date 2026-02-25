import { defineStore } from 'pinia'
import { ref } from 'vue'

/* ===== TYPES ===== */

interface Room {
  id: string
  name: string
  icon: string
  sub: string
  unread: number
  bg: string
}

interface Message {
  from: string
  color: string
  text: string
  time: string
  sent: boolean
}

type MessagesByRoom = Record<string, Message[]>

/* ===== STORE ===== */

export const useChatStore = defineStore('chat', () => {

  const rooms = ref<Room[]>([
    { id: 'general', name: 'Général',               icon: '🏠', sub: '28 résidents',        unread: 3, bg: 'rgba(108,99,255,0.2)' },
    { id: 'menage',  name: 'Organisation ménage',  icon: '🧹', sub: 'Équipe ménage',        unread: 0, bg: 'rgba(67,233,123,0.2)' },
    { id: 'events',  name: 'Événements',           icon: '🎉', sub: 'Annonces résidence',   unread: 1, bg: 'rgba(255,101,132,0.2)' },
    { id: 'eco',     name: 'Défi Éco',             icon: '🌱', sub: 'Défi environnemental', unread: 0, bg: 'rgba(67,233,123,0.2)' },
    { id: 'emma',    name: 'Emma 🥇',              icon: 'E',  sub: '🟢 En ligne',          unread: 0, bg: 'linear-gradient(135deg,#ffd700,#ffa500)' },
    { id: 'ia',      name: '🤖 Assistant Résidence', icon: '🤖', sub: 'IA • répond à tout', unread: 0, bg: 'linear-gradient(135deg,#6c63ff,#38f9d7)' },
  ])

  const messages = ref<MessagesByRoom>({
    general: [
      { from: 'Emma', color: 'linear-gradient(135deg,#ffd700,#ffa500)', text: 'Qui vient au tournoi FIFA dimanche ? 🎮', time: '14:28', sent: false },
      { from: 'Marc', color: 'linear-gradient(135deg,#6c63ff,#8b7cf8)', text: 'Moi ! Je vais écraser tout le monde 💪', time: '14:29', sent: false },
      { from: 'Alex', color: '', text: 'J\'arrive aussi ! Let\'s go 🔥', time: '14:30', sent: true },
    ],
    menage: [
      { from: 'Marc',  color: 'linear-gradient(135deg,#6c63ff,#8b7cf8)', text: 'C\'est mon tour vendredi pour la salle commune', time: '11:14', sent: false },
      { from: 'Alex',  color: '', text: 'OK je prends samedi', time: '11:15', sent: true },
      { from: 'Sofia', color: 'linear-gradient(135deg,#4facfe,#00f2fe)', text: 'Je fais le couloir B aujourd\'hui ✅', time: '11:20', sent: false },
    ],
    events: [
      { from: 'Admin', color: 'linear-gradient(135deg,#ff6584,#ff9a9e)', text: '🎬 Soirée film vendredi 20h30 ! +50 XP pour les participants !', time: '09:00', sent: false },
      { from: 'Emma',  color: 'linear-gradient(135deg,#ffd700,#ffa500)', text: 'Trop bien ! Je serai là 🍿', time: '09:05', sent: false },
    ],
    eco: [
      { from: 'Sofia', color: 'linear-gradient(135deg,#4facfe,#00f2fe)', text: 'J\'ai trié mes poubelles toute la semaine ✅', time: 'Hier', sent: false },
      { from: 'Tom',   color: 'linear-gradient(135deg,#43e97b,#38f9d7)', text: 'Respect ! J\'ai arrêté les bouteilles plastiques 🌊', time: 'Hier', sent: false },
    ],
    emma: [
      { from: 'Emma', color: 'linear-gradient(135deg,#ffd700,#ffa500)', text: 'GG pour tes points cette semaine 💪', time: 'Hier', sent: false },
      { from: 'Alex', color: '', text: 'Haha merci ! Tu es trop forte', time: 'Hier', sent: true },
      { from: 'Emma', color: 'linear-gradient(135deg,#ffd700,#ffa500)', text: 'On fait équipe pour le prochain défi ? 😄', time: 'Hier', sent: false },
    ],
    ia: [
      { from: 'Assistant', color: 'linear-gradient(135deg,#6c63ff,#38f9d7)', text: `Bienvenue ! 👋 Je suis l\'assistant de ta résidence. Pose-moi tes questions sur les activités, événements, points, badges…`, time: nowTime(), sent: false }
    ],
  })

  function nowTime(): string {
    const d = new Date()
    return `${d.getHours()}:${String(d.getMinutes()).padStart(2, '0')}`
  }

  function addMessage(roomId: string, msg: Omit<Message, 'time'>): void {
    if (!messages.value[roomId]) {
      messages.value[roomId] = []
    }

    messages.value[roomId].push({
      ...msg,
      time: nowTime(),
    })

    const room = rooms.value.find(r => r.id === roomId)
    if (room && msg.sent) {
      room.unread = 0
    }
  }

  function clearUnread(roomId: string): void {
    const room = rooms.value.find(r => r.id === roomId)
    if (room) {
      room.unread = 0
    }
  }

  return {
    rooms,
    messages,
    addMessage,
    clearUnread,
    nowTime
  }
})