import { createRouter, createWebHistory, type RouteRecordRaw } from 'vue-router'
import { useAuthStore } from '@/stores/auth'

const routes: RouteRecordRaw[] = [
  // ── Pages PUBLIQUES (non connecté) ───────────────────────────
  {
    path: '/',
    name: 'landing',
    component: () => import('@/views/LandingView.vue'),
    meta: { public: true },
  },
  {
    path: '/connexion',
    name: 'auth',
    component: () => import('@/views/AuthView.vue'),
    meta: { public: true },
  },

  // ── Pages PRIVÉES (connecté seulement) ───────────────────────
  {
    path: '/accueil',
    name: 'home',
    component: () => import('@/views/HomeView.vue'),
  },
  {
    path: '/activites',
    name: 'activities',
    component: () => import('@/views/ActivitiesView.vue'),
  },
  {
    path: '/classement',
    name: 'leaderboard',
    component: () => import('@/views/LeaderBoardView.vue'),
  },
  {
    path: '/chat',
    name: 'chat',
    component: () => import('@/views/ChatView.vue'),
  },
  {
    path: '/profil',
    name: 'profile',
    component: () => import('@/views/ProfileView.vue'),
  },
  {
    path: '/notifications',
    name: 'notifications',
    component: () => import('@/views/NotificationsView.vue'),
  },

  // ── Fallback ──────────────────────────────────────────────────
  {
    path: '/:pathMatch(.*)*',
    redirect: '/',
  },
]

const router = createRouter({
  history: createWebHistory(),
  routes,
  scrollBehavior: () => ({ top: 0 }),
})

// ── Guard global ─────────────────────────────────────────────────
router.beforeEach((to) => {
  const auth     = useAuthStore()
  const isPublic = to.meta.public === true

  // Non connecté → page privée → redirection login
  if (!isPublic && !auth.isLoggedIn) {
    return { name: 'auth' }
  }

  // Déjà connecté → essaie d'accéder à auth/landing → redirection accueil
  if (isPublic && auth.isLoggedIn && (to.name === 'auth' || to.name === 'landing')) {
    return { name: 'home' }
  }
})

export default router
