// 📁 src/services/polling.service.js
import api from './api'

export class PollingService {
  constructor() {
    this.intervalId = null
    this.listeners = []
    this.lastCount = 0
    this.lastNotificationId = null
    this.intervalTime = 15000 // 15 segundos
    this.isRunning = false
    this.userId = null
    this.isPaused = false
  }

  /**
   * Inicia el polling
   */
  start(userId) {
    if (this.isRunning) {
      console.log('⏳ Polling ya está en ejecución')
      return
    }
    
    this.userId = userId
    this.isRunning = true
    this.isPaused = false
    console.log('🔄 Iniciando polling de notificaciones (cada 15 segundos)...')
    
    // Obtener datos iniciales
    this.fetchUnreadCount()
    this.fetchRecentNotifications()
    
    // Programar polling
    this.intervalId = setInterval(() => {
      if (!this.isPaused) {
        this.fetchUnreadCount()
        this.fetchRecentNotifications()
      }
    }, this.intervalTime)
  }

  /**
   * Pausa el polling (útil cuando la pestaña está inactiva)
   */
  pause() {
    this.isPaused = true
    console.log('⏸️ Polling pausado')
  }

  /**
   * Reanuda el polling
   */
  resume() {
    this.isPaused = false
    console.log('▶️ Polling reanudado')
    // Obtener datos inmediatamente al reanudar
    this.fetchUnreadCount()
    this.fetchRecentNotifications()
  }

  /**
   * Obtiene el contador de notificaciones no leídas
   */
  async fetchUnreadCount() {
    try {
      const token = localStorage.getItem('access_token')
      if (!token) {
        console.warn('⚠️ No hay token para polling')
        return
      }

      const response = await api.get('/notifications/unread/count/')
      const count = response.data.count || 0

      if (count !== this.lastCount) {
        this.lastCount = count
        console.log('📊 Contador actualizado (polling):', count)
        this.emit('unread_count', count)
      }
    } catch (error) {
      console.error('Error en polling (unread count):', error.message)
    }
  }

  /**
   * Obtiene las notificaciones recientes
   */
  async fetchRecentNotifications() {
    try {
      const token = localStorage.getItem('access_token')
      if (!token) return

      const response = await api.get('/notifications/', {
        params: { page: 1, page_size: 5 }
      })
      const data = response.data
      if (data.results && data.results.length > 0) {
        const latest = data.results[0]

        // Verificar si hay una notificación nueva
        if (latest.id !== this.lastNotificationId) {
          this.lastNotificationId = latest.id
          console.log('🔔 Nueva notificación detectada (polling):', latest.id)

          // Emitir la notificación
          this.emit('notification', latest)

          // También emitir la lista completa
          this.emit('notifications_list', data.results)
        }
      }
    } catch (error) {
      console.error('Error en polling (notifications):', error.message)
    }
  }

  /**
   * Registra un listener para eventos
   */
  addListener(type, callback) {
    const exists = this.listeners.some(l => l.type === type && l.callback === callback)
    if (!exists) {
      this.listeners.push({ type, callback })
    }
    return this
  }

  /**
   * Elimina un listener
   */
  removeListener(type, callback) {
    this.listeners = this.listeners.filter(l => l.type !== type || l.callback !== callback)
    return this
  }

  /**
   * Emite un evento a todos los listeners
   */
  emit(type, data) {
    this.listeners.forEach(listener => {
      if (listener.type === type) {
        try {
          listener.callback(data)
        } catch (error) {
          console.error(`Error en listener ${type}:`, error)
        }
      }
    })
  }

  /**
   * Detiene el polling
   */
  stop() {
    if (this.intervalId) {
      clearInterval(this.intervalId)
      this.intervalId = null
    }
    this.isRunning = false
    this.isPaused = false
    this.listeners = []
    console.log('🛑 Polling detenido')
  }

  /**
   * Verifica si está activo
   */
  isActive() {
    return this.isRunning
  }
}

// ============================================
// SINGLETON
// ============================================

let pollingInstance = null

export function getPollingInstance() {
  if (!pollingInstance) {
    pollingInstance = new PollingService()
  }
  return pollingInstance
}

export function stopPolling() {
  if (pollingInstance) {
    pollingInstance.stop()
    pollingInstance = null
  }
}

export function pausePolling() {
  if (pollingInstance) {
    pollingInstance.pause()
  }
}

export function resumePolling() {
  if (pollingInstance) {
    pollingInstance.resume()
  }
}