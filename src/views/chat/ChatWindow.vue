<template>
  <div>
    <!-- Header -->
    <div class="d-flex align-center mb-6">
      <v-btn icon variant="text" color="#6C3CE1" @click="router.back()" class="mr-3">
        <v-icon icon="mdi-arrow-left" />
      </v-btn>
      <div>
        <h1 class="text-h4 font-weight-bold" style="color: #2d3748;">
          {{ conversation ? `Chat del Pedido #${conversation.order_id}` : 'Chat de pedido' }}
        </h1>
        <p class="text-body-1 text-medium-emphasis">
          {{ conversation?.order_status_display }}
          <span v-if="conversation?.is_support_requested" class="ml-2">
            <v-chip color="error" size="small">🆘 Soporte solicitado</v-chip>
          </span>
        </p>
      </div>
      <v-spacer />
      <v-chip
        v-if="conversation"
        :color="chatStore.wsConnected ? 'success' : 'warning'"
        size="small"
        class="mr-3"
      >
        {{ chatStore.wsConnected ? 'En tiempo real' : 'Sin conexión en tiempo real' }}
      </v-chip>
      <v-btn
        v-if="conversation"
        color="#6C3CE1"
        variant="outlined"
        class="mr-2"
        @click="viewOrder"
      >
        Ver Pedido
      </v-btn>
      <v-btn
        v-if="conversation?.is_active"
        color="error"
        variant="outlined"
        @click="closeChat"
        :loading="closing"
      >
        <v-icon start icon="mdi-close" />
        Cerrar Chat
      </v-btn>
    </div>

    <v-alert v-if="conversationError" type="error" variant="tonal" class="mb-4">
      {{ conversationError.message || 'No se pudo abrir la conversación.' }}
      <template #append>
        <v-btn variant="text" @click="loadConversation">Reintentar</v-btn>
      </template>
    </v-alert>

    <div v-else-if="loadingConversation" class="text-center pa-8">
      <v-progress-circular indeterminate color="#6C3CE1" size="48" />
      <p class="mt-3 text-medium-emphasis">Cargando chat...</p>
    </div>

    <v-row v-else-if="conversation">
      <!-- Columna principal - Chat -->
      <v-col cols="12" lg="8">
        <v-card rounded="lg" class="chat-container" style="height: 600px; display: flex; flex-direction: column;">
          <!-- Mensajes -->
          <v-card-text class="chat-messages flex-grow-1" ref="messagesContainer">
            <div v-if="chatStore.messagesLoading" class="text-center pa-8">
              <v-progress-circular indeterminate color="#6C3CE1" />
            </div>

            <div v-else-if="messagesError" class="text-center pa-8">
              <v-alert type="error" variant="tonal">
                {{ messagesError.message || 'No se pudieron cargar los mensajes.' }}
                <template #append>
                  <v-btn variant="text" @click="loadMessages">Reintentar</v-btn>
                </template>
              </v-alert>
            </div>
            
            <div v-else-if="chatStore.messages.length === 0" class="text-center pa-8 text-medium-emphasis">
              <v-icon icon="mdi-message-text" size="48" color="grey-lighten-1" />
              <p class="mt-2">No hay mensajes aún</p>
            </div>

            <div v-else>
              <div
                v-for="message in chatStore.messages"
                :key="message.id"
                :class="['message-row', message.is_mine ? 'message-mine' : 'message-other']"
              >
                <!-- Mensajes de sistema -->
                <div v-if="message.message_type === 'system'" class="message-system">
                  <v-chip size="small" color="info" variant="tonal">
                    {{ message.content }}
                  </v-chip>
                </div>

                <!-- Mensajes normales -->
                <div v-else class="message-bubble">
                  <div v-if="!message.is_mine" class="message-sender">
                    {{ message.sender?.full_name || 'Usuario' }}
                  </div>
                  <div class="message-content">
                    {{ message.content }}
                  </div>
                  <div class="message-time">
                    {{ formatTime(message.created_at) }}
                    <span v-if="message.is_mine" class="ml-1">
                      {{ message.is_read ? '✓✓' : '✓' }}
                    </span>
                  </div>
                </div>
              </div>

              <!-- Indicador de escribiendo -->
              <div v-if="chatStore.typingUsers.length > 0" class="typing-indicator">
                <v-chip size="small" variant="tonal">
                  {{ chatStore.typingUsers[0].full_name }} está escribiendo...
                </v-chip>
              </div>
            </div>
          </v-card-text>

          <!-- Input -->
          <v-divider />
          <v-card-text class="chat-input">
            <div class="d-flex align-center gap-2">
              <v-text-field
                v-model="newMessage"
                placeholder="Escribe un mensaje..."
                variant="outlined"
                density="compact"
                hide-details
                @keyup.enter.prevent="sendMessage"
                @input="onTyping"
                :disabled="!conversation.is_active || sending"
              />
              <v-btn
                color="#6C3CE1"
                icon
                @click="sendMessage"
                :loading="sending"
                :disabled="!newMessage.trim() || !conversation.is_active || sending"
              >
                <v-icon icon="mdi-send" />
              </v-btn>
            </div>
          </v-card-text>
        </v-card>
      </v-col>

      <!-- Columna lateral - Información -->
      <v-col cols="12" lg="4">
        <!-- Información del pedido -->
        <v-card rounded="lg" class="mb-4">
          <v-card-title class="text-h6 font-weight-bold">
            Información del Pedido
          </v-card-title>
          <v-divider />
          <v-card-text>
            <div class="mb-2">
              <div class="text-caption text-medium-emphasis">Estado</div>
              <v-chip :color="getOrderStatusColor(conversation?.order_status)" size="small">
                {{ conversation?.order_status_display }}
              </v-chip>
            </div>
            <div class="mb-2">
              <div class="text-caption text-medium-emphasis">Total</div>
              <div class="font-weight-bold">{{ formatPrice(conversation?.order_total) }}</div>
            </div>
          </v-card-text>
        </v-card>

        <!-- Participantes -->
        <v-card rounded="lg">
          <v-card-title class="text-h6 font-weight-bold">
            Participantes
          </v-card-title>
          <v-divider />
          <v-card-text>
            <div
              v-for="participant in conversation?.participants || []"
              :key="participant.id"
              class="d-flex align-center mb-3"
            >
              <v-avatar
                :color="getRoleColor(participant.role)"
                size="36"
                class="mr-3"
              >
                <span class="text-white text-caption font-weight-bold">
                  {{ getInitials(participant.user.full_name) }}
                </span>
              </v-avatar>
              <div>
                <div class="font-weight-medium">{{ participant.user.full_name }}</div>
                <div class="text-caption text-medium-emphasis">
                  {{ participant.role_display }}
                  <v-badge
                    v-if="participant.unread_count > 0"
                    :content="participant.unread_count"
                    color="error"
                    inline
                    class="ml-2"
                  />
                </div>
              </div>
            </div>
          </v-card-text>
        </v-card>
      </v-col>
    </v-row>
  </div>
