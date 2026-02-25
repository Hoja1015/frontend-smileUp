<template>
  <AppLayout>
    <!-- Avatar + nom -->
    <div class="profile-top">
      <div class="av-wrap">
        <div class="av" :style="{ background: user?.color ?? 'var(--accent)' }">{{ initials }}</div>
        <div class="av-badge">{{ levelBadge }}</div>
      </div>
      <div class="profile-name">{{ user?.firstName }} {{ user?.lastName }}</div>
      <div class="profile-tag">🏠 {{ residenceLabel || 'Résidence étudiante' }}</div>

      <div v-if="user" class="stats-row">
        <div class="ps">
          <div class="ps-val">{{ user.xp }}</div>
          <div class="ps-lbl">XP</div>
        </div>
        <div class="ps">
          <div class="ps-val">{{ user.badges?.length ?? 0 }}</div>
          <div class="ps-lbl">Badges</div>
        </div>
        <div class="ps">
          <div class="ps-val">{{ user.rank ? user.rank + 'ème' : '–' }}</div>
          <div class="ps-lbl">Classement</div>
        </div>
      </div>

      <div v-if="user" class="xp-card">
        <div class="xp-header">
          <span>{{ levelBadge }} {{ user.level }}</span>
          <span class="xp-nums">{{ user.xp }} / {{ user.xpMax }} XP</span>
        </div>
        <ProgressBar :value="xpPercent" />
        <div class="xp-tip">Plus que {{ user.xpMax - user.xp }} XP pour le niveau suivant ⚡</div>
      </div>
    </div>

    <!-- Mes informations -->
    <div class="p-section">
      <div class="p-sec-header">
        <div class="p-sec-title">Mes informations</div>
        <button class="btn-edit" @click="toggleEdit">
          {{ editing ? '✕ Annuler' : '✏️ Modifier' }}
        </button>
      </div>

      <!-- Mode lecture -->
      <template v-if="!editing">
        <ProfileRow icon="📧" bg="rgba(108,99,255,.12)" label="Email"     :value="user?.email    || ''" />
        <ProfileRow icon="👤" bg="rgba(67,233,123,.12)"  label="Prénom"   :value="user?.firstName || ''" />
        <ProfileRow icon="👤" bg="rgba(67,233,123,.12)"  label="Nom"      :value="user?.lastName  || '–'" />
        <ProfileRow icon="🏠" bg="rgba(255,101,132,.12)" label="Chambre"  :value="user?.room      || '–'" />
        <ProfileRow icon="🏢" bg="rgba(255,215,0,.12)"   label="Bâtiment" :value="user?.building  || '–'" />
      </template>

      <!-- Mode édition -->
      <div v-else class="edit-form">
        <div class="form-row">
          <div class="form-group">
            <label>Prénom *</label>
            <input v-model="editForm.firstName" type="text" placeholder="Prénom" />
          </div>
          <div class="form-group">
            <label>Nom</label>
            <input v-model="editForm.lastName" type="text" placeholder="Nom de famille" />
          </div>
        </div>
        <div class="form-group">
          <label>Email *</label>
          <input v-model="editForm.email" type="email" placeholder="email@exemple.com" />
        </div>
        <div class="form-row">
          <div class="form-group">
            <label>Chambre</label>
            <input v-model="editForm.room" type="text" placeholder="Ex: 214" />
          </div>
          <div class="form-group">
            <label>Bâtiment</label>
            <input v-model="editForm.building" type="text" placeholder="Ex: A" />
          </div>
        </div>
        <div class="form-group">
          <label>Nouveau mot de passe <span class="optional">(laisser vide pour ne pas changer)</span></label>
          <input v-model="editForm.newPassword" type="password" placeholder="6 caractères minimum" />
        </div>
        <button class="btn-save" :disabled="saving" @click="saveProfile">
          {{ saving ? 'Enregistrement…' : '💾 Enregistrer les modifications' }}
        </button>
        <p v-if="saveError"   class="msg-error">❌ {{ saveError }}</p>
        <p v-if="saveSuccess" class="msg-ok">✅ Profil mis à jour avec succès !</p>
      </div>
    </div>

    <!-- Badges -->
    <div class="p-section">
      <div class="p-sec-title">Mes badges</div>
      <div v-if="!apiBadges.length" class="empty-text">
        Lance des activités pour gagner tes premiers badges ! 🎯
      </div>
      <div v-else class="badges-row">
        <div
          v-for="b in apiBadges"
          :key="b.id"
          :class="['badge-item', { locked: !b.unlocked }]"
          :title="b.hint"
          @click="toast(b.unlocked ? `${b.emoji} ${b.name} !` : `🔒 ${b.hint}`)"
        >
          <span class="badge-bg">{{ b.emoji }}</span>
          <span class="badge-lbl">{{ b.name }}</span>
          <span v-if="!b.unlocked" class="badge-lock">🔒</span>
        </div>
      </div>
    </div>

    <!-- Paramètres -->
    <div class="p-section">
      <div class="p-sec-title">Paramètres</div>

      <div class="setting-row" @click="toggleTheme">
        <div class="setting-left">
          <div class="setting-icon" style="background:rgba(255,215,0,.12)">🌙</div>
          <div>
            <div class="setting-label">Mode sombre</div>
            <div class="setting-sub">{{ dark ? 'Activé' : 'Désactivé' }}</div>
          </div>
        </div>
        <div :class="['toggle', { on: dark }]"><div class="toggle-thumb" /></div>
      </div>

      <div class="setting-row" @click="toggleNotifications">
        <div class="setting-left">
          <div class="setting-icon" style="background:rgba(108,99,255,.12)">🔔</div>
          <div>
            <div class="setting-label">Notifications</div>
            <div class="setting-sub">{{ notifEnabled ? 'Activées' : 'Désactivées' }}</div>
          </div>
        </div>
        <div :class="['toggle', { on: notifEnabled }]"><div class="toggle-thumb" /></div>
      </div>

      <div class="setting-row" @click="soundEnabled = !soundEnabled; savePref('sound_enabled', soundEnabled)">
        <div class="setting-left">
          <div class="setting-icon" style="background:rgba(67,233,123,.12)">🔊</div>
          <div>
            <div class="setting-label">Sons</div>
            <div class="setting-sub">{{ soundEnabled ? 'Activés' : 'Désactivés' }}</div>
          </div>
        </div>
        <div :class="['toggle', { on: soundEnabled }]"><div class="toggle-thumb" /></div>
      </div>
    </div>

    <button class="logout-btn" @click="doLogout">🚪 Se déconnecter</button>
  </AppLayout>
