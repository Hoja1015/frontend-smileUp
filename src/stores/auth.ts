import { defineStore } from 'pinia'
import { ref, computed } from 'vue'
import { loginApi, registerApi, getMeApi, updateMeApi } from '@/api/auth.api'

export interface User {
  id:              number
  email:           string
  firstName:       string
  lastName?:       string
  name:            string
  initials:        string
  color:           string
  room?:           string
  building?:       string
  residence?:      string
  xp:              number
  xpMax:           number
  level:           'Bronze' | 'Silver' | 'Gold' | 'Legend'
  badges:          string[]
  rank?:           number
  totalResidents?: number
}

// Calcule le niveau et xpMax en fonction de l'XP total
function computeLevel(xp: number): { level: User['level']; xpMax: number } {
  if (xp >= 5000) return { level: 'Legend', xpMax: 9999 }
  if (xp >= 2000) return { level: 'Gold',   xpMax: 5000 }
  if (xp >= 500)  return { level: 'Silver', xpMax: 2000 }
  return                 { level: 'Bronze', xpMax: 500  }
}

export const useAuthStore = defineStore('auth', () => {
  const token   = ref<string | null>(localStorage.getItem('token'))
  const user    = ref<User | null>(
    localStorage.getItem('token') ? JSON.parse(localStorage.getItem('user') || 'null') : null
  )
  const loading = ref(false)
  const error   = ref<string | null>(null)

  // Getters — tous computed sur user.value pour réactivité maximale
  const isLoggedIn   = computed(() => !!token.value)
  const userName     = computed(() => user.value?.firstName ?? '')
  const userInitials = computed(() => user.value?.initials  ?? '?')
  const userXP       = computed(() => user.value?.xp        ?? 0)
  const userXPMax    = computed(() => user.value?.xpMax     ?? 500)
  const userLevel    = computed(() => user.value?.level     ?? 'Bronze')
  const userBadges   = computed(() => user.value?.badges    ?? [])

  function _saveSession(tk: string, u: User) {
    token.value = tk
    user.value  = u
    localStorage.setItem('token', tk)
    localStorage.setItem('user', JSON.stringify(u))
  }

  async function login(email: string, password: string): Promise<boolean> {
    loading.value = true
    error.value   = null
    try {
      const { data } = await loginApi(email, password)
      _saveSession(data.token, data.user)
      return true
    } catch (err: any) {
      error.value = err.response?.data?.message ?? 'Email ou mot de passe incorrect'
      return false
    } finally {
      loading.value = false
    }
  }

  async function register(payload: Record<string, any>): Promise<boolean> {
    loading.value = true
    error.value   = null
    try {
      const { data } = await registerApi(payload)
      _saveSession(data.token, data.user)
      return true
    } catch (err: any) {
      error.value = err.response?.data?.error ?? "Erreur lors de l'inscription"
      return false
    } finally {
      loading.value = false
    }
  }

  async function fetchMe(): Promise<void> {
    try {
      const { data } = await getMeApi()
      user.value = data.user
      localStorage.setItem('user', JSON.stringify(data.user))
    } catch {
      logout()
    }
  }

  async function updateProfile(payload: Partial<User>): Promise<boolean> {
    try {
      const { data } = await updateMeApi(payload)
      user.value = data.user
      localStorage.setItem('user', JSON.stringify(data.user))
      return true
    } catch {
      return false
    }
  }

  // ── Mise à jour XP en temps réel ──────────────────────────────
  // Réassigne user.value pour déclencher la réactivité Vue
  function addXP(amount: number) {
    if (!user.value) return
    const newXP    = user.value.xp + amount
    const { level, xpMax } = computeLevel(newXP)
    // Spread complet → Vue détecte le changement et re-render toutes les computed
    user.value = {
      ...user.value,
      xp:    newXP,
      xpMax: xpMax,
      level: level,
    }
    localStorage.setItem('user', JSON.stringify(user.value))
  }

  // Recharge les données depuis la réponse API (XP persisté en BDD)
  function updateUserFromApi(apiUser: User) {
    if (!apiUser) return
    user.value = { ...user.value, ...apiUser }
    localStorage.setItem('user', JSON.stringify(user.value))
  }

  function addBadge(emoji: string) {
    if (!user.value || user.value.badges.includes(emoji)) return
    user.value = { ...user.value, badges: [...user.value.badges, emoji] }
    localStorage.setItem('user', JSON.stringify(user.value))
  }

  function logout() {
    token.value = null
    user.value  = null
    localStorage.removeItem('token')
    localStorage.removeItem('user')
  }

  return {
    token, user, loading, error,
    isLoggedIn, userName, userInitials,
    userXP, userXPMax, userLevel, userBadges,
    login, register, fetchMe, updateProfile,
    addXP, addBadge, updateUserFromApi, logout,
  }
})