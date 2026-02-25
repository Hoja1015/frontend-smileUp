import api from './axios.ts'

// Types optionnels si tu veux typer les réponses
export interface LeaderboardEntry {
  id: number
  username: string
  xp: number
  points: number
  [key: string]: any
}

export interface Badge {
  id: number
  name: string
  description?: string
  icon?: string
  [key: string]: any
}

// GET /leaderboard
export const getLeaderboardApi = () =>
  api.get<LeaderboardEntry[]>('/leaderboard')

// GET /badges
export const getBadgesApi = () =>
  api.get<Badge[]>('/badges')