</template>

<script setup lang="ts">
import { computed, ref, onMounted, reactive } from 'vue'
import { useRouter }                           from 'vue-router'
import AppLayout                               from '@/components/layout/AppLayout.vue'
import ProgressBar                             from '@/components/ui/ProgressBar.vue'
import ProfileRow                              from '@/components/ui/ProfileRow.vue'
import { useAuthStore }                        from '@/stores/auth'
import { useTheme }                            from '@/composables/useTheme'
import { useToast }                            from '@/composables/useToast'
import { getBadgesApi }                        from '@/api/activities.api'

interface ApiBadge { id: number; name: string; emoji: string; unlocked: boolean; hint: string }

const router                = useRouter()
const auth                  = useAuthStore()
const { dark, toggleTheme } = useTheme()
const { toast }             = useToast()

const user      = computed(() => auth.user)
const initials  = computed(() => auth.userInitials)
const xpPercent = computed(() =>
  Math.min(100, Math.round(((user.value?.xp ?? 0) / (user.value?.xpMax ?? 500)) * 100))
)
const residenceLabel = computed(() => {
  const u = user.value
  if (!u) return ''
  return [u.residence, u.building ? `Bât. ${u.building}` : null, u.room ? `Ch. ${u.room}` : null]
    .filter(Boolean).join(' • ')
})
const levelBadge = computed(() => {
  const map: Record<string, string> = { Bronze: '🥉', Silver: '🥈', Gold: '🥇', Legend: '👑' }
  return map[user.value?.level ?? 'Bronze'] ?? '🥉'
})

// Badges
const apiBadges = ref<ApiBadge[]>([])

// Edition
const editing     = ref(false)
const saving      = ref(false)
const saveError   = ref('')
const saveSuccess = ref(false)
const editForm    = reactive({
  firstName:   '',
  lastName:    '',
  email:       '',
  room:        '',
  building:    '',
  newPassword: '',
})

