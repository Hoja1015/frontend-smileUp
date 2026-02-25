<template>
  <div class="win">
    <!-- Header -->
    <div class="win-header">
      <button class="back" @click="$emit('back')">←</button>
      <div class="win-icon" :style="{ background: room.bg }">{{ room.icon }}</div>
      <div>
        <div class="win-name">{{ room.name }}</div>
        <div class="win-sub">{{ room.sub }}</div>
      </div>
    </div>

    <!-- Messages -->
    <div class="msgs" ref="msgsRef">
      <template v-for="(msg, i) in messages" :key="i">
        <div :class="['msg', { sent: msg.sent }]">
          <div v-if="!msg.sent" class="msg-av" :style="{ background: msg.color || '#6c63ff' }">
            {{ msg.from?.[0] || '?' }}
          </div>
          <div class="msg-inner">
            <div v-if="!msg.sent" class="msg-from">{{ msg.from }}</div>
            <div class="bubble" v-html="formatMsg(msg.text)" />
            <div class="msg-time">{{ msg.time }}</div>
          </div>
        </div>
      </template>
      <!-- Typing indicator -->
      <div v-if="typing" class="msg">
        <div class="msg-av" style="background:linear-gradient(135deg,#6c63ff,#38f9d7)">🤖</div>
        <div class="msg-inner">
          <div class="typing"><span/><span/><span/></div>
        </div>
      </div>
    </div>

    <!-- Input -->
    <div class="input-row">
      <input
        v-model="text"
        class="input"
        placeholder="Écris un message…"
        @keyup.enter="send"
      />
      <button class="send-btn" @click="send">➤</button>
    </div>
  </div>
</template>

<script setup>
import { ref, watch, nextTick } from 'vue'

const props = defineProps({ room: Object, messages: Array, typing: Boolean })
const emit  = defineEmits(['back', 'send'])

const text    = ref('')
const msgsRef = ref(null)

watch(() => props.messages.length, async () => {
  await nextTick()
  if (msgsRef.value) msgsRef.value.scrollTop = msgsRef.value.scrollHeight
}, { immediate: true })

function send() {
  if (!text.value.trim()) return
  emit('send', text.value.trim())
  text.value = ''
}

function formatMsg(t) {
  return t.replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>').replace(/\n/g, '<br>')
}
</script>

<style scoped>
.win        { display:flex; flex-direction:column; height:calc(100vh - 64px - 80px); }
.win-header { display:flex; align-items:center; gap:12px; margin-bottom:16px; padding-bottom:14px; border-bottom:1px solid var(--border); }
.back       { background:var(--surface2); border:1px solid var(--border); border-radius:9px; width:36px; height:36px; display:flex; align-items:center; justify-content:center; cursor:pointer; font-size:16px; flex-shrink:0; }
.win-icon   { width:40px; height:40px; border-radius:12px; display:flex; align-items:center; justify-content:center; font-size:18px; font-weight:800; flex-shrink:0; }
.win-name   { font-family:'Syne',sans-serif; font-weight:700; font-size:15px; }
.win-sub    { font-size:11px; color:var(--muted); }
.msgs       { flex:1; overflow-y:auto; display:flex; flex-direction:column; gap:12px; margin-bottom:14px; }
.msg        { display:flex; gap:10px; max-width:78%; }
.msg.sent   { flex-direction:row-reverse; align-self:flex-end; }
.msg-av     { width:32px; height:32px; border-radius:50%; display:flex; align-items:center; justify-content:center; font-size:12px; font-weight:700; flex-shrink:0; align-self:flex-end; }
.msg-inner  { display:flex; flex-direction:column; }
.msg-from   { font-size:10px; color:var(--muted); margin-bottom:3px; font-weight:600; }
.bubble     { background:var(--surface2); border-radius:18px 18px 18px 4px; padding:10px 14px; font-size:14px; line-height:1.5; }
.sent .bubble { background:var(--accent); color:white; border-radius:18px 18px 4px 18px; }
.msg-time   { font-size:10px; color:var(--muted); margin-top:3px; }
.sent .msg-time { text-align:right; }
.typing     { display:flex; gap:5px; padding:14px; background:var(--surface2); border-radius:18px 18px 18px 4px; }
.typing span { width:7px; height:7px; background:var(--muted); border-radius:50%; animation:typingDot 1.2s infinite; }
.typing span:nth-child(2) { animation-delay:.2s; }
.typing span:nth-child(3) { animation-delay:.4s; }
@keyframes typingDot { 0%,60%,100%{transform:translateY(0);opacity:.4;} 30%{transform:translateY(-6px);opacity:1;} }
.input-row  { display:flex; gap:10px; }
.input      { flex:1; background:var(--surface2); border:1.5px solid var(--border); border-radius:12px; padding:12px 16px; color:var(--text); font-family:'DM Sans',sans-serif; font-size:14px; outline:none; transition:border-color .2s; }
.input:focus { border-color:var(--accent); }
.send-btn   { background:var(--accent); border:none; border-radius:12px; width:46px; height:46px; display:flex; align-items:center; justify-content:center; cursor:pointer; font-size:18px; color:white; transition:transform .15s; }
.send-btn:hover { transform:scale(1.06); }
</style>