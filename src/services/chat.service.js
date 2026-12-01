import api from './api'

export const chatService = {
  // ============ CONVERSACIONES ============
  
  // GET /api/v1/chat/conversations/ - Listar mis conversaciones
  getConversations(params = {}) {
    return api.get('/chat/conversations/', { params })
  },

  // GET /api/v1/chat/conversations/{id}/ - Ver detalle
  getConversation(id) {
    return api.get(`/chat/conversations/${id}/`)
  },

  // GET /api/v1/chat/conversations/by-order/{order_id}/ - Por pedido
  getConversationByOrder(orderId) {
    return api.get(`/chat/conversations/by-order/${orderId}/`)
  },

  // POST /api/v1/chat/conversations/{id}/close/ - Cerrar conversación
  closeConversation(id, data = {}) {
    return api.post(`/chat/conversations/${id}/close/`, data)
  },

  // ============ MENSAJES ============
  
  // GET /api/v1/chat/conversations/{id}/messages/ - Listar mensajes
  getMessages(conversationId, params = {}) {
    return api.get(`/chat/conversations/${conversationId}/messages/`, { params })
  },

  // POST /api/v1/chat/conversations/{id}/messages/send/ - Enviar mensaje
  sendMessage(conversationId, data) {
    return api.post(`/chat/conversations/${conversationId}/messages/send/`, data)
  },

  // POST /api/v1/chat/conversations/{id}/messages/{msg_id}/reply/ - Responder
  replyToMessage(conversationId, messageId, data) {
    return api.post(`/chat/conversations/${conversationId}/messages/${messageId}/reply/`, data)
  },

  // POST /api/v1/chat/conversations/{id}/messages/{msg_id}/read/ - Marcar leído
  markMessageAsRead(conversationId, messageId) {
    return api.post(`/chat/conversations/${conversationId}/messages/${messageId}/read/`)
  },

  // DELETE /api/v1/chat/conversations/{id}/messages/{msg_id}/ - Eliminar
  deleteMessage(conversationId, messageId) {
    return api.delete(`/chat/conversations/${conversationId}/messages/${messageId}/`)
  },

  // ============ NO LEÍDOS ============
  
  // GET /api/v1/chat/conversations/{id}/unread/ - No leídos de conversación
  getConversationUnread(conversationId) {
    return api.get(`/chat/conversations/${conversationId}/unread/`)
  },

  // GET /api/v1/chat/unread/total/ - Total no leídos
  getTotalUnread() {
    return api.get('/chat/unread/total/')
  },

  // ============ ADMIN - SOLICITUDES DE SOPORTE ============
  
  // GET /api/v1/chat/admin/support-requests/ - Listar solicitudes
  getSupportRequests(params = {}) {
    return api.get('/chat/admin/support-requests/', { params })
  },

  // GET /api/v1/chat/admin/support-requests/{id}/ - Detalle
  getSupportRequest(id) {
    return api.get(`/chat/admin/support-requests/${id}/`)
  },

  // PUT /api/v1/chat/admin/support-requests/{id}/ - Actualizar solicitud
  updateSupportRequest(id, data) {
    return api.put(`/chat/admin/support-requests/${id}/`, data)
  },

  // ============ ADMIN - CONVERSACIONES ============
  
  // GET /api/v1/chat/admin/conversations/ - Listar todas
  getAdminConversations(params = {}) {
    return api.get('/chat/admin/conversations/', { params })
  },

  // POST /api/v1/chat/admin/conversations/{id}/join/ - Unirse
  joinConversation(id) {
    return api.post(`/chat/admin/conversations/${id}/join/`)
  },
}