// Paramètres
const notifEnabled = ref(localStorage.getItem('notif_enabled') !== 'false')
const soundEnabled = ref(localStorage.getItem('sound_enabled') !== 'false')

function savePref(key: string, val: boolean) {
  localStorage.setItem(key, String(val))
}

function toggleNotifications() {
  notifEnabled.value = !notifEnabled.value
  savePref('notif_enabled', notifEnabled.value)
  toast(notifEnabled.value ? '🔔 Notifications activées !' : '🔕 Notifications désactivées')
}

function toggleEdit() {
  editing.value = !editing.value
  saveError.value  = ''
  saveSuccess.value = false
  if (editing.value && user.value) {
    // Pré-remplir avec les infos actuelles
    editForm.firstName   = user.value.firstName ?? ''
    editForm.lastName    = user.value.lastName  ?? ''
    editForm.email       = user.value.email     ?? ''
    editForm.room        = user.value.room      ?? ''
    editForm.building    = user.value.building  ?? ''
    editForm.newPassword = ''
  }
}

async function saveProfile() {
  saveError.value   = ''
  saveSuccess.value = false

  if (!editForm.firstName.trim()) {
    saveError.value = 'Le prénom est obligatoire.'
    return
  }
  if (!editForm.email.trim()) {
    saveError.value = "L'email est obligatoire."
    return
  }
  if (editForm.newPassword && editForm.newPassword.length < 6) {
    saveError.value = 'Le mot de passe doit faire au moins 6 caractères.'
    return
  }

  saving.value = true
  try {
    const payload: Record<string, string> = {
      firstName: editForm.firstName,
      lastName:  editForm.lastName,
      email:     editForm.email,
      room:      editForm.room,
      building:  editForm.building,
    }
    if (editForm.newPassword) {
      payload.password = editForm.newPassword
    }

    const ok = await auth.updateProfile(payload)
    if (ok) {
      saveSuccess.value = true
      editing.value     = false
      toast('✅ Profil mis à jour !')
    } else {
      saveError.value = 'Erreur lors de la sauvegarde. Réessaie.'
    }
  } finally {
    saving.value = false
  }
}

onMounted(async () => {
  await auth.fetchMe()
  try {
    const { data } = await getBadgesApi()
    apiBadges.value = data.badges ?? []
  } catch {
    apiBadges.value = []
  }
})

function doLogout() {
  auth.logout()
  router.push({ name: 'auth' })
}
</script>

<style scoped>
.profile-top  { text-align: center; padding: 20px 0 28px; }
.av-wrap      { position: relative; display: inline-block; margin-bottom: 16px; }
.av           { width: 96px; height: 96px; border-radius: 50%; display: flex; align-items: center; justify-content: center; font-family: 'Syne', sans-serif; font-size: 36px; font-weight: 800; color: white; border: 3px solid var(--border); margin: 0 auto; }
.av-badge     { position: absolute; bottom: 2px; right: -2px; background: var(--gold); border-radius: 50%; width: 26px; height: 26px; display: flex; align-items: center; justify-content: center; font-size: 13px; border: 2px solid var(--bg); }
.profile-name { font-family: 'Syne', sans-serif; font-size: 24px; font-weight: 800; margin-bottom: 4px; }
.profile-tag  { color: var(--muted); font-size: 14px; margin-bottom: 20px; }
.stats-row    { display: flex; justify-content: center; gap: 28px; margin-bottom: 24px; }
.ps-val       { font-family: 'Syne', sans-serif; font-size: 22px; font-weight: 800; }
.ps-lbl       { font-size: 11px; color: var(--muted); }
.xp-card      { background: var(--surface); border: 1px solid var(--border); border-radius: 16px; padding: 16px 20px; text-align: left; }
.xp-header    { display: flex; justify-content: space-between; margin-bottom: 8px; font-family: 'Syne', sans-serif; font-weight: 700; }
.xp-nums      { font-size: 13px; color: var(--muted); font-family: 'DM Sans', sans-serif; }
.xp-tip       { font-size: 12px; color: var(--accent3); margin-top: 6px; }

