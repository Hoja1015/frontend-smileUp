<template>
  <AppLayout>
    <!-- Room list -->
    <template v-if="!activeRoom">
      <div class="sec-title">💬 Messages</div>
      <div
        v-for="room in rooms"
        :key="room.id"
        class="chat-room"
        @click="openRoom(room)"
      >
        <div class="room-icon" :style="{ background: room.bg }">{{ room.icon }}</div>
        <div class="room-body">
          <div class="room-name">{{ room.name }}</div>
          <div class="room-preview">{{ lastMessage(room.id) }}</div>
        </div>
        <div class="room-meta">
          <span class="room-time">{{ lastTime(room.id) }}</span>
          <span v-if="room.unread" class="unread">{{ room.unread }}</span>
        </div>
      </div>
    </template>

    <!-- Chat window -->
    <ChatWindow
      v-else
      :room="activeRoom"
      :messages="currentMessages"
      :typing="typing"
      @back="activeRoom = null"
      @send="handleSend"
    />
  </AppLayout>
</template>

<script setup>
import { ref, computed }  from 'vue'
import AppLayout          from '@/components/layout/AppLayout.vue'
import ChatWindow         from '@/components/chat/ChatWindow.vue'
import { useChatStore }   from '@/stores/chat'
import { useChat }        from '@/composables/useChat'

const chatStore = useChatStore()
const { sendAndReply } = useChat()

const activeRoom = ref(null)
const typing     = ref(false)
const rooms      = computed(() => chatStore.rooms)

const currentMessages = computed(() =>
  activeRoom.value ? (chatStore.messages[activeRoom.value.id] || []) : []
)

function lastMessage(id) {
  const msgs = chatStore.messages[id] || []
  return msgs.length ? msgs[msgs.length - 1].text.replace(/\*\*/g,'').slice(0, 50) + '…' : ''
}

function lastTime(id) {
  const msgs = chatStore.messages[id] || []
  return msgs.length ? msgs[msgs.length - 1].time : ''
}

function openRoom(room) {
  activeRoom.value = room
  chatStore.clearUnread(room.id)
}

async function handleSend(text) {
  if (!activeRoom.value) return
  typing.value = activeRoom.value.id === 'ia'
  await sendAndReply(activeRoom.value.id, text)
  typing.value = false
}
</script>

<style scoped>
.sec-title   { font-family:'Syne',sans-serif; font-size:17px; font-weight:700; margin-bottom:14px; }
.chat-room   { background:var(--surface); border:1px solid var(--border); border-radius:14px; padding:14px 16px; display:flex; align-items:center; gap:14px; margin-bottom:10px; cursor:pointer; transition:border-color .2s, transform .15s; }
.chat-room:hover { border-color:var(--accent); transform:translateX(3px); }
.room-icon   { width:44px; height:44px; border-radius:13px; display:flex; align-items:center; justify-content:center; font-size:20px; font-weight:800; flex-shrink:0; }
.room-body   { flex:1; min-width:0; }
.room-name   { font-weight:600; font-size:14px; margin-bottom:3px; }
.room-preview{ font-size:12px; color:var(--muted); white-space:nowrap; overflow:hidden; text-overflow:ellipsis; }
.room-meta   { display:flex; flex-direction:column; align-items:flex-end; gap:5px; margin-left:auto; }
.room-time   { font-size:11px; color:var(--muted); }
.unread      { background:var(--accent); border-radius:999px; min-width:18px; height:18px; padding:0 5px; display:flex; align-items:center; justify-content:center; font-size:10px; font-weight:700; color:white; }
</style>