<template>
  <Transition name="drawer">
    <div v-if="open" class="drawer" @click.self="$emit('close')">
      <div class="drawer-inner">
        <RouterLink
          v-for="item in navItems"
          :key="item.to"
          :to="item.to"
          class="drawer-item"
          @click="$emit('close')"
        >
          <span class="di-emoji">{{ item.emoji }}</span> {{ item.label }}
        </RouterLink>
        <div class="drawer-item" @click="toggleTheme(); $emit('close')">
          <span class="di-emoji">{{ dark ? '☀️' : '🌙' }}</span>
          {{ dark ? 'Mode clair' : 'Mode sombre' }}
        </div>
        <div class="drawer-item logout" @click="doLogout">
          <span class="di-emoji">🚪</span> Déconnexion
        </div>
      </div>
    </div>
  </Transition>
</template>

<script setup>
import { RouterLink }    from 'vue-router'
import { useRouter }     from 'vue-router'
import { useAuthStore }  from '@/stores/auth'
import { useTheme }      from '@/composables/useTheme'

defineProps({ open: Boolean })
defineEmits(['close'])

const router = useRouter()
const auth   = useAuthStore()
const { dark, toggleTheme } = useTheme()

const navItems = [
  { to:'/accueil',    emoji:'🏠', label:'Accueil'    },
  { to:'/activites',  emoji:'🎯', label:'Activités'  },
  { to:'/classement', emoji:'🏆', label:'Classement' },
  { to:'/chat',       emoji:'💬', label:'Chat'       },
  { to:'/profil',     emoji:'👤', label:'Profil'     },
]

function doLogout() {
  auth.logout()
  router.push({ name: 'auth' })
}
</script>

<style scoped>
.drawer       { position:fixed; top:64px; left:0; right:0; bottom:0; z-index:150; background:rgba(0,0,0,.5); }
.drawer-inner { background:var(--bg); padding:20px; display:flex; flex-direction:column; gap:8px; height:100%; max-height:70vh; overflow-y:auto; }
.drawer-item  { display:flex; align-items:center; gap:14px; padding:16px 20px; border-radius:14px; font-size:16px; font-weight:600; color:var(--text); border:1px solid var(--border); background:var(--surface); cursor:pointer; text-decoration:none; transition:all .2s; }
.drawer-item:hover { background:rgba(108,99,255,.12); border-color:var(--accent); color:var(--accent); }
.drawer-item.logout { color:var(--accent2); border-color:rgba(255,101,132,.3); margin-top:auto; }
.di-emoji     { font-size:22px; }
.drawer-enter-active, .drawer-leave-active { transition:opacity .25s; }
.drawer-enter-from, .drawer-leave-to { opacity:0; }
</style>