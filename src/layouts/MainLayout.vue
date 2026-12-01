<template>
  <v-app>
    <Sidebar :drawer="drawer" @toggle-drawer="toggleDrawer" />
    <Navbar @toggle-drawer="toggleDrawer" />
    
    <v-main class="admin-main">
      <v-container fluid class="pa-6">
        <Breadcrumb />
        <RouterView />
      </v-container>
    </v-main>
  </v-app>
</template>

<script setup>
import { ref, onMounted, onBeforeUnmount, watch, onActivated, onDeactivated } from 'vue'
import { RouterView, useRoute, useRouter } from 'vue-router'
import { useAuthStore } from '@/stores/auth'
import { useNotificationsStore } from '@/stores/notifications'
import { useToast } from 'vue-toastification'
import Sidebar from '@/components/common/Sidebar.vue'
import Navbar from '@/components/common/Navbar.vue'
import Breadcrumb from '@/components/common/Breadcrumb.vue'
import { getPollingInstance, stopPolling, pausePolling, resumePolling } from '@/services/polling.service'

const drawer = ref(true)
const authStore = useAuthStore()
const notificationsStore = useNotificationsStore()
const toast = useToast()
const router = useRouter()
const route = useRoute()
let pollingService = null
let isPollingActive = false

const toggleDrawer = () => {
  drawer.value = !drawer.value
}

// ============================================
// POLLING - SISTEMA DE NOTIFICACIONES
// ============================================

const setupPolling = () => {
  const user = authStore.user
  const token = localStorage.getItem('access_token')
  
  if (!user || !token) {
    console.warn('⚠️ No se pudo iniciar polling: usuario o token faltante')
    return
  }

  // Detener polling anterior si existe
  if (pollingService) {
    stopPolling()
    pollingService = null
  }

  console.log(`🔄 Iniciando polling para usuario ID: ${user.id}`)

  // Obtener instancia de polling
  pollingService = getPollingInstance()
  
  // Listener para notificaciones
  pollingService.addListener('notification', (notification) => {
    console.log('🔔 Nueva notificación (polling):', notification.id)
    
    // Mostrar toast
    toast.info(notification.title || 'Nueva notificación', {
      timeout: 5000,
      position: 'top-right',
      closeButton: true,
      onClick: () => {
        if (notification.id) {
          router.push(`/notifications/${notification.id}`)
        } else {
          router.push('/notifications')
        }
      }
    })
    
    // Actualizar contador
    notificationsStore.fetchUnreadCount()
    // Recargar lista si estamos en la página de notificaciones
    if (route.path === '/notifications') {
      notificationsStore.fetchNotifications()
    }
  })
  
  // Listener para actualización de contador
  pollingService.addListener('unread_count', (count) => {
    console.log('📊 Contador actualizado (polling):', count)
    notificationsStore.unreadCount = count
  })
  
  // Listener para lista de notificaciones
  pollingService.addListener('notifications_list', (notifications) => {
    console.log('📋 Lista de notificaciones actualizada:', notifications.length)
    // Actualizar la lista en el store si es necesario
    if (notifications.length > 0) {
      notificationsStore.notifications = notifications
    }
  })
  
  // Iniciar polling
  pollingService.start(user.id)
  isPollingActive = true
  console.log('✅ Polling iniciado correctamente')
}

// ============================================
// WATCHERS
// ============================================

// Reaccionar a cambios en autenticación
watch(() => authStore.isAuthenticated, (isAuthenticated) => {
  if (isAuthenticated && authStore.user) {
    setTimeout(() => setupPolling(), 500)
  } else {
    stopPolling()
    pollingService = null
    isPollingActive = false
  }
})

// Reaccionar a cambios en el token
watch(() => localStorage.getItem('access_token'), (newToken, oldToken) => {
  if (newToken && newToken !== oldToken && authStore.isAuthenticated) {
    console.log('🔄 Token actualizado, reiniciando polling...')
    setupPolling()
  }
})

// ============================================
// VISIBILITY API - Pausar cuando la pestaña no está visible
// ============================================

const handleVisibilityChange = () => {
  if (document.hidden) {
    // Pestaña oculta - pausar polling
    console.log('👁️ Pestaña oculta, pausando polling...')
    pausePolling()
  } else {
    // Pestaña visible - reanudar polling
    console.log('👁️ Pestaña visible, reanudando polling...')
    resumePolling()
    // También actualizar datos inmediatamente
    if (pollingService) {
      setTimeout(() => {
        pollingService.fetchUnreadCount()
        pollingService.fetchRecentNotifications()
      }, 500)
    }
  }
}

// ============================================
// DEBUGGING (solo en desarrollo)
// ============================================

if (import.meta.env.VITE_ENVIRONMENT === 'development') {
  window.__polling = {
    getStatus: () => ({
      isRunning: pollingService?.isActive(),
      isPaused: pollingService?.isPaused,
      lastCount: pollingService?.lastCount,
      intervalTime: pollingService?.intervalTime
    }),
    restart: () => {
      stopPolling()
      pollingService = null
      setTimeout(() => setupPolling(), 1000)
    },
    stop: () => {
      stopPolling()
      pollingService = null
      isPollingActive = false
    },
    forceFetch: () => {
      if (pollingService) {
        pollingService.fetchUnreadCount()
        pollingService.fetchRecentNotifications()
      }
    }
  }
  console.log('🔧 Polling debugging: window.__polling disponible')
}

// ============================================
// CICLO DE VIDA
// ============================================

onMounted(() => {
  // Escuchar cambios de visibilidad de la pestaña
  document.addEventListener('visibilitychange', handleVisibilityChange)
  
  if (authStore.isAuthenticated && authStore.user) {
    setTimeout(() => setupPolling(), 1000)
  } else {
    console.log('⏳ Esperando autenticación para iniciar polling...')
  }
})

onBeforeUnmount(() => {
  document.removeEventListener('visibilitychange', handleVisibilityChange)
  stopPolling()
  pollingService = null
  isPollingActive = false
})

// Cuando el componente se activa (keep-alive)
onActivated(() => {
  if (pollingService && isPollingActive) {
    resumePolling()
    // Actualizar datos inmediatamente
    setTimeout(() => {
      pollingService.fetchUnreadCount()
      pollingService.fetchRecentNotifications()
    }, 500)
  }
})

// Cuando el componente se desactiva (keep-alive)
onDeactivated(() => {
  if (pollingService) {
    pausePolling()
  }
})
</script>

<style scoped>
.v-main {
  padding: 64px 0 0 !important;
}

.v-container {
  min-height: calc(100vh - 64px);
}
</style>