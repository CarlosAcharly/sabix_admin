import api from './api'

export const fcmService = {
  // ============ REGISTRO DE DISPOSITIVOS ============
  
  registerDevice(data) {
    const payload = {
      token: data.token,
      device_type: data.device_type || 'web',
      device_name: data.device_name || 'Web Browser',
      device_model: data.device_model || navigator.userAgent,
      os_version: data.os_version || navigator.platform,
      app_version: data.app_version || '1.0.0'
    }
    return api.post('/notifications/fcm/device/', payload)
  },

  unregisterDevice(data) {
    return api.delete('/notifications/fcm/device/', { data: { token: data.token } })
  },

  getDevices(params = {}) {
    return api.get('/notifications/fcm/devices/', { params })
  },

  deleteDevice(id) {
    return api.delete(`/notifications/fcm/devices/${id}/`)
  },

  // ============ NOTIFICACIONES PUSH (Admin) ============
  
  // POST /api/v1/notifications/admin/broadcast/ - Enviar notificación masiva
  broadcastPushNotification(data) {
    const payload = {
      title: data.title,
      message: data.message,
      type: data.type || 'system',
      user_filter: data.user_filter || 'all',
      user_ids: data.user_ids || [],
      data: data.data || {},
      priority: data.priority || 'normal',
      schedule_at: data.schedule_at || null
    }
    return api.post('/notifications/admin/broadcast/', payload)
  },

  // ⚠️ ENDPOINT NO EXISTE - COMENTADO
  // getBroadcastHistory(params = {}) {
  //   return api.get('/notifications/admin/broadcast/history/', { params })
  // },

  // GET /api/v1/notifications/admin/stats/ - Estadísticas
  getPushStats(params = {}) {
    return api.get('/notifications/admin/stats/', { params })
  },
}