/* Sections */
.p-section    { background: var(--surface); border: 1px solid var(--border); border-radius: 18px; padding: 20px; margin-bottom: 14px; }
.p-sec-title  { font-family: 'Syne', sans-serif; font-size: 12px; font-weight: 700; text-transform: uppercase; letter-spacing: .8px; color: var(--muted); margin-bottom: 14px; }
.p-sec-header { display: flex; justify-content: space-between; align-items: center; margin-bottom: 14px; }
.p-sec-header .p-sec-title { margin-bottom: 0; }
.btn-edit     { font-size: 13px; font-weight: 600; color: var(--accent); background: rgba(108,99,255,.1); border: none; border-radius: 8px; padding: 6px 12px; cursor: pointer; transition: background .2s; }
.btn-edit:hover { background: rgba(108,99,255,.2); }

/* Formulaire */
.edit-form    { display: flex; flex-direction: column; gap: 12px; }
.form-row     { display: grid; grid-template-columns: 1fr 1fr; gap: 12px; }
.form-group   { display: flex; flex-direction: column; gap: 6px; }
.form-group label   { font-size: 12px; color: var(--muted); font-weight: 600; }
.optional           { font-weight: 400; opacity: .6; }
.form-group input   { background: var(--surface2); border: 1.5px solid var(--border); border-radius: 10px; padding: 11px 14px; color: var(--text); font-size: 14px; outline: none; transition: border-color .2s; font-family: 'DM Sans', sans-serif; }
.form-group input:focus { border-color: var(--accent); }
.btn-save     { background: linear-gradient(135deg, var(--accent), #8b7cf8); border: none; border-radius: 10px; padding: 13px; color: white; font-family: 'Syne', sans-serif; font-size: 14px; font-weight: 700; cursor: pointer; transition: transform .15s; }
.btn-save:hover:not(:disabled) { transform: translateY(-2px); }
.btn-save:disabled { opacity: .6; cursor: not-allowed; }
.msg-error    { color: var(--accent2); font-size: 13px; text-align: center; background: rgba(255,101,132,.08); border: 1px solid rgba(255,101,132,.2); border-radius: 8px; padding: 8px; }
.msg-ok       { color: #43e97b; font-size: 13px; text-align: center; background: rgba(67,233,123,.08); border: 1px solid rgba(67,233,123,.2); border-radius: 8px; padding: 8px; }

/* Badges */
.badges-row   { display: flex; gap: 12px; flex-wrap: wrap; }
.badge-item   { display: flex; flex-direction: column; align-items: center; gap: 4px; cursor: pointer; position: relative; }
.badge-item.locked { opacity: .35; }
.badge-bg     { font-size: 28px; border-radius: 12px; width: 54px; height: 54px; display: flex; align-items: center; justify-content: center; background: var(--surface2); }
.badge-lbl    { font-size: 10px; color: var(--muted); font-weight: 600; text-align: center; max-width: 60px; }
.badge-lock   { position: absolute; top: -4px; right: -4px; font-size: 12px; }
.empty-text   { color: var(--muted); font-size: 13px; }

/* Toggle */
.setting-row  { display: flex; align-items: center; justify-content: space-between; padding: 12px 0; border-bottom: 1px solid var(--border); cursor: pointer; }
.setting-row:last-child { border-bottom: none; }
.setting-left { display: flex; align-items: center; gap: 12px; }
.setting-icon { width: 38px; height: 38px; border-radius: 10px; display: flex; align-items: center; justify-content: center; font-size: 18px; }
.setting-label { font-weight: 600; font-size: 14px; }
.setting-sub   { font-size: 12px; color: var(--muted); margin-top: 2px; }
.toggle       { width: 46px; height: 26px; border-radius: 999px; background: var(--border); position: relative; transition: background .3s; flex-shrink: 0; }
.toggle.on    { background: var(--accent); }
.toggle-thumb { width: 20px; height: 20px; border-radius: 50%; background: white; position: absolute; top: 3px; left: 3px; transition: left .3s; box-shadow: 0 1px 4px rgba(0,0,0,.3); }
.toggle.on .toggle-thumb { left: 23px; }

.logout-btn   { width: 100%; background: rgba(255,101,132,.08); border: 1px solid rgba(255,101,132,.25); border-radius: 12px; padding: 14px; color: var(--accent2); font-family: 'Syne', sans-serif; font-size: 15px; font-weight: 700; cursor: pointer; transition: background .2s; margin-top: 8px; }
.logout-btn:hover { background: rgba(255,101,132,.15); }

@media (max-width: 480px) { .form-row { grid-template-columns: 1fr; } }
</style>