</template>

<script setup>
import { ref, onBeforeUnmount, nextTick, watch } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { useChatStore } from '@/stores/chat'
import { useAuthStore } from '@/stores/auth'

const route = useRoute()
const router = useRouter()
const chatStore = useChatStore()
const authStore = useAuthStore()

const newMessage = ref('')
const messagesContainer = ref(null)
const conversation = ref(null)
const loadingConversation = ref(false)
const conversationError = ref(null)
const messagesError = ref(null)
const sending = ref(false)
const closing = ref(false)

const getInitials = (name) => {
  if (!name) return 'U'
  return name.split(' ').map(n => n.charAt(0)).join('').toUpperCase().slice(0, 2)
}

const getRoleColor = (role) => {
  const colors = {
    client: 'info',
    restaurant: 'success',
    delivery: 'warning',
    support: 'error',
  }
  return colors[role] || 'grey'
}

const getOrderStatusColor = (status) => {
  const colors = {
    pending: 'warning',
    confirmed: 'info',
    preparing: 'info',
    ready: 'success',
    in_delivery: 'primary',
    delivered: 'success',
    cancelled: 'error',
  }
  return colors[status] || 'grey'
}

const formatPrice = (price) => {
  return new Intl.NumberFormat('es-MX', {
    style: 'currency',
    currency: 'MXN',
  }).format(price || 0)
}

