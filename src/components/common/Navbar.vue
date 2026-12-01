<template>
  <v-app-bar
    app
    color="white"
    elevation="0"
    border="b"
    class="navbar"
    style="background: white !important; z-index: 99;"
  >
    <!-- Botón Toggle Sidebar -->
    <v-app-bar-nav-icon
      @click="emit('toggle-drawer')"
      color="#6C3CE1"
      class="ml-2"
    />

    <!-- Título -->
    <div class="d-flex align-center ml-2">
      <span class="text-subtitle-1 font-weight-medium" style="color: #2d3748;">
        {{ pageTitle }}
      </span>
    </div>

    <v-spacer />

    <!-- Barra de Búsqueda -->
    <v-text-field
      v-model="searchQuery"
      density="compact"
      variant="outlined"
      prepend-inner-icon="mdi-magnify"
      placeholder="Buscar..."
      hide-details
      class="search-bar mx-4 d-none d-md-flex"
      style="max-width: 300px;"
      @update:model-value="onSearch"
    />

    <!-- Acciones -->
    <div class="d-flex align-center">
      <!-- 🔔 Notificaciones -->
      <v-btn
        icon
        variant="text"
        color="#6C3CE1"
        @click="toggleNotifications"
        class="mx-1"
      >
        <v-badge
          :content="unreadNotificationsCount > 0 ? unreadNotificationsCount : null"
          color="error"
          :model-value="unreadNotificationsCount > 0"
        >
          <v-icon icon="mdi-bell-outline" size="24" />
        </v-badge>
      </v-btn>

      <!-- 🌓 Tema -->
      <v-btn
        icon
        variant="text"
        color="#6C3CE1"
        @click="toggleTheme"
        class="mx-1 d-none d-sm-flex"
      >
        <v-icon :icon="themeIcon" size="24" />
      </v-btn>

      <!-- 👤 Perfil de Usuario -->
      <v-menu
        v-model="userMenu"
        location="bottom end"
        offset="8"
        transition="scale-transition"
      >
        <template v-slot:activator="{ props }">
          <v-btn
            v-bind="props"
            variant="text"
            class="ml-2"
          >
            <v-avatar
              size="38"
              color="#6C3CE1"
              class="elevation-1"
              style="cursor: pointer;"
            >
              <span class="text-white font-weight-bold text-subtitle-2">
                {{ userInitials }}
              </span>
            </v-avatar>
            <span class="ml-2 text-body-2 font-weight-medium d-none d-sm-inline" style="color: #2d3748;">
              {{ authStore.fullName || 'Usuario' }}
            </span>
            <v-icon icon="mdi-chevron-down" size="18" color="#718096" class="ml-1" />
          </v-btn>
        </template>

        <v-card
          min-width="260"
          class="pa-2"
          rounded="lg"
          elevation="8"
        >
          <!-- Header del Menú -->
          <div class="pa-3" style="border-bottom: 1px solid #e2e8f0;">
            <div class="d-flex align-center">
              <v-avatar size="44" color="#6C3CE1" class="mr-3">
                <span class="text-white text-subtitle-1 font-weight-bold">
                  {{ userInitials }}
                </span>
              </v-avatar>
              <div>
                <div class="text-subtitle-2 font-weight-bold" style="color: #2d3748;">
                  {{ authStore.fullName || 'Usuario' }}
                </div>
                <div class="text-caption" style="color: #718096;">
                  {{ authStore.user?.email || 'admin@example.com' }}
                </div>
              </div>
            </div>
          </div>

          <v-list density="compact" class="py-2">
            <v-list-item
              prepend-icon="mdi-account-outline"
              title="Mi Perfil"
              @click="goToProfile"
              class="menu-item-dropdown"
            />
            <v-list-item
              prepend-icon="mdi-cog-outline"
              title="Configuración"
              @click="goToSettings"
              class="menu-item-dropdown"
            />
            <v-list-item
              prepend-icon="mdi-help-circle-outline"
              title="Ayuda"
              @click="goToHelp"
              class="menu-item-dropdown"
            />
          </v-list>

          <v-divider />

          <v-list density="compact" class="py-2">
            <v-list-item
              prepend-icon="mdi-logout"
              title="Cerrar Sesión"
              class="menu-item-dropdown text-error"
              @click="logout"
            >
              <template v-slot:append>
                <v-icon icon="mdi-chevron-right" size="18" color="#718096" />
              </template>
            </v-list-item>
          </v-list>
        </v-card>
      </v-menu>
    </div>

    <!-- Dropdown de Notificaciones -->
    <v-menu
      v-model="notificationsMenu"
      location="bottom end"
      offset="8"
      transition="scale-transition"
      max-width="400"
      min-width="320"
    >
      <template v-slot:activator="{ props }">
        <div v-bind="props" style="display: none;" />
      </template>

      <v-card rounded="lg" elevation="8" class="pa-2">
        <v-card-title class="d-flex align-center pa-3">
          <span class="text-h6 font-weight-bold">Notificaciones</span>
          <v-spacer />
          <v-chip
            v-if="unreadNotificationsCount > 0"
            color="error"
            size="small"
            class="mr-2"
          >
            {{ unreadNotificationsCount }} nuevas
          </v-chip>
          <v-btn
            v-if="hasUnreadNotifications"
            variant="text"
            size="small"
            color="#6C3CE1"
            @click="markAllAsRead"
            :loading="loadingMarkAll"
          >
            Marcar todas
          </v-btn>
          <v-btn
            icon
            variant="text"
            size="small"
            @click="notificationsMenu = false"
          >
            <v-icon icon="mdi-close" size="20" />
          </v-btn>
        </v-card-title>

        <v-divider />

        <div v-if="loadingNotifications" class="text-center pa-8">
          <v-progress-circular indeterminate color="#6C3CE1" size="32" />
        </div>

        <div v-else-if="recentNotifications.length === 0" class="text-center pa-8">
          <v-icon icon="mdi-bell-off" size="48" color="grey-lighten-1" />
          <p class="mt-2 text-medium-emphasis">No hay notificaciones recientes</p>
        </div>

        <v-list v-else class="notification-dropdown-list">
          <v-list-item
            v-for="notification in recentNotifications"
            :key="notification.id"
            :class="{ 'notification-unread': !notification.is_read }"
            @click="viewNotification(notification.id)"
            density="compact"
          >
            <template v-slot:prepend>
              <v-avatar :color="getTypeColor(notification.type)" size="32" class="mr-2">
                <span class="text-white text-body-2">{{ getTypeIcon(notification.type) }}</span>
              </v-avatar>
            </template>

            <v-list-item-title class="text-body-2 font-weight-medium">
              {{ notification.title }}
            </v-list-item-title>
            <v-list-item-subtitle class="text-caption text-medium-emphasis text-truncate">
              {{ notification.message }}
              <div class="text-caption text-medium-emphasis mt-1">
                {{ formatTimeAgo(notification.created_at) }}
              </div>
            </v-list-item-subtitle>

            <template v-slot:append>
              <v-btn
                v-if="!notification.is_read"
                icon
                variant="text"
                size="x-small"
                color="success"
                @click.stop="markAsRead(notification.id)"
              >
                <v-icon icon="mdi-check" size="16" />
              </v-btn>
            </template>
          </v-list-item>
        </v-list>

        <v-divider />

        <v-card-actions class="pa-2">
          <v-btn
            variant="text"
            color="#6C3CE1"
            block
            @click="goToNotifications"
          >
            Ver todas las notificaciones
            <v-icon end icon="mdi-arrow-right" size="18" />
          </v-btn>
        </v-card-actions>
      </v-card>
    </v-menu>
  </v-app-bar>
