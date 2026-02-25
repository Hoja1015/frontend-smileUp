import { defineStore }    from 'pinia'
import { ref, computed }  from 'vue'
import { getLeaderboardApi } from '@/api/leaderboard.api'

export interface LeaderboardEntry {
  rank: number
  id: number
  name: string
  fullName: string
  initials: string
  color: string
  pts: number
  level: string
  badgeCount: number
  isMe: boolean
}

export const useLeaderboardStore = defineStore('leaderboard', () => {
  const entries = ref<LeaderboardEntry[]>([])
  const myRank  = ref<number>(0)
  const total   = ref<number>(0)
  const loading = ref(false)

  const top3 = computed(() => entries.value.slice(0, 3))

  async function fetchLeaderboard() {
    loading.value = true
    try {
      const { data } = await getLeaderboardApi()
      entries.value  = data.leaderboard
      myRank.value   = data.myRank
      total.value    = data.total
    } catch (e) {
      console.error('Erreur fetchLeaderboard', e)
    } finally {
      loading.value = false
    }
  }

  return { entries, myRank, total, top3, loading, fetchLeaderboard }
})
