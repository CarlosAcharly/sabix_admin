// 📁 src/services/websocket.js

export class WebSocketService {
  constructor(userId, userType = 'notifications') {
    this.userId = userId
    this.userType = userType
    this.ws = null
    this.listeners = []
    this.reconnectAttempts = 0
    this.maxReconnectAttempts = 5
    this.reconnectDelay = 3000
    this.isConnecting = false
    this.shouldReconnect = true
    this.heartbeatInterval = null
    this.lastPong = Date.now()
    this.isHeartbeatRunning = false
  }

  connect() {
    if (this.isConnecting) {
      console.log('⏳ Ya hay una conexión en proceso...')
      return
    }

    const token = localStorage.getItem('access_token')
    if (!token) {
      console.error('❌ No hay token para WebSocket')
      this.emit('connection_status', 'error_no_token')
      return
    }

    this.isConnecting = true

    const channelMap = {
      'restaurant': 'restaurant',
      'delivery': 'delivery', 
      'admin': 'notifications',
      'client': 'client',
      'notifications': 'notifications'
    }
    
    const finalChannel = channelMap[this.userType] || 'notifications'
    const wsUrl = import.meta.env.VITE_WS_URL || 'wss://sabi-x-delivery.duckdns.org'
    const url = `${wsUrl}/ws/${finalChannel}/${this.userId}/?token=${token}`
    
    console.log(`🔗 Conectando WebSocket - Canal: ${finalChannel}`)

    try {
      this.ws = new WebSocket(url)
      
      const connectionTimeout = setTimeout(() => {
        if (this.ws && this.ws.readyState !== WebSocket.OPEN) {
          console.warn('⏰ Timeout de conexión WebSocket')
          this.ws.close()
          this.isConnecting = false
          this.emit('connection_status', 'timeout')
        }
      }, 10000)

      this.ws.onopen = () => {
        clearTimeout(connectionTimeout)
        console.log(`✅ WebSocket conectado - Canal: ${finalChannel}`)
        this.reconnectAttempts = 0
        this.isConnecting = false
        this.shouldReconnect = true
        this.emit('connection_status', 'connected')
        
        // ✅ INICIAR HEARTBEAT (SOLO UNA VEZ)
        if (!this.isHeartbeatRunning) {
          this.startHeartbeat()
        }
      }

      this.ws.onmessage = (event) => {
        try {
          const data = JSON.parse(event.data)
          
          console.log('📩 Mensaje WS recibido:', data.type || 'message')
          
          // ✅ RESPONDER A PING DEL SERVIDOR
          if (data.type === 'ping') {
            console.log('🏓 Ping recibido del servidor, enviando pong...')
            this.send({ type: 'pong' })
            this.lastPong = Date.now()
            return
          }
          
          // ✅ RECIBIR PONG DEL SERVIDOR
          if (data.type === 'pong') {
            console.log('🏓 Pong recibido del servidor')
            this.lastPong = Date.now()
            return
          }
          
          // ✅ AUTENTICACIÓN EXITOSA
          if (data.type === 'auth_success') {
            console.log('🔐 Autenticación WebSocket exitosa')
            return
          }
          
          // ✅ ERROR DE AUTENTICACIÓN
          if (data.type === 'auth_error' || data.error === 'authentication_failed') {
            console.error('❌ Error de autenticación WebSocket:', data.message)
            this.shouldReconnect = false
            this.emit('connection_status', 'auth_error')
            this.disconnect()
            return
          }
          
          // ✅ CONTADOR - NO DETENER HEARTBEAT
          if (data.type === 'unread_count') {
            console.log('📊 Contador actualizado:', data.count)
            this.emit('unread_count', data.count)
            return
          }
          
          // ✅ OTROS MENSAJES
          this.handleMessage(data)
          
        } catch (error) {
          console.error('Error al parsear mensaje WebSocket:', error)
        }
      }

      this.ws.onerror = () => {
        console.error('❌ WebSocket error')
        this.isConnecting = false
        this.emit('connection_status', 'error')
      }

      this.ws.onclose = (event) => {
        clearTimeout(connectionTimeout)
        // ✅ DETENER HEARTBEAT SOLO EN CIERRE REAL
        this.stopHeartbeat()
        console.log(`🔌 WebSocket desconectado (código: ${event.code}, razón: ${event.reason})`)
        this.isConnecting = false
        this.emit('connection_status', 'disconnected')
        
        if (event.code === 1000 || event.code === 1001) {
          console.log('✅ Cierre normal, no se reconectará')
          this.shouldReconnect = false
        } else if (this.shouldReconnect && this.reconnectAttempts < this.maxReconnectAttempts) {
          this.reconnect()
        }
      }
      
    } catch {
      console.error('❌ Error al crear WebSocket')
      this.isConnecting = false
      this.emit('connection_status', 'error')
      if (this.shouldReconnect) {
        this.reconnect()
      }
    }
  }