</template>

<script setup>
import { ref, computed, onMounted, onBeforeUnmount } from 'vue'
import { useRouter, useRoute } from 'vue-router'
import { useAuthStore } from '@/stores/auth'
import { useTheme } from 'vuetify'
import { useToast } from 'vue-toastification'
import { useNotificationsStore } from '@/stores/notifications'

const emit = defineEmits(['toggle-drawer', 'search'])

const router = useRouter()
const route = useRoute()
const authStore = useAuthStore()
const theme = useTheme()
const toast = useToast()
const notificationsStore = useNotificationsStore()

// Estado
const userMenu = ref(false)
const notificationsMenu = ref(false)
const searchQuery = ref('')
const loadingMarkAll = ref(false)
const loadingNotifications = ref(false)
const notificationInterval = ref(null)

// Iniciales del usuario
const userInitials = computed(() => {
  if (!authStore.user) return 'U'
  const fullName = authStore.fullName || authStore.user?.username || ''
  if (!fullName) return 'U'
  const parts = fullName.split(' ').filter(n => n.length > 0)
  if (parts.length === 1) return parts[0].charAt(0).toUpperCase()
  return (parts[0].charAt(0) + parts[parts.length - 1].charAt(0)).toUpperCase()
})

// Título de la página
const pageTitle = computed(() => {
  const titles = {
    '/dashboard': 'Dashboard',
    '/users': 'Usuarios',
    '/users/create': 'Crear Usuario',
    '/restaurants': 'Restaurantes',
    '/deliveries': 'Repartidores',
    '/orders': 'Pedidos',
    '/products': 'Productos',
    '/products/categories': 'Categorías',
    '/notifications': 'Notificaciones',
    '/reports': 'Reportes',
    '/profile': 'Mi Perfil',
    '/settings': 'Configuración',
    '/help': 'Ayuda',
  }
  
  const path = route.path
  if (path === '/users/create') return 'Crear Usuario'
  if (path.endsWith('/edit') && path.startsWith('/users/')) return 'Editar Usuario'
  if (path.includes('/users/') && path !== '/users') return 'Detalle de Usuario'
  if (path.includes('/restaurants/') && path !== '/restaurants') return 'Detalle de Restaurante'
  if (path.includes('/deliveries/') && path !== '/deliveries') return 'Detalle de Repartidor'
  if (path.endsWith('/edit') && path.startsWith('/orders/')) return 'Editar Pedido'
  if (path.includes('/orders/') && path !== '/orders') return 'Detalle de Pedido'
  if (path.startsWith('/chat/support/')) return 'Detalle de Soporte'
  if (path.includes('/products/') && path !== '/products' && !path.includes('/categories')) return 'Detalle de Producto'
  if (path.includes('/products/create')) return 'Crear Producto'
  if (path.includes('/products/') && path.includes('/edit')) return 'Editar Producto'
  if (path.includes('/notifications/') && path !== '/notifications') return 'Detalle de Notificación'
  
  return titles[path] || 'Dashboard'
})

