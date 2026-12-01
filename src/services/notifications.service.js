import api from './api'

export const notificationsService = {
  // ============ NOTIFICACIONES DEL USUARIO ============
  
  getNotifications(params = {}) {
    return api.get('/notifications/', { params })
  },

  getUnreadNotifications(params = {}) {
    return api.get('/notifications/unread/', { params })
  },

  getUnreadCount() {
    return api.get('/notifications/unread/count/')
  },

  getNotification(id) {
    return api.get(`/notifications/${id}/`)
  },

  markAsRead(id) {
    return api.post(`/notifications/${id}/read/`)
  },

  markAllAsRead() {
    return api.post('/notifications/read-all/')
  },

  deleteNotification(id) {
    return api.delete(`/notifications/${id}/`)
  },

  // ============ PREFERENCIAS ============
  
  getPreferences() {
    return api.get('/notifications/preferences/')
  },

  updatePreferences(data) {
    return api.put('/notifications/preferences/', data)
  },

  // ============ DISPOSITIVOS ============
  
  getDevices() {
    return api.get('/notifications/devices/')
  },

  registerDevice(data) {
    return api.post('/notifications/devices/', data)
  },

  deleteDevice(id) {
    return api.delete(`/notifications/devices/${id}/`)
  },

  // ============ ADMIN ENDPOINTS ============
  
  // POST /api/v1/notifications/admin/create/ - Crear notificación individual
  createAdminNotification(data) {
    const payload = {
      user_id: data.user_id,
      title: data.title,
      message: data.message,
      type: data.type || 'system',
      data: data.data || {},
      priority: data.priority || 0
    }
    return api.post('/notifications/admin/create/', payload)
  },

  // POST /api/v1/notifications/admin/broadcast/ - Enviar notificación masiva con filtro
  broadcastNotification(data) {
    // Nuevo campo: user_filter para segmentar usuarios
    const payload = {
      title: data.title,
      message: data.message,
      type: data.type || 'system',
      user_filter: data.user_filter || 'all', // all, clients, deliveries, restaurants, admins
      data: data.data || {},
      priority: data.priority || 0
    }
    return api.post('/notifications/admin/broadcast/', payload)
  },

  // GET /api/v1/notifications/admin/stats/ - Estadísticas
  getAdminStats(params = {}) {
    return api.get('/notifications/admin/stats/', { params })
  },

  // GET /api/v1/notifications/admin/logs/ - Logs
  getNotificationLogs(params = {}) {
    return api.get('/notifications/admin/logs/', { params })
  },

  // POST /api/v1/notifications/admin/logs/{id}/retry/ - Reintentar
  retryNotification(id) {
    return api.post(`/notifications/admin/logs/${id}/retry/`)
  },
}