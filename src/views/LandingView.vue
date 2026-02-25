<template>
  <div class="landing">
    <!-- Background blobs -->
    <div class="blob blob-1" />
    <div class="blob blob-2" />
    <div class="blob blob-3" />

    <!-- Header -->
    <header class="land-header">
      <div class="logo">SmileUp</div>
      <button class="btn-login" @click="$router.push({ name: 'auth' })">Se connecter →</button>
    </header>

    <!-- Hero -->
    <section class="hero fade-up">
      <div class="hero-badge">🎮 La résidence étudiante gamifiée</div>
      <h1 class="hero-title">Tisser des liens.<br>Gagner des points.<br>Vivre ensemble.</h1>
      <p class="hero-desc">
        SmileUp transforme la vie en résidence en aventure collective. Participe à des activités,
        accumule des XP et grimpe au classement avec tes voisins.
      </p>
      <div class="hero-cta">
        <button class="btn-primary" @click="$router.push({ name: 'auth' })">
          Rejoindre ma résidence 🚀
        </button>
        <span class="hero-sub">Gratuit · Inscription en 30 secondes</span>
      </div>
    </section>

    <!-- Features -->
    <section class="features">
      <div v-for="f in features" :key="f.title" class="feat-card fade-up">
        <div class="feat-icon">{{ f.icon }}</div>
        <div class="feat-title">{{ f.title }}</div>
        <div class="feat-desc">{{ f.desc }}</div>
      </div>
    </section>

    <!-- Stats -->
    <section class="stats-section">
      <div v-for="s in stats" :key="s.label" class="stat-pill">
        <span class="stat-val">{{ s.val }}</span>
        <span class="stat-lbl">{{ s.label }}</span>
      </div>
    </section>

    <!-- CTA final -->
    <section class="final-cta fade-up">
      <h2>Prêt à rejoindre la communauté ?</h2>
      <button class="btn-primary large" @click="$router.push({ name: 'auth' })">
        Créer mon compte gratuitement →
      </button>
    </section>

    <!-- Footer -->
    <footer class="land-footer">
      <span>© 2025 Résid'Up</span>
      <span class="land-footer-sep">•</span>
      <span>Fait avec ❤️ pour les étudiants</span>
    </footer>
  </div>
</template>

<script setup lang="ts">
const features = [
  { icon: '🎮', title: 'Activités & Défis', desc: 'Ménage commun, soirées, défis éco… Chaque action en groupe te rapporte des XP.' },
  { icon: '🏆', title: 'Classement live', desc: 'Suis ta progression en temps réel face aux autres résidents de ton bâtiment.' },
  { icon: '💬', title: 'Chat de résidence', desc: 'Coordonne-toi avec tes voisins, lance des invitations, échange facilement.' },
  { icon: '🥇', title: 'Badges & Niveaux', desc: 'Monte de Bronze à Legend en débloquant des badges exclusifs mérités.' },
]

const stats = [
  { val: '0 XP', label: 'Au départ pour tout le monde' },
  { val: '100%', label: 'Points gagnés à l\'effort' },
  { val: '∞', label: 'Activités possibles' },
]
</script>

<style scoped>
.landing     { min-height: 100vh; background: var(--bg); color: var(--text); padding: 0 20px; position: relative; overflow: hidden; }
.blob        { position: absolute; border-radius: 50%; pointer-events: none; filter: blur(60px); }
.blob-1      { width: 600px; height: 600px; background: rgba(108,99,255,.08); top: -150px; left: -150px; }
.blob-2      { width: 400px; height: 400px; background: rgba(255,101,132,.06); bottom: 200px; right: -100px; }
.blob-3      { width: 300px; height: 300px; background: rgba(67,233,123,.05); top: 40%; left: 40%; }