// Tema
const themeIcon = computed(() => {
  return theme.global.name.value === 'dark' ? 'mdi-weather-night' : 'mdi-weather-sunny'
})

// Notificaciones
const unreadNotificationsCount = computed(() => {
  return notificationsStore.unreadCount || 0
})

const hasUnreadNotifications = computed(() => {
  return unreadNotificationsCount.value > 0
})

const recentNotifications = computed(() => {
  return notificationsStore.notifications.slice(0, 5)
})

const getTypeColor = (type) => {
  const colors = {
    order_new: 'primary',
    order_confirmed: 'success',
    order_preparing: 'info',
    order_ready: 'success',
    order_in_delivery: 'warning',
    order_delivered: 'success',
    order_cancelled: 'error',
    promotion: 'warning',
    system: 'info',
    welcome: 'success',
  }
  return colors[type] || 'grey'
}

const getTypeIcon = (type) => {
  const icons = {
    order_new: '🛎️',
    order_confirmed: '✅',
    order_preparing: '👨‍🍳',
    order_ready: '📦',
    order_in_delivery: '🚀',
    order_delivered: '🎉',
    order_cancelled: '❌',
    promotion: '🎯',
    system: '⚙️',
    welcome: '👋',
  }
  return icons[type] || '📩'
}

const formatTimeAgo = (date) => {
  if (!date) return '-'
  const now = new Date()
  const diff = Math.floor((now - new Date(date)) / 1000 / 60)
  if (diff < 1) return 'Ahora'
  if (diff < 60) return `Hace ${diff} min`
  if (diff < 1440) return `Hace ${Math.floor(diff / 60)} h`
  return `Hace ${Math.floor(diff / 1440)} d`
}

// Cargar notificaciones para el dropdown
const loadRecentNotifications = async () => {
  loadingNotifications.value = true
  try {
    await notificationsStore.fetchNotifications(1)
  } catch (error) {
    console.error('Error al cargar notificaciones:', error)
  } finally {
    loadingNotifications.value = false
  }
}

// Funciones de notificaciones
const toggleNotifications = () => {
  notificationsMenu.value = !notificationsMenu.value
  if (notificationsMenu.value) {
    loadRecentNotifications()
  }
}

const viewNotification = (id) => {
  notificationsMenu.value = false
  router.push(`/notifications/${id}`)
}