  handleMessage(data) {
    if (data.type === 'notification') {
      this.emit('notification', data.data || data)
      return
    }
    
    if (data.type === 'unread_count') {
      this.emit('unread_count', data.count)
      return
    }
    
    if (data.event === 'order_new') {
      this.emit('new_order', data.data)
      return
    }
    
    if (data.event === 'delivery:new_assignment') {
      this.emit('new_assignment', data.data)
      return
    }
    
    if (data.event === 'delivery:assignment_accepted') {
      this.emit('order_accepted', data.data)
      return
    }
    
    if (data.event === 'delivery:assignment_delivered') {
      this.emit('order_delivered', data.data)
      return
    }
    
    if (data.type === 'location_update') {
      this.emit('location_update', data.data)
      return
    }
    
    if (data.event) {
      this.emit(data.event, data.data)
    }
  }

  send(data) {
    if (this.ws && this.ws.readyState === WebSocket.OPEN) {
      try {
        this.ws.send(JSON.stringify(data))
        return true
      } catch (error) {
        console.error('Error al enviar mensaje:', error)
        return false
      }
    } else {
      console.warn('⚠️ WebSocket no está abierto, no se puede enviar mensaje')
      return false
    }
  }

  // ✅ HEARTBEAT - NO DETENER NUNCA MIENTRAS ESTÉ CONECTADO
  startHeartbeat() {
    if (this.isHeartbeatRunning) {
      console.log('⏳ Heartbeat ya está corriendo')
      return
    }
    
    this.stopHeartbeat()
    this.lastPong = Date.now()
    this.isHeartbeatRunning = true
    console.log('💓 Iniciando heartbeat (ping cada 15 segundos)')
    
    this.heartbeatInterval = setInterval(() => {
      if (this.ws && this.ws.readyState === WebSocket.OPEN) {
        if (Date.now() - this.lastPong > 30000) {
          console.warn('⚠️ No se recibe pong del servidor, reconectando...')
          this.reconnect()
          return
        }
        console.log('🏓 Enviando ping al servidor...')
        this.send({ type: 'ping' })
      } else if (this.ws && this.ws.readyState === WebSocket.CLOSED) {
        console.warn('⚠️ WebSocket cerrado, deteniendo heartbeat')
        this.stopHeartbeat()
      }
    }, 15000)
  }

  stopHeartbeat() {
    if (this.heartbeatInterval) {
      clearInterval(this.heartbeatInterval)
      this.heartbeatInterval = null
    }
    this.isHeartbeatRunning = false
    console.log('💓 Heartbeat detenido')
  }

  reconnect() {
    if (!this.shouldReconnect) return
    
    if (this.reconnectAttempts >= this.maxReconnectAttempts) {
      console.log('🔴 Máximo de intentos de reconexión alcanzado')
      this.emit('connection_status', 'max_retries')
      return
    }

    this.reconnectAttempts++
    const delay = Math.min(this.reconnectDelay * Math.pow(1.5, this.reconnectAttempts - 1), 30000)
    
    console.log(`🔄 Reintentando conexión en ${delay}ms (intento ${this.reconnectAttempts}/${this.maxReconnectAttempts})...`)
    this.emit('connection_status', 'reconnecting', { attempt: this.reconnectAttempts, max: this.maxReconnectAttempts })
    
    setTimeout(() => {
      if (this.shouldReconnect) {
        this.isConnecting = false
        this.connect()
      }
    }, delay)
  }

  addListener(type, callback) {
    const exists = this.listeners.some(l => l.type === type && l.callback === callback)
    if (!exists) {
      this.listeners.push({ type, callback })
    }
    return this
  }

  removeListener(type, callback) {
    this.listeners = this.listeners.filter(l => l.type !== type || l.callback !== callback)
    return this
  }

  emit(type, data, meta) {
    this.listeners.forEach(listener => {
      if (listener.type === type) {
        try {
          listener.callback(data, meta)
        } catch (error) {
          console.error(`Error en listener ${type}:`, error)
        }
      }
    })
  }

  disconnect() {
    this.shouldReconnect = false
    this.stopHeartbeat()
    this.isConnecting = false
    
    if (this.ws) {
      try {
        this.ws.close(1000, 'Desconexión manual')
      } catch (error) {}
      this.ws = null
    }
    
    this.listeners = []
    this.emit('connection_status', 'disconnected_manual')
    console.log('🔌 WebSocket desconectado manualmente')
  }

  isConnected() {
    return this.ws && this.ws.readyState === WebSocket.OPEN
  }

  getStatus() {
    if (!this.ws) return 'disconnected'
    const states = ['connecting', 'open', 'closing', 'closed']
    return states[this.ws.readyState] || 'unknown'
  }
}

// ============================================
// SINGLETON
// ============================================

let wsInstance = null
let wsInstanceUserId = null
let wsInstanceUserType = null

export function getWebSocketInstance(userId, userType = 'notifications') {
  const effectiveType = userType === 'admin' ? 'notifications' : userType
  
  if (!wsInstance || wsInstanceUserId !== userId || wsInstanceUserType !== effectiveType) {
    if (wsInstance) {
      wsInstance.disconnect()
    }
    wsInstance = new WebSocketService(userId, effectiveType)
    wsInstanceUserId = userId
    wsInstanceUserType = effectiveType
  }
  return wsInstance
}

export function disconnectWebSocket() {
  if (wsInstance) {
    wsInstance.disconnect()
    wsInstance = null
    wsInstanceUserId = null
    wsInstanceUserType = null
  }
}

export function hasActiveWebSocket() {
  return wsInstance && wsInstance.isConnected()
}