.land-header { display: flex; justify-content: space-between; align-items: center; padding: 24px 0; max-width: 900px; margin: 0 auto; position: relative; z-index: 10; }
.logo        { font-family: 'Inter', sans-serif; font-weight: 800; font-size: 24px; background: linear-gradient(135deg, var(--accent), var(--accent2)); -webkit-background-clip: text; -webkit-text-fill-color: transparent; }
.btn-login   { background: var(--surface); border: 1px solid var(--border); border-radius: 10px; padding: 10px 20px; color: var(--text); font-family: 'DM Sans', sans-serif; font-weight: 600; font-size: 14px; cursor: pointer; transition: border-color .2s; }
.btn-login:hover { border-color: var(--accent); }

.hero        { max-width: 700px; margin: 60px auto 80px; text-align: center; position: relative; z-index: 1; }
.hero-badge  { display: inline-block; background: rgba(108,99,255,.12); border: 1px solid rgba(108,99,255,.3); border-radius: 50px; padding: 8px 18px; font-size: 13px; font-weight: 600; color: var(--accent); margin-bottom: 24px; }
.hero-title  { font-family: 'Inter', sans-serif; font-size: clamp(32px, 6vw, 56px); font-weight: 800; line-height: 1.1; margin-bottom: 20px; }
.hero-desc   { font-size: 17px; color: var(--muted); line-height: 1.7; max-width: 500px; margin: 0 auto 32px; }
.hero-cta    { display: flex; flex-direction: column; align-items: center; gap: 12px; }
.hero-sub    { font-size: 13px; color: var(--muted); }

.btn-primary { background: linear-gradient(135deg, var(--accent), #8b7cf8); border: none; border-radius: 14px; padding: 14px 28px; color: white; font-family: 'Syne', sans-serif; font-size: 16px; font-weight: 700; cursor: pointer; transition: transform .15s, box-shadow .15s; box-shadow: 0 8px 24px rgba(108,99,255,.3); }
.btn-primary:hover { transform: translateY(-3px); box-shadow: 0 12px 32px rgba(108,99,255,.4); }
.btn-primary.large { padding: 18px 36px; font-size: 18px; }

.features    { display: grid; grid-template-columns: repeat(auto-fit, minmax(200px, 1fr)); gap: 16px; max-width: 900px; margin: 0 auto 60px; position: relative; z-index: 1; }
.feat-card   { background: var(--surface); border: 1px solid var(--border); border-radius: 20px; padding: 24px; transition: transform .2s, border-color .2s; }
.feat-card:hover { transform: translateY(-4px); border-color: rgba(108,99,255,.4); }
.feat-icon   { font-size: 32px; margin-bottom: 12px; }
.feat-title  { font-family: 'Inter', sans-serif; font-size: 16px; font-weight: 700; margin-bottom: 8px; }
.feat-desc   { font-size: 13px; color: var(--muted); line-height: 1.6; }

.stats-section { display: flex; justify-content: center; gap: 24px; flex-wrap: wrap; max-width: 600px; margin: 0 auto 80px; position: relative; z-index: 1; }
.stat-pill   { background: var(--surface); border: 1px solid var(--border); border-radius: 16px; padding: 20px 28px; text-align: center; }
.stat-val    { display: block; font-family: 'Inter', sans-serif; font-size: 28px; font-weight: 800; color: var(--accent); }
.stat-lbl    { display: block; font-size: 12px; color: var(--muted); margin-top: 4px; }

.final-cta   { text-align: center; max-width: 500px; margin: 0 auto 60px; position: relative; z-index: 1; }
.final-cta h2 { font-family: 'Inter', sans-serif; font-size: 26px; font-weight: 800; margin-bottom: 24px; }

.land-footer     { text-align: center; padding: 24px 0 40px; color: var(--muted); font-size: 13px; }
.land-footer-sep { margin: 0 8px; }

@media (max-width: 600px) {
  .hero { margin: 40px auto 60px; }
  .features { grid-template-columns: 1fr 1fr; }
}
</style>