const markAsRead = async (id) => {
  await notificationsStore.markAsRead(id)
  // Actualizar el contador
  await notificationsStore.fetchUnreadCount()
}

const markAllAsRead = async () => {
  loadingMarkAll.value = true
  try {
    await notificationsStore.markAllAsRead()
    await notificationsStore.fetchUnreadCount()
    toast.success('Todas las notificaciones marcadas como leídas')
  } finally {
    loadingMarkAll.value = false
  }
}

const goToNotifications = () => {
  notificationsMenu.value = false
  router.push('/notifications')
}

// Funciones del navbar
const toggleTheme = () => {
  const newTheme = theme.global.name.value === 'light' ? 'dark' : 'light'
  theme.global.name.value = newTheme
  localStorage.setItem('theme', newTheme)
}

const onSearch = (value) => {
  emit('search', value)
}

const goToProfile = () => {
  router.push('/profile')
  userMenu.value = false
}

const goToSettings = () => {
  router.push('/settings')
  userMenu.value = false
}

const goToHelp = () => {
  router.push('/help')
  userMenu.value = false
}

const logout = async () => {
  userMenu.value = false
  if (confirm('¿Estás seguro de que deseas cerrar sesión?')) {
    await authStore.logout()
    router.push('/login')
  }
}

// Actualizar contador de notificaciones periódicamente (cada 30 segundos)
const startPolling = () => {
  notificationInterval.value = setInterval(async () => {
    await notificationsStore.fetchUnreadCount()
  }, 30000)
}

onMounted(async () => {
  // Cargar contador inicial
  await notificationsStore.fetchUnreadCount()
  // Iniciar polling
  startPolling()
})

onBeforeUnmount(() => {
  if (notificationInterval.value) {
    clearInterval(notificationInterval.value)
  }
})
</script>

<style scoped>
.navbar {
  z-index: 99 !important;
  border-bottom: 1px solid rgba(108, 60, 225, 0.08) !important;
  box-shadow: 0 1px 3px rgba(0, 0, 0, 0.04) !important;
}

.search-bar :deep(.v-field) {
  border-radius: 50px !important;
  background: #f7fafc !important;
}

.search-bar :deep(.v-field__outline) {
  border-color: transparent !important;
}

.search-bar :deep(.v-field--focused) {
  background: white !important;
}

.search-bar :deep(.v-field--focused .v-field__outline) {
  border-color: #6C3CE1 !important;
  border-width: 2px !important;
}

.search-bar :deep(.v-field--variant-outlined .v-field__outline__start) {
  border-radius: 50px 0 0 50px !important;
}

.search-bar :deep(.v-field--variant-outlined .v-field__outline__end) {
  border-radius: 0 50px 50px 0 !important;
}

/* Dropdown Menu */
.menu-item-dropdown {
  border-radius: 8px !important;
  margin: 2px 0 !important;
  color: #4a5568 !important;
}

.menu-item-dropdown:hover {
  background: #f7fafc !important;
  color: #6C3CE1 !important;
}

.menu-item-dropdown:deep(.v-list-item__prepend) {
  color: #718096 !important;
}

.menu-item-dropdown:hover:deep(.v-list-item__prepend) {
  color: #6C3CE1 !important;
}

.menu-item-dropdown.text-error {
  color: #FF6B6B !important;
}

.menu-item-dropdown.text-error:deep(.v-list-item__prepend) {
  color: #FF6B6B !important;
}

.menu-item-dropdown.text-error:hover {
  background: #fff5f5 !important;
}

/* Badge de notificaciones */
:deep(.v-badge__badge) {
  background: #FF6B6B !important;
  color: white !important;
  font-size: 10px !important;
  height: 18px !important;
  min-width: 18px !important;
  padding: 0 5px !important;
}

/* Dropdown de notificaciones */
.notification-dropdown-list {
  max-height: 350px;
  overflow-y: auto;
}

.notification-dropdown-list .v-list-item {
  padding: 8px 12px;
  border-radius: 8px;
  cursor: pointer;
  transition: background 0.2s;
}

.notification-dropdown-list .v-list-item:hover {
  background: #f8f9fa;
}

.notification-unread {
  background: #f0ebff;
  border-left: 3px solid #6C3CE1;
}

.notification-unread:hover {
  background: #e8e0ff !important;
}

.text-truncate {
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
  max-width: 200px;
}
</style>