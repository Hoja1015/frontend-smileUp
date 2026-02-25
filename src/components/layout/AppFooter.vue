<template>
  <footer class="footer">
    <div class="footer-logo">SmileUP
      
    </div>
    <div class="footer-copy">© 2025 Résid'Up — Projet école</div>
    <div class="footer-links">
      <span @click="toast('Mentions légales à venir')">Mentions légales</span>
      <span @click="toast('Contact : admin@residup.fr')">Contact</span>
    </div>
  </footer>
</template>

<script setup>
import { useToast } from '@/composables/useToast'
const { toast } = useToast()
</script>

<style scoped>
.footer       { background:var(--surface); border-top:1px solid var(--border); padding:20px 32px; display:flex; align-items:center; justify-content:space-between; flex-wrap:wrap; gap:12px; }
.footer-logo  { font-family:'Syne',sans-serif; font-weight:800; font-size:18px; background:linear-gradient(135deg,var(--accent),var(--accent2)); -webkit-background-clip:text; -webkit-text-fill-color:transparent; }
.footer-copy  { font-size:12px; color:var(--muted); }
.footer-links { display:flex; gap:16px; font-size:13px; color:var(--muted); cursor:pointer; }
.footer-links span:hover { color:var(--accent); }
</style>