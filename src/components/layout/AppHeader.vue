<template>
  <header class="header">
    <div class="logo">SmileUp</div>

    <!-- Desktop nav -->
    <nav class="nav-desktop">
      <RouterLink
        v-for="item in navItems"
        :key="item.to"
        :to="item.to"
        :class="['nav-item', { active: $route.name === item.name }]"
      >
        <span>{{ item.emoji }}</span> {{ item.label }}
      </RouterLink>
    </nav>

    <div class="header-right">
      <button class="icon-btn" @click="toggleTheme" :title="dark ? 'Mode clair' : 'Mode sombre'">
        {{ dark ? '🌙' : '☀️' }}
      </button>
      <button class="icon-btn" @click="$router.push({ name: 'notifications' })">
        🔔<span v-if="unreadCount > 0" class="notif-dot" />
      </button>
      <!-- Initiales réelles de l'utilisateur connecté -->
      <div class="avatar" :style="{ background: userColor }" @click="$router.push({ name: 'profile' })">
        {{ initials }}
      </div>
      <button class="burger" @click="toggleDrawer">
        <span /><span /><span />
      </button>
    </div>
  </header>
</template>

<script setup lang="ts">
import { inject, computed }     from 'vue'
import { RouterLink }           from 'vue-router'
import { useTheme }             from '@/composables/useTheme'
import { useAuthStore }         from '@/stores/auth'
import { useNotificationStore } from '@/stores/notifications'

const { dark, toggleTheme }  = useTheme()
const auth                   = useAuthStore()
const notifStore             = useNotificationStore()
const toggleDrawer           = inject('toggleDrawer', () => {})

// Initiales et couleur réelles depuis le store (viennent de l'API)
const initials    = computed(() => auth.userInitials)
const userColor   = computed(() => auth.user?.color ?? '#6c63ff')
const unreadCount = computed(() => notifStore.unreadCount)

const navItems = [
  { name: 'home',        to: '/accueil',    emoji: '🏠', label: 'Accueil'    },
  { name: 'activities',  to: '/activites',  emoji: '🎯', label: 'Activités'  },
  { name: 'leaderboard', to: '/classement', emoji: '🏆', label: 'Classement' },
  { name: 'chat',        to: '/chat',       emoji: '💬', label: 'Chat'       },
  { name: 'profile',     to: '/profil',     emoji: '👤', label: 'Profil'     },
]
</script>

<style scoped>
.header       { position: sticky; top: 0; z-index: 200; height: 64px; display: flex; align-items: center; justify-content: space-between; gap: 16px; padding: 0 24px; background: rgba(13,15,26,.96); backdrop-filter: blur(16px); border-bottom: 1px solid var(--border); transition: background .3s; }
[data-theme="light"] .header { background: rgba(255,255,255,.95); }
.logo         { font-family: 'Syne', sans-serif; font-weight: 800; font-size: 22px; background: linear-gradient(135deg, var(--accent), var(--accent2)); -webkit-background-clip: text; -webkit-text-fill-color: transparent; white-space: nowrap; }
.nav-desktop  { display: flex; align-items: center; gap: 4px; }
.nav-item     { display: flex; align-items: center; gap: 7px; padding: 8px 16px; border-radius: 10px; font-size: 14px; font-weight: 600; color: var(--muted); cursor: pointer; transition: all .2s; text-decoration: none; white-space: nowrap; }
.nav-item:hover   { background: var(--surface2); color: var(--text); }
.nav-item.active  { background: rgba(108,99,255,.15); color: var(--accent); }
.header-right { display: flex; align-items: center; gap: 10px; }
.icon-btn     { background: var(--surface2); border: 1px solid var(--border); border-radius: 10px; width: 38px; height: 38px; display: flex; align-items: center; justify-content: center; cursor: pointer; font-size: 16px; position: relative; transition: border-color .2s; }
.icon-btn:hover { border-color: var(--accent); }
.notif-dot    { position: absolute; top: 7px; right: 7px; width: 7px; height: 7px; background: var(--accent2); border-radius: 50%; border: 2px solid var(--surface2); }
.avatar       { width: 38px; height: 38px; border-radius: 50%; display: flex; align-items: center; justify-content: center; font-family: 'Syne', sans-serif; font-weight: 800; font-size: 14px; color: white; cursor: pointer; border: 2px solid var(--border); transition: border-color .2s; }
.avatar:hover { border-color: var(--accent); }
.burger       { display: none; background: var(--surface2); border: 1px solid var(--border); border-radius: 10px; width: 38px; height: 38px; flex-direction: column; align-items: center; justify-content: center; gap: 5px; cursor: pointer; }
.burger span  { width: 18px; height: 2px; background: var(--text); border-radius: 2px; display: block; }
@media (max-width: 640px) { .nav-desktop { display: none; } .burger { display: flex; } }
</style>
