<template>
  <div class="auth-wrapper">
    <div class="blob blob-1" />
    <div class="blob blob-2" />

    <div class="auth-card fade-up">
      <div class="auth-logo">SmileUp</div>
      <p class="auth-tag">La résidence étudiante gamifiée 🎮</p>

      <!-- Tabs -->
      <div class="auth-tabs">
        <button
          v-for="tab in tabs" :key="tab.id"
          :class="['auth-tab', { active: activeTab === tab.id }]"
          @click="activeTab = tab.id; error = ''"
        >{{ tab.label }}</button>
      </div>

      <!-- LOGIN -->
      <div v-if="activeTab === 'login'" class="auth-form">
        <div class="form-group">
          <label>Adresse e-mail</label>
          <input v-model="loginForm.email" type="email" placeholder="alex@univ.fr" />
        </div>
        <div class="form-group">
          <label>Mot de passe</label>
          <input v-model="loginForm.password" type="password" placeholder="••••••••" @keyup.enter="doLogin" />
        </div>
        <button class="btn-primary" :disabled="loading" @click="doLogin">
          {{ loading ? 'Connexion…' : 'Se connecter →' }}
        </button>
        <p v-if="error" class="auth-error">❌ {{ error }}</p>
      </div>

      <!-- REGISTER -->
      <div v-else class="auth-form">
        <div class="form-group">
          <label>Prénom</label>
          <input v-model="registerForm.firstName" type="text" placeholder="Alex" />
        </div>
        <div class="form-group">
          <label>Email universitaire</label>
          <input v-model="registerForm.email" type="email" placeholder="alex@univ.fr" />
        </div>
        <div class="form-group">
          <label>Code résidence <span class="optional">(optionnel)</span></label>
          <input v-model="registerForm.code" type="text" placeholder="RES-COLBERT-2025" />
        </div>
        <div class="form-group">
          <label>Mot de passe</label>
          <input v-model="registerForm.password" type="password" placeholder="6 caractères minimum" @keyup.enter="doRegister" />
        </div>
        <button class="btn-primary" :disabled="loading" @click="doRegister">
          {{ loading ? 'Création du compte…' : 'Créer mon compte 🚀' }}
        </button>
        <p v-if="error" class="auth-error">❌ {{ error }}</p>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref }          from 'vue'
import { useRouter }    from 'vue-router'
import { useAuthStore } from '@/stores/auth'
import { useToast }     from '@/composables/useToast'

const router    = useRouter()
const authStore = useAuthStore()
const { toast } = useToast()

const activeTab = ref('login')
const loading   = ref(false)
const error     = ref('')

const tabs = [
  { id: 'login',    label: 'Connexion'   },
  { id: 'register', label: 'Inscription' },
]

const loginForm    = ref({ email: '', password: '' })
const registerForm = ref({ firstName: '', email: '', code: '', password: '' })

async function doLogin() {
  error.value   = ''
  loading.value = true
  try {
    const ok = await authStore.login(loginForm.value.email, loginForm.value.password)
    if (ok) {
      toast('🎮 Bienvenue ! Bonne session !')
      router.push({ name: 'home' })
    } else {
      error.value = authStore.error ?? 'Email ou mot de passe incorrect.'
    }
  } catch {
    error.value = 'Impossible de contacter le serveur. Vérifie que le backend tourne sur localhost:8000'
  } finally {
    loading.value = false
  }
}

async function doRegister() {
  error.value = ''

  if (!registerForm.value.firstName.trim()) {
    error.value = 'Le prénom est obligatoire.'
    return
  }
  if (!registerForm.value.email.trim()) {
    error.value = "L'email est obligatoire."
    return
  }
  if (registerForm.value.password.length < 6) {
    error.value = 'Le mot de passe doit faire au moins 6 caractères.'
    return
  }

  loading.value = true
  try {
    const ok = await authStore.register(registerForm.value)
    if (ok) {
      toast('🎉 Compte créé ! Bienvenue dans la résidence !')
      router.push({ name: 'home' })
    } else {
      error.value = authStore.error ?? "Erreur lors de l'inscription."
    }
  } catch {
    error.value = 'Impossible de contacter le serveur. Vérifie que le backend tourne sur localhost:8000'
  } finally {
    loading.value = false
  }
}
</script>

<style scoped>
.auth-wrapper { min-height: 100vh; display: flex; align-items: center; justify-content: center; padding: 24px; background: var(--bg); position: relative; overflow: hidden; }
.blob { position: absolute; border-radius: 50%; pointer-events: none; }
.blob-1 { width: 500px; height: 500px; background: radial-gradient(circle, rgba(108,99,255,.12), transparent 70%); top: -100px; left: -100px; }
.blob-2 { width: 400px; height: 400px; background: radial-gradient(circle, rgba(255,101,132,.08), transparent 70%); bottom: -80px; right: -80px; }
.auth-card { background: var(--surface); border: 1px solid var(--border); border-radius: 28px; padding: 48px 40px; width: 100%; max-width: 440px; position: relative; z-index: 1; }
.auth-logo { font-family: 'Syne', sans-serif; font-weight: 800; font-size: 30px; background: linear-gradient(135deg, var(--accent), var(--accent2)); -webkit-background-clip: text; -webkit-text-fill-color: transparent; }
.auth-tag  { color: var(--muted); font-size: 14px; margin: 4px 0 28px; }
.auth-tabs { display: flex; background: var(--surface2); border-radius: 12px; padding: 4px; margin-bottom: 28px; }
.auth-tab  { flex: 1; padding: 10px; border: none; border-radius: 9px; font-size: 14px; font-weight: 600; cursor: pointer; background: transparent; color: var(--muted); transition: all .2s; }
.auth-tab.active { background: var(--surface); color: var(--text); box-shadow: 0 2px 8px rgba(0,0,0,.2); }
.form-group       { margin-bottom: 16px; }
.form-group label { display: block; font-size: 13px; color: var(--muted); margin-bottom: 7px; font-weight: 500; }
.optional         { font-weight: 400; opacity: .6; }
.form-group input { width: 100%; background: var(--surface2); border: 1.5px solid var(--border); border-radius: 12px; padding: 13px 16px; color: var(--text); font-size: 15px; outline: none; transition: border-color .2s; font-family: 'DM Sans', sans-serif; box-sizing: border-box; }
.form-group input:focus { border-color: var(--accent); }
.btn-primary { width: 100%; background: linear-gradient(135deg, var(--accent), #8b7cf8); border: none; border-radius: 12px; padding: 14px; color: white; font-family: 'Syne', sans-serif; font-size: 15px; font-weight: 700; cursor: pointer; margin-top: 8px; transition: transform .15s; }
.btn-primary:hover:not(:disabled) { transform: translateY(-2px); }
.btn-primary:disabled { opacity: .6; cursor: not-allowed; }
.auth-error { color: var(--accent2); font-size: 13px; margin-top: 12px; text-align: center; background: rgba(255,101,132,.08); border: 1px solid rgba(255,101,132,.2); border-radius: 8px; padding: 10px; }
@media (max-width: 480px) { .auth-card { padding: 32px 20px; } }
</style>