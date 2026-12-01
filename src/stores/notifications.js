import { defineStore } from 'pinia'
import { notificationsService } from '@/services/notifications.service'
import { fcmService } from '@/services/fcm.service'
import { handleApiError } from '@/services/api'
import { useToast } from 'vue-toastification'

const toast = useToast()

export const useNotificationsStore = defineStore('notifications', {
  state: () => ({
    // ============ NOTIFICACIONES DEL USUARIO ============
    notifications: [],
    currentNotification: null,
    unreadCount: 0,
    loading: false,
    error: null,
    pagination: {
      currentPage: 1,
      totalPages: 1,
      totalItems: 0,
      itemsPerPage: 10,
    },
    filters: {
      type: '',
      is_read: null,
      search: '',
    },
    
    // ============ PREFERENCIAS ============
    preferences: {
      push_enabled: true,
      email_enabled: false,
      sms_enabled: false,
      in_app_enabled: true,
      order_notifications: true,
      promotion_notifications: false,
      system_notifications: true,
      quiet_hours_start: '22:00',
      quiet_hours_end: '08:00',
    },
    
    // ============ DISPOSITIVOS FCM ============
    fcmDevices: [],
    fcmLoading: false,
    
    // ============ ESTADÍSTICAS ============
    stats: {
      summary: {
        total_notifications: 0,
        total_read: 0,
        total_unread: 0,
        read_rate: '0%',
        total_push_sent: 0,
        push_success_rate: '0%',
      },
      by_type: [],
      by_day: [],
      broadcast_stats: [],
      performance: {},
    },
    
    // ============ ESTADÍSTICAS PUSH ============
    pushStats: {
      summary: {
        total_push_sent: 0,
        total_delivered: 0,
        delivery_rate: '0%',
        total_failed: 0,
        total_read: 0,
        read_rate: '0%'
      },
      by_user_type: [],
      by_day: [],
      tokens_status: {
        active_tokens: 0,
        inactive_tokens: 0,
        total_tokens: 0
      },
      devices: {
        android: 0,
        ios: 0,
        web: 0
      },
      top_notifications: []
    },
    
    // ============ HISTORIAL DE BROADCAST (ELIMINADO - ENDPOINT NO EXISTE) ============
    // broadcastHistory: [],
    pushLoading: false,
    
    // ============ LOGS ============
    logs: {
      failed_count: 0,
      results: [],
    },
  }),

  getters: {
    // ============ GETTERS DE NOTIFICACIONES ============
    unreadList: (state) => state.notifications.filter(n => !n.is_read),
    readList: (state) => state.notifications.filter(n => n.is_read),
    hasUnread: (state) => state.unreadCount > 0,
    
    // ============ GETTERS DE FCM ============
    hasActiveDevices: (state) => state.fcmDevices.some(d => d.is_active),
    activeDeviceCount: (state) => state.fcmDevices.filter(d => d.is_active).length,
    pushDeliveryRate: (state) => state.pushStats.summary?.delivery_rate || '0%',
  },

  actions: {
    // ============================================================
    // 1. NOTIFICACIONES DEL USUARIO
    // ============================================================
    
    async fetchNotifications(page = 1) {
      this.loading = true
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

        const response = await notificationsService.getNotifications(params)
        this.notifications = response.data.results || response.data
        this.pagination = {
          currentPage: page,
          totalPages: Math.ceil(response.data.count / this.pagination.itemsPerPage) || 1,
          totalItems: response.data.count || response.data.length,
          itemsPerPage: this.pagination.itemsPerPage,
        }
        return { success: true, data: response.data }
      } catch (error) {
        this.error = handleApiError(error)
        toast.error(this.error.message || 'Error al cargar notificaciones')
        return { success: false, error: this.error }
      } finally {
        this.loading = false
      }
    },

    async fetchUnreadCount() {
      try {
        const response = await notificationsService.getUnreadCount()
        this.unreadCount = response.data.count || 0
        return { success: true, count: this.unreadCount }
      } catch (error) {
        this.error = handleApiError(error)
        console.error('Error al cargar contador:', this.error)
        return { success: false, error: this.error }
      }
    },

    async fetchNotification(id) {
      this.loading = true
      this.error = null
      try {
        const response = await notificationsService.getNotification(id)
        this.currentNotification = response.data
        return { success: true, notification: response.data }
      } catch (error) {
        this.error = handleApiError(error)
        toast.error(this.error.message || 'Error al cargar notificación')
        return { success: false, error: this.error }
      } finally {
        this.loading = false
      }
    },

    async markAsRead(id) {
      try {
        const response = await notificationsService.markAsRead(id)
        const index = this.notifications.findIndex(n => n.id === id)
        if (index !== -1) {
          this.notifications[index] = response.data.notification
        }
        if (this.currentNotification?.id === id) {
          this.currentNotification = response.data.notification
        }
        this.unreadCount = response.data.unread_count || 0
        toast.success('Notificación marcada como leída')
        return { success: true, notification: response.data }
      } catch (error) {
        this.error = handleApiError(error)
        toast.error(this.error.message || 'Error al marcar como leída')
        return { success: false, error: this.error }
      }
    },

    async markAllAsRead() {
      try {
        const response = await notificationsService.markAllAsRead()
        this.notifications = this.notifications.map(n => ({ ...n, is_read: true }))
        this.unreadCount = 0
        toast.success('Todas las notificaciones marcadas como leídas')
        return { success: true, count: response.data.count }
      } catch (error) {
        this.error = handleApiError(error)
        toast.error(this.error.message || 'Error al marcar todas como leídas')
        return { success: false, error: this.error }
      }
    },

    async deleteNotification(id) {
      try {
        await notificationsService.deleteNotification(id)
        this.notifications = this.notifications.filter(n => n.id !== id)
        if (this.currentNotification?.id === id) {
          this.currentNotification = null
        }
        toast.success('Notificación eliminada')
        return { success: true }
      } catch (error) {
        this.error = handleApiError(error)
        toast.error(this.error.message || 'Error al eliminar notificación')
        return { success: false, error: this.error }
      }
    },

    // ============================================================
    // 2. PREFERENCIAS
    // ============================================================
    
    async fetchPreferences() {
      try {
        const response = await notificationsService.getPreferences()
        this.preferences = { ...this.preferences, ...response.data }
        return { success: true, preferences: response.data }
      } catch (error) {
        this.error = handleApiError(error)
        console.error('Error al cargar preferencias:', this.error)
        return { success: false, error: this.error }
      }
    },

    async updatePreferences(data) {
      try {
        const response = await notificationsService.updatePreferences(data)
        this.preferences = { ...this.preferences, ...response.data.preferences }
        toast.success('Preferencias actualizadas')
        return { success: true, preferences: response.data }
      } catch (error) {
        this.error = handleApiError(error)
        toast.error(this.error.message || 'Error al actualizar preferencias')
        return { success: false, error: this.error }
      }
    },

    // ============================================================
    // 3. DISPOSITIVOS FCM
    // ============================================================
    
    async registerFCMDevice(data) {
      this.fcmLoading = true
      this.error = null
      try {
        if (!('Notification' in window)) {
          toast.warning('Este navegador no soporta notificaciones push')
          return { success: false, error: 'Notifications not supported' }
        }

        if (Notification.permission === 'default') {
          const permission = await Notification.requestPermission()
          if (permission !== 'granted') {
            toast.warning('Permiso de notificaciones denegado')
            return { success: false, error: 'Permission denied' }
          }
        }

        const response = await fcmService.registerDevice(data)
        await this.fetchFCMDevices()
        toast.success('Dispositivo registrado para notificaciones push')
        return { success: true, data: response.data }
      } catch (error) {
        this.error = handleApiError(error)
        console.error('Error al registrar dispositivo:', error.response?.status || error.message)
        toast.error(this.error.message || 'Error al registrar dispositivo')
        return { success: false, error: this.error }
      } finally {
        this.fcmLoading = false
      }
    },

    async unregisterFCMDevice(token) {
      this.fcmLoading = true
      this.error = null
      try {
        const response = await fcmService.unregisterDevice({ token })
        await this.fetchFCMDevices()
        toast.success('Dispositivo desregistrado')
        return { success: true, data: response.data }
      } catch (error) {
        this.error = handleApiError(error)
        console.error('Error al desregistrar dispositivo:', error.response?.status || error.message)
        toast.error(this.error.message || 'Error al desregistrar dispositivo')
        return { success: false, error: this.error }
      } finally {
        this.fcmLoading = false
      }
    },

    async fetchFCMDevices() {
      this.fcmLoading = true
      this.error = null
      try {
        const response = await fcmService.getDevices()
        this.fcmDevices = response.data.results || response.data
        return { success: true, devices: this.fcmDevices }
      } catch (error) {
        this.error = handleApiError(error)
        console.error('Error al cargar dispositivos:', error.response?.status || error.message)
        return { success: false, error: this.error }
      } finally {
        this.fcmLoading = false
      }
    },

    async deleteFCMDevice(id) {
      this.fcmLoading = true
      this.error = null
      try {
        const response = await fcmService.deleteDevice(id)
        this.fcmDevices = this.fcmDevices.filter(d => d.id !== id)
        toast.success('Dispositivo eliminado')
        return { success: true, data: response.data }
      } catch (error) {
        this.error = handleApiError(error)
        console.error('Error al eliminar dispositivo:', error.response?.status || error.message)
        toast.error(this.error.message || 'Error al eliminar dispositivo')
        return { success: false, error: this.error }
      } finally {
        this.fcmLoading = false
      }
    },

    async requestNotificationPermission() {
      try {
        if (!('Notification' in window)) {
          toast.warning('Este navegador no soporta notificaciones')
          return { success: false, error: 'Not supported' }
        }

        const permission = await Notification.requestPermission()
        if (permission === 'granted') {
          toast.success('Permiso de notificaciones concedido')
          return { success: true, permission: 'granted' }
        } else if (permission === 'denied') {
          toast.warning('Permiso de notificaciones denegado')
          return { success: false, permission: 'denied' }
        } else {
          toast.info('Permiso de notificaciones pendiente')
          return { success: false, permission: 'default' }
        }
      } catch (error) {
        console.error('Error al solicitar permiso:', error.message)
        return { success: false, error: error.message }
      }
    },

    // ============================================================
    // 4. ADMIN - ESTADÍSTICAS
    // ============================================================
    
    async fetchAdminStats(params = {}) {
      this.loading = true
      this.error = null
      try {
        const response = await notificationsService.getAdminStats(params)
        this.stats = { ...this.stats, ...response.data }
        return { success: true, stats: response.data }
      } catch (error) {
        this.error = handleApiError(error)
        console.error('Error al cargar estadísticas:', this.error)
        if (import.meta.env.VITE_ENVIRONMENT === 'development') {
          this.stats = {
            summary: {
              total_notifications: 250,
              total_read: 180,
              total_unread: 70,
              read_rate: '72%',
              total_push_sent: 200,
              push_success_rate: '95%',
            },
            by_type: [
              { type: 'order_new', count: 80, read_rate: '85%' },
              { type: 'order_confirmed', count: 70, read_rate: '90%' },
              { type: 'order_in_delivery', count: 60, read_rate: '95%' },
              { type: 'promotion', count: 30, read_rate: '45%' },
              { type: 'system', count: 10, read_rate: '30%' },
            ],
            by_day: [
              { day: '2026-07-10', sent: 30, read: 25 },
              { day: '2026-07-11', sent: 35, read: 30 },
              { day: '2026-07-12', sent: 40, read: 35 },
            ],
            broadcast_stats: [
              { id: 100, title: '¡Oferta especial! 🎉', sent_to: 25, read_count: 15, read_rate: '60%', sent_at: '2026-07-16T10:00:00Z' },
            ],
            performance: {
              avg_delivery_time: 2.5,
              avg_read_time: 180,
              peak_hours: ['12:00', '13:00', '19:00'],
              best_performing_types: ['order_in_delivery', 'order_confirmed'],
            },
          }
          return { success: true, stats: this.stats }
        }
        return { success: false, error: this.error }
      } finally {
        this.loading = false
      }
    },

    // ============================================================
    // 5. ADMIN - NOTIFICACIONES
    // ============================================================
    
    async sendNotification(data) {
      this.loading = true
      this.error = null
      try {
        if (!data.user_id) {
          toast.error('El ID del usuario es requerido')
          return { success: false, error: { message: 'Usuario requerido' } }
        }
        if (!data.title || data.title.trim() === '') {
          toast.error('El título es requerido')
          return { success: false, error: { message: 'Título requerido' } }
        }
        if (!data.message || data.message.trim() === '') {
          toast.error('El mensaje es requerido')
          return { success: false, error: { message: 'Mensaje requerido' } }
        }

        const payload = {
          user_id: parseInt(data.user_id),
          title: data.title.trim(),
          message: data.message.trim(),
          type: data.type || 'system',
          data: data.data || {},
          priority: data.priority || 0,
        }

        const response = await notificationsService.createAdminNotification(payload)
        toast.success('Notificación enviada correctamente')
        return { success: true, notification: response.data }
      } catch (error) {
        this.error = handleApiError(error)
        console.error('Error al enviar notificación:', this.error.status || this.error.message)
        toast.error(this.error.message || 'Error al enviar notificación')
        return { success: false, error: this.error }
      } finally {
        this.loading = false
      }
    },

    async broadcastNotification(data) {
      this.loading = true
      this.error = null
      try {
        if (!data.title || data.title.trim() === '') {
          toast.error('El título es requerido')
          return { success: false, error: { message: 'Título requerido' } }
        }
        if (!data.message || data.message.trim() === '') {
          toast.error('El mensaje es requerido')
          return { success: false, error: { message: 'Mensaje requerido' } }
        }

        const userFilterMap = {
          'all': 'all',
          'clients': 'clients',
          'restaurants': 'restaurants',
          'deliveries': 'deliveries',
          'admins': 'admins'
        }

        const payload = {
          title: data.title.trim(),
          message: data.message.trim(),
          type: data.type || 'system',
          user_filter: userFilterMap[data.user_filter] || 'all',
          data: data.data || {},
          priority: data.priority || 0,
        }

        const response = await notificationsService.broadcastNotification(payload)
        toast.success(`Notificación enviada a ${response.data.sent_to || 0} usuarios`)
        return { success: true, data: response.data }
      } catch (error) {
        this.error = handleApiError(error)
        console.error('Error al enviar broadcast:', this.error.status || this.error.message)
        toast.error(this.error.message || 'Error al enviar notificación masiva')
        return { success: false, error: this.error }
      } finally {
        this.loading = false
      }
    },

    // ============================================================
    // 6. ADMIN - BROADCAST PUSH (HU-PUSH-010)
    // ============================================================
    
    async broadcastPushNotification(data) {
      this.pushLoading = true
      this.error = null
      try {
        if (!data.title || data.title.trim() === '') {
          toast.error('El título es requerido')
          return { success: false, error: 'Título requerido' }
        }
        if (!data.message || data.message.trim() === '') {
          toast.error('El mensaje es requerido')
          return { success: false, error: 'Mensaje requerido' }
        }

        const payload = {
          title: data.title.trim(),
          message: data.message.trim(),
          type: data.type || 'system',
          user_filter: data.user_filter || 'all',
          user_ids: data.user_ids || [],
          data: data.data || {},
          priority: data.priority || 'normal',
          schedule_at: data.schedule_at || null
        }

        const response = await fcmService.broadcastPushNotification(payload)
        toast.success(`Notificación enviada a ${response.data.count || 0} usuarios`)
        
        // ✅ Solo actualizar estadísticas (broadcastHistory eliminado)
        await this.fetchPushStats()
        
        return { success: true, data: response.data }
      } catch (error) {
        this.error = handleApiError(error)
        console.error('Error al enviar notificación masiva:', this.error.status || this.error.message)
        toast.error(this.error.message || 'Error al enviar notificación masiva')
        return { success: false, error: this.error }
      } finally {
        this.pushLoading = false
      }
    },

    // ============================================================
    // 7. ADMIN - ESTADÍSTICAS PUSH (HU-PUSH-011)
    // ============================================================
    
    async fetchPushStats(params = {}) {
      this.pushLoading = true
      this.error = null
      try {
        const response = await fcmService.getPushStats(params)
        this.pushStats = { ...this.pushStats, ...response.data }
        return { success: true, stats: response.data }
      } catch (error) {
        this.error = handleApiError(error)
        console.error('Error al cargar estadísticas push:', error.response?.status || error.message)
        if (import.meta.env.VITE_ENVIRONMENT === 'development') {
          this.pushStats = {
            summary: {
              total_push_sent: 150,
              total_delivered: 135,
              delivery_rate: '90%',
              total_failed: 15,
              total_read: 95,
              read_rate: '70.37%'
            },
            by_user_type: [
              { user_type: 'clients', sent: 80, delivered: 75, read: 55 },
              { user_type: 'restaurants', sent: 40, delivered: 35, read: 25 },
              { user_type: 'delivery', sent: 30, delivered: 25, read: 15 }
            ],
            by_day: [
              { day: '2026-08-01', sent: 30, delivered: 28 },
              { day: '2026-08-02', sent: 35, delivered: 32 },
              { day: '2026-08-03', sent: 40, delivered: 37 },
              { day: '2026-08-04', sent: 45, delivered: 38 }
            ],
            tokens_status: {
              active_tokens: 45,
              inactive_tokens: 12,
              total_tokens: 57
            },
            devices: {
              android: 30,
              ios: 15,
              web: 0
            },
            top_notifications: [
              { type: 'order_confirmed', count: 50, read_rate: '85%' },
              { type: 'order_in_delivery', count: 40, read_rate: '90%' },
              { type: 'promotion', count: 30, read_rate: '45%' }
            ]
          }
          return { success: true, stats: this.pushStats }
        }
        return { success: false, error: this.error }
      } finally {
        this.pushLoading = false
      }
    },

    // ============================================================
    // 8. ADMIN - LOGS
    // ============================================================
    
    async fetchNotificationLogs(params = {}) {
      this.loading = true
      this.error = null
      try {
        const response = await notificationsService.getNotificationLogs(params)
        this.logs = response.data
        return { success: true, logs: response.data }
      } catch (error) {
        this.error = handleApiError(error)
        console.error('Error al cargar logs:', this.error)
        if (import.meta.env.VITE_ENVIRONMENT === 'development') {
          this.logs = {
            failed_count: 3,
            results: [
              { id: 102, user: 15, type: 'push', status: 'failed', error: 'Invalid FCM token', created_at: '2026-07-16T10:00:00Z', retry_count: 2, can_retry: true },
              { id: 103, user: 22, type: 'push', status: 'failed', error: 'Device token expired', created_at: '2026-07-16T09:00:00Z', retry_count: 1, can_retry: false },
            ],
          }
          return { success: true, logs: this.logs }
        }
        return { success: false, error: this.error }
      } finally {
        this.loading = false
      }
    },

    async retryNotification(id) {
      this.loading = true
      this.error = null
      try {
        const response = await notificationsService.retryNotification(id)
        toast.success('Notificación reenviada correctamente')
        return { success: true, data: response.data }
      } catch (error) {
        this.error = handleApiError(error)
        toast.error(this.error.message || 'Error al reintentar notificación')
        return { success: false, error: this.error }
      } finally {
        this.loading = false
      }
    },

    // ============================================================
    // 9. FILTROS
    // ============================================================
    
    setFilters(filters) {
      this.filters = { ...this.filters, ...filters }
    },

    clearFilters() {
      this.filters = {
        type: '',
        is_read: null,
        search: '',
      }
    },

    // ============================================================
    // 10. RESET
    // ============================================================
    
    resetState() {
      this.notifications = []
      this.currentNotification = null
      this.unreadCount = 0
      this.loading = false
      this.error = null
      this.pagination = {
        currentPage: 1,
        totalPages: 1,
        totalItems: 0,
        itemsPerPage: 10,
      }
      this.filters = {
        type: '',
        is_read: null,
        search: '',
      }
      this.preferences = {
        push_enabled: true,
        email_enabled: false,
        sms_enabled: false,
        in_app_enabled: true,
        order_notifications: true,
        promotion_notifications: false,
        system_notifications: true,
        quiet_hours_start: '22:00',
        quiet_hours_end: '08:00',
      }
      this.fcmDevices = []
      this.fcmLoading = false
      this.stats = {
        summary: {
          total_notifications: 0,
          total_read: 0,
          total_unread: 0,
          read_rate: '0%',
          total_push_sent: 0,
          push_success_rate: '0%',
        },
        by_type: [],
        by_day: [],
        broadcast_stats: [],
        performance: {},
      }
      this.pushStats = {
        summary: {
          total_push_sent: 0,
          total_delivered: 0,
          delivery_rate: '0%',
          total_failed: 0,
          total_read: 0,
          read_rate: '0%'
        },
        by_user_type: [],
        by_day: [],
        tokens_status: {
          active_tokens: 0,
          inactive_tokens: 0,
          total_tokens: 0
        },
        devices: {
          android: 0,
          ios: 0,
          web: 0
        },
        top_notifications: []
      }
      this.pushLoading = false
      this.logs = {
        failed_count: 0,
        results: [],
      }
    },
  },
})