const formatTime = (date) => {
  if (!date) return ''
  return new Date(date).toLocaleTimeString('es-ES', {
    hour: '2-digit',
    minute: '2-digit',
  })
}

const loadConversation = async () => {
  const id = route.params.id
  loadingConversation.value = true
  conversationError.value = null
  messagesError.value = null
  conversation.value = null
  chatStore.messages = []
  chatStore.typingUsers = []
  chatStore.onlineUsers = []
  chatStore.disconnectWebSocket()

  try {
    if (authStore.isAdmin) {
      const joinResult = await chatStore.joinConversation(id)
      if (!joinResult.success) {
        conversationError.value = joinResult.error || { message: 'No tienes acceso a esta conversación.' }
        return
      }
    }

    const result = await chatStore.fetchConversation(id)
    if (!result.success) {
      conversationError.value = result.error || { message: 'No se encontró la conversación.' }
      return
    }

    conversation.value = result.data
    await loadMessages()
    chatStore.connectWebSocket(id)
    scrollToBottom()
  } catch (error) {
    conversationError.value = { message: error.message || 'No se pudo abrir la conversación.' }
  } finally {
    loadingConversation.value = false
  }
}

const loadMessages = async () => {
  const result = await chatStore.fetchMessages(route.params.id)
  messagesError.value = result.success ? null : result.error
  if (result.success) scrollToBottom()
}

const sendMessage = async () => {
  const content = newMessage.value.trim()
  if (!content || sending.value || !conversation.value?.is_active) return

  sending.value = true
  try {
    const result = await chatStore.sendMessage(conversation.value.id, {
      content,
      message_type: 'text',
    })
    if (result.success) {
      newMessage.value = ''
      chatStore.sendTyping(false)
      scrollToBottom()
    }
  } finally {
    sending.value = false
  }
}

const onTyping = () => {
  chatStore.sendTyping(newMessage.value.length > 0)
}

const scrollToBottom = () => {
  nextTick(() => {
    if (messagesContainer.value) {
      const container = messagesContainer.value.$el || messagesContainer.value
      container.scrollTop = container.scrollHeight
    }
  })
}

const closeChat = async () => {
  if (!confirm('¿Estás seguro de cerrar esta conversación?')) return

  closing.value = true
  try {
    const result = await chatStore.closeConversation(conversation.value.id, {
      reason: 'Cerrado por administrador',
    })
    if (result.success) conversation.value = result.conversation
  } finally {
    closing.value = false
  }
}

const viewOrder = () => {
  router.push(`/orders/${conversation.value.order_id}`)
}

watch(() => chatStore.messages.length, () => {
  scrollToBottom()
})

watch(() => route.params.id, loadConversation, { immediate: true })

onBeforeUnmount(() => {
  chatStore.sendTyping(false)
  chatStore.disconnectWebSocket()
})
</script>

<style scoped>
.chat-container {
  display: flex;
  flex-direction: column;
}

.chat-messages {
  flex: 1;
  overflow-y: auto;
  padding: 16px;
  background: #f8f9fa;
}

.message-row {
  display: flex;
  margin-bottom: 12px;
}

.message-mine {
  justify-content: flex-end;
}

.message-other {
  justify-content: flex-start;
}

.message-system {
  width: 100%;
  text-align: center;
  margin: 8px 0;
}

.message-bubble {
  max-width: 70%;
  padding: 10px 14px;
  border-radius: 12px;
  background: white;
  box-shadow: 0 1px 2px rgba(0,0,0,0.1);
}

.message-mine .message-bubble {
  background: #6C3CE1;
  color: white;
}

.message-sender {
  font-size: 0.75rem;
  font-weight: 600;
  margin-bottom: 4px;
  color: #6C3CE1;
}

.message-content {
  font-size: 0.9rem;
  line-height: 1.4;
}

.message-time {
  font-size: 0.7rem;
  margin-top: 4px;
  opacity: 0.7;
  text-align: right;
}

.typing-indicator {
  padding: 8px;
  text-align: left;
}

.chat-input {
  padding: 12px 16px;
  background: white;
}

.gap-2 {
  gap: 8px;
}
</style>