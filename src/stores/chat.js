import { defineStore } from 'pinia'
import { chatService } from '@/services/chat.service'
import { handleApiError } from '@/services/api'
import { useAuthStore } from '@/stores/auth'
import { useToast } from 'vue-toastification'

const toast = useToast()

export const useChatStore = defineStore('chat', {
  state: () => ({
    // ============ CONVERSACIONES ============
    conversations: [],
    currentConversation: null,
    conversationsLoading: false,
    
    // ============ MENSAJES ============
    messages: [],
    messagesLoading: false,
    
    // ============ NO LEÍDOS ============
    totalUnread: 0,
    
    // ============ SOPORTE ============
    supportRequests: [],
    currentSupportRequest: null,
    supportLoading: false,
    
    // ============ WEBSOCKET ============
    ws: null,
    wsConnected: false,
    typingUsers: [],
    onlineUsers: [],
    
    // ============ PAGINACIÓN ============
    pagination: {
      currentPage: 1,
      totalPages: 1,
      totalItems: 0,
      itemsPerPage: 20,
    },
    
    // ============ FILTROS ============
    filters: {
      is_active: '',
      has_support: null,
    },
    
    // ============ ERRORES ============
    error: null,
  }),

  getters: {
    activeConversations: (state) => state.conversations.filter(c => c.is_active),
    closedConversations: (state) => state.conversations.filter(c => !c.is_active),
    conversationsWithSupport: (state) => state.conversations.filter(c => c.is_support_requested),
    pendingSupportRequests: (state) => state.supportRequests.filter(r => r.status === 'pending'),
    inProgressSupportRequests: (state) => state.supportRequests.filter(r => r.status === 'in_progress'),
    hasUnreadMessages: (state) => state.totalUnread > 0,
  },

  actions: {
    // ============================================================
    // 1. CONVERSACIONES
    // ============================================================
    
    async fetchConversations(page = 1) {
      this.conversationsLoading = true
      this.error = null
      try {
        const params = {
          page,
          page_size: this.pagination.itemsPerPage,
          ...this.filters,
        }
        Object.keys(params).forEach(key => {
          if (params[key] === '' || params[key] === null || params[key] === undefined) {
            delete params[key]
          }
        })

        const response = await chatService.getConversations(params)
        this.conversations = response.data.results || response.data
        this.pagination = {
          currentPage: page,
          totalPages: Math.ceil(response.data.count / this.pagination.itemsPerPage) || 1,
          totalItems: response.data.count || response.data.length,
          itemsPerPage: this.pagination.itemsPerPage,
        }
        return { success: true, data: response.data }
      } catch (error) {
        this.error = handleApiError(error)
        toast.error(this.error.message || 'Error al cargar conversaciones')
        return { success: false, error: this.error }
      } finally {
        this.conversationsLoading = false
      }
    },

    async fetchAdminConversations(page = 1) {
      this.conversationsLoading = true
      this.error = null
      try {
        const params = {
          page,
          page_size: this.pagination.itemsPerPage,
          ...this.filters,
        }
        Object.keys(params).forEach(key => {
          if (params[key] === '' || params[key] === null || params[key] === undefined) {
            delete params[key]
          }
        })

        const response = await chatService.getAdminConversations(params)
        const conversations = Array.isArray(response.data) ? response.data : response.data.results
        if (!Array.isArray(conversations)) {
          throw new Error('La respuesta de conversaciones tiene un formato inesperado')
        }
        this.conversations = conversations
        const totalItems = Array.isArray(response.data)
          ? response.data.length
          : (response.data.count ?? conversations.length)
        this.pagination = {
          currentPage: page,
          totalPages: Math.ceil(totalItems / this.pagination.itemsPerPage) || 1,
          totalItems,
          itemsPerPage: this.pagination.itemsPerPage,
        }
        return { success: true, data: response.data }
      } catch (error) {
        this.error = handleApiError(error)
        toast.error(this.error.message || 'Error al cargar conversaciones')
        return { success: false, error: this.error }
      } finally {
        this.conversationsLoading = false
      }
    },

    async fetchConversation(id) {
      this.conversationsLoading = true
      this.error = null
      try {
        const response = await chatService.getConversation(id)
        this.currentConversation = response.data
        return { success: true, data: response.data }
      } catch (error) {
        this.error = handleApiError(error)
        toast.error(this.error.message || 'Error al cargar conversación')
        return { success: false, error: this.error }
      } finally {
        this.conversationsLoading = false
      }
    },

    async fetchConversationByOrder(orderId) {
      this.conversationsLoading = true
      this.error = null
      try {
        const response = await chatService.getConversationByOrder(orderId)
        this.currentConversation = response.data
        return { success: true, data: response.data }
      } catch (error) {
        this.error = handleApiError(error)
        toast.error(this.error.message || 'Error al cargar conversación')
        return { success: false, error: this.error }
      } finally {
        this.conversationsLoading = false
      }
    },

    async closeConversation(id, data = {}) {
      try {
        const response = await chatService.closeConversation(id, data)
        const conversation = {
          ...(this.currentConversation?.id === id
            ? this.currentConversation
            : this.conversations.find(item => item.id === id)),
          ...(response.data.conversation || {}),
          is_active: false,
          closed_at: response.data.conversation?.closed_at || new Date().toISOString(),
        }
        const index = this.conversations.findIndex(c => c.id === id)
        if (index !== -1) {
          this.conversations[index] = conversation
        }
        if (this.currentConversation?.id === id) {
          this.currentConversation = conversation
        }
        toast.success('Conversación cerrada correctamente')
        return { success: true, data: response.data, conversation }
      } catch (error) {
        this.error = handleApiError(error)
        toast.error(this.error.message || 'Error al cerrar conversación')
        return { success: false, error: this.error }
      }
    },

    // ============================================================
    // 2. MENSAJES
    // ============================================================
    
    async fetchMessages(conversationId, page = 1) {
      this.messagesLoading = true
      this.error = null
      try {
        const response = await chatService.getMessages(conversationId, {
          page,
          page_size: 50,
        })
        this.messages = response.data.results || response.data
        return { success: true, data: response.data }
      } catch (error) {
        this.error = handleApiError(error)
        toast.error(this.error.message || 'Error al cargar mensajes')
        return { success: false, error: this.error }
      } finally {
        this.messagesLoading = false
      }
    },

    async sendMessage(conversationId, data) {
      try {
        const payload = {
          content: data.content,
          message_type: data.message_type || 'text',
          metadata: data.metadata || {},
        }
        const response = await chatService.sendMessage(conversationId, payload)
        this.messages.push(response.data)
        return { success: true, data: response.data }
      } catch (error) {
        this.error = handleApiError(error)
        toast.error(this.error.message || 'Error al enviar mensaje')
        return { success: false, error: this.error }
      }
    },

    async replyToMessage(conversationId, messageId, data) {
      try {
        const response = await chatService.replyToMessage(conversationId, messageId, data)
        this.messages.push(response.data)
        return { success: true, data: response.data }
      } catch (error) {
        this.error = handleApiError(error)
        toast.error(this.error.message || 'Error al responder mensaje')
        return { success: false, error: this.error }
      }
    },

    async markMessageAsRead(conversationId, messageId) {
      try {
        const response = await chatService.markMessageAsRead(conversationId, messageId)
        const index = this.messages.findIndex(m => m.id === messageId)
        if (index !== -1) {
          this.messages[index].is_read = true
        }
        return { success: true, data: response.data }
      } catch (error) {
        this.error = handleApiError(error)
        return { success: false, error: this.error }
      }
    },

    async deleteMessage(conversationId, messageId) {
      try {
        await chatService.deleteMessage(conversationId, messageId)
        const index = this.messages.findIndex(m => m.id === messageId)
        if (index !== -1) {
          this.messages[index].is_deleted = true
          this.messages[index].content = 'Mensaje eliminado'
        }
        toast.success('Mensaje eliminado')
        return { success: true }
      } catch (error) {
        this.error = handleApiError(error)
        toast.error(this.error.message || 'Error al eliminar mensaje')
        return { success: false, error: this.error }
      }
    },

    // ============================================================
    // 3. NO LEÍDOS
    // ============================================================
    
    async fetchTotalUnread() {
      try {
        const response = await chatService.getTotalUnread()
        this.totalUnread = response.data.total_unread || 0
        return { success: true, count: this.totalUnread }
      } catch (error) {
        this.error = handleApiError(error)
        console.error('Error al cargar contador:', this.error)
        return { success: false, error: this.error }
      }
    },

    async fetchConversationUnread(conversationId) {
      try {
        const response = await chatService.getConversationUnread(conversationId)
        return { success: true, data: response.data }
      } catch (error) {
        this.error = handleApiError(error)
        return { success: false, error: this.error }
      }
    },

    // ============================================================
    // 4. SOPORTE
    // ============================================================
    
    async fetchSupportRequests(params = {}) {
      this.supportLoading = true
      this.error = null
      try {
        const response = await chatService.getSupportRequests(params)
        this.supportRequests = response.data.results || response.data
        return { success: true, data: response.data }
      } catch (error) {
        this.error = handleApiError(error)
        toast.error(this.error.message || 'Error al cargar solicitudes')
        return { success: false, error: this.error }
      } finally {
        this.supportLoading = false
      }
    },

    async fetchSupportRequest(id) {
      this.supportLoading = true
      this.error = null
      try {
        const response = await chatService.getSupportRequest(id)
        this.currentSupportRequest = response.data
        return { success: true, data: response.data }
      } catch (error) {
        this.error = handleApiError(error)
        toast.error(this.error.message || 'Error al cargar solicitud')
        return { success: false, error: this.error }
      } finally {
        this.supportLoading = false
      }
    },

    async updateSupportRequest(id, data) {
      this.supportLoading = true
      this.error = null
      try {
        const response = await chatService.updateSupportRequest(id, data)
        const index = this.supportRequests.findIndex(r => r.id === id)
        if (index !== -1) {
          this.supportRequests[index] = response.data
        }
        if (this.currentSupportRequest?.id === id) {
          this.currentSupportRequest = response.data
        }
        toast.success('Solicitud actualizada correctamente')
        return { success: true, data: response.data }
      } catch (error) {
        this.error = handleApiError(error)
        toast.error(this.error.message || 'Error al actualizar solicitud')
        return { success: false, error: this.error }
      } finally {
        this.supportLoading = false
      }
    },

    async joinConversation(id) {
      try {
        const response = await chatService.joinConversation(id)
        if (this.currentConversation?.id === id) {
          this.currentConversation = response.data.conversation
        }
        return { success: true, data: response.data }
      } catch (error) {
        this.error = handleApiError(error)
        toast.error(this.error.message || 'Error al unirse a la conversación')
        return { success: false, error: this.error }
      }
    },

    // ============================================================
    // 5. WEBSOCKET
    // ============================================================
    
    connectWebSocket(conversationId) {
      const token = localStorage.getItem('access_token')
      if (!token) {
        console.error('❌ No hay token para WebSocket')
        return
      }

      const wsUrl = import.meta.env.VITE_WS_URL || 'wss://sabi-x-delivery.duckdns.org'
      const url = `${wsUrl}/ws/chat/${conversationId}/?token=${token}`

      console.log(`🔗 Conectando WebSocket de chat #${conversationId}`)

      try {
        this.ws = new WebSocket(url)

        this.ws.onopen = () => {
          console.log('✅ WebSocket de chat conectado')
          this.wsConnected = true
        }

        this.ws.onmessage = (event) => {
          try {
            const data = JSON.parse(event.data)
            console.log('📩 Mensaje WS chat:', data.event || 'message')
            this.handleWebSocketMessage(data)
          } catch (error) {
            console.error('Error al parsear mensaje WS:', error)
          }
        }

        this.ws.onerror = () => {
          console.error('❌ Error en WebSocket de chat')
          this.wsConnected = false
        }

        this.ws.onclose = () => {
          console.log('🔌 WebSocket de chat desconectado')
          this.wsConnected = false
        }
      } catch {
        console.error('❌ Error al crear WebSocket de chat')
      }
    },

    handleWebSocketMessage(data) {
      const eventType = data.type || data.event
      const eventData = data.data || data

      switch (eventType) {
        case 'new_message':
        case 'chat_message': {
          const incoming = eventData.message || data.message
          if (!incoming || this.messages.some(message => message.id === incoming.id)) break

          const authStore = useAuthStore()
          const senderId = incoming.sender_id ?? incoming.sender?.id
          const message = {
            ...incoming,
            sender: incoming.sender || {
              id: senderId,
              full_name: incoming.sender_name || incoming.username || 'Usuario',
              user_type: incoming.sender_type,
            },
            is_mine: incoming.is_mine ?? senderId === authStore.user?.id,
            is_read: incoming.is_read ?? false,
          }
          this.messages.push(message)
          if (!message.is_mine && message.id) {
            this.sendWebSocketMessage({ action: 'mark_read', message_id: message.id })
          }
          break
        }
        case 'typing': {
          const typingUser = {
            id: eventData.user_id,
            full_name: eventData.username || eventData.full_name || 'Usuario',
          }
          if (eventData.is_typing) {
            if (!this.typingUsers.find(user => user.id === typingUser.id)) {
              this.typingUsers.push(typingUser)
            }
          } else {
            this.typingUsers = this.typingUsers.filter(user => user.id !== typingUser.id)
          }
          break
        }
        case 'user_online':
          if (!this.onlineUsers.find(user => user.id === eventData.user_id)) {
            this.onlineUsers.push({
              id: eventData.user_id,
              full_name: eventData.username || eventData.full_name || 'Usuario',
            })
          }
          break
        case 'user_offline':
          this.onlineUsers = this.onlineUsers.filter(user => user.id !== eventData.user_id)
          this.typingUsers = this.typingUsers.filter(user => user.id !== eventData.user_id)
          break
        case 'message_read':
          const msgIndex = this.messages.findIndex(message => message.id === eventData.message_id)
          if (msgIndex !== -1) {
            this.messages[msgIndex].is_read = true
          }
          break
        case 'message_deleted':
          const delIndex = this.messages.findIndex(message => message.id === eventData.message_id)
          if (delIndex !== -1) {
            this.messages[delIndex].is_deleted = true
            this.messages[delIndex].content = 'Mensaje eliminado'
          }
          break
        case 'unread_count':
          this.totalUnread = eventData.total_unread || 0
          break
        case 'support_joined': {
          const supportUser = eventData.support_user || {}
          this.messages.push({
            id: Date.now(),
            message_type: 'system',
            content: `👤 ${supportUser.full_name || supportUser.name || 'Soporte'} se ha unido a la conversación`,
            created_at: eventData.joined_at || new Date().toISOString(),
            is_mine: false,
            is_read: true,
          })
          break
        }
        case 'error':
          toast.error(data.message || 'Error en la conexión del chat')
          break
      }
    },

    sendWebSocketMessage(data) {
      if (this.ws && this.ws.readyState === WebSocket.OPEN) {
        this.ws.send(JSON.stringify(data))
        return true
      }
      return false
    },

    sendTyping(isTyping) {
      this.sendWebSocketMessage({
        action: 'typing',
        is_typing: isTyping,
      })
    },

    disconnectWebSocket() {
      if (this.ws) {
        this.ws.close(1000, 'Desconexión manual')
        this.ws = null
        this.wsConnected = false
      }
    },

    // ============================================================
    // 6. FILTROS Y RESET
    // ============================================================
    
    setFilters(filters) {
      this.filters = { ...this.filters, ...filters }
    },

    clearFilters() {
      this.filters = {
        is_active: '',
        has_support: null,
      }
    },

    resetState() {
      this.conversations = []
      this.currentConversation = null
      this.messages = []
      this.totalUnread = 0
      this.supportRequests = []
      this.currentSupportRequest = null
      this.typingUsers = []
      this.onlineUsers = []
      this.error = null
      this.disconnectWebSocket()
    },
  },
})