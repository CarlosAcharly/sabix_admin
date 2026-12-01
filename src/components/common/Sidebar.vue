<template>
  <v-navigation-drawer
    v-model="drawer"
    app
    color="#6C3CE1"
    width="280"
  >
    <!-- Logo -->
    <template v-slot:prepend>
      <div class="sidebar-brand d-flex align-center pa-4">
      <v-avatar size="42" color="rgba(255,255,255,0.12)" class="mr-3">
          <v-icon icon="mdi-cube-outline" color="white" size="28" />
        </v-avatar>
        <div>
          <span class="text-white text-subtitle-1 font-weight-bold">
          Sabix Delivery
          </span>
          <span class="text-white text-caption d-block" style="opacity: 0.7;">
            Panel de Control
          </span>
        </div>
      </div>
    </template>

    <!-- Menú Principal -->
    <v-list density="compact" nav class="pa-3">
      <v-list-item
        v-for="item in menuItems"
        :key="item.path"
        :to="item.path"
        :title="item.title"
        :prepend-icon="item.icon"
        style="color: white; border-radius: 10px; margin-bottom: 2px;"
        class="menu-item"
      >
        <template v-slot:append>
          <v-badge
            v-if="item.badge"
            :content="item.badge"
            color="error"
            dot
            offset-x="8"
            offset-y="8"
          />
        </template>
      </v-list-item>
    </v-list>

    <!-- Separador -->
    <v-divider color="rgba(255,255,255,0.1)" />

    <!-- Sección Productos -->
    <v-list density="compact" nav class="pa-3">
      <v-list-subheader style="color: rgba(255,255,255,0.5); font-size: 0.7rem; text-transform: uppercase; padding-left: 12px;">
        Productos
      </v-list-subheader>
      <v-list-item
        prepend-icon="mdi-food"
        title="Productos"
        style="color: white; border-radius: 10px; margin-bottom: 2px;"
        class="menu-item"
        to="/products"
      />
      <v-list-item
        prepend-icon="mdi-folder-outline"
        title="Categorías"
        style="color: white; border-radius: 10px; margin-bottom: 2px;"
        class="menu-item"
        to="/products/categories"
      />
    </v-list>

    <!-- Separador -->
    <v-divider color="rgba(255,255,255,0.1)" />

    <!-- Sección Gestión de Entregas -->
    <v-list density="compact" nav class="pa-3">
      <v-list-subheader style="color: rgba(255,255,255,0.5); font-size: 0.7rem; text-transform: uppercase; padding-left: 12px;">
        Entregas
      </v-list-subheader>
      <v-list-item
        prepend-icon="mdi-truck-delivery"
        title="Asignar Repartidor"
        style="color: white; border-radius: 10px; margin-bottom: 2px;"
        class="menu-item"
        to="/delivery/assign"
      >
        <template v-slot:append>
          <v-badge
            v-if="pendingAssignmentsCount > 0"
            :content="pendingAssignmentsCount"
            color="warning"
            :model-value="true"
          />
        </template>
      </v-list-item>
    </v-list>

    <!-- Separador -->
    <v-divider color="rgba(255,255,255,0.1)" />

    <!-- Sección Chat -->
    <v-list density="compact" nav class="pa-3">
      <v-list-subheader style="color: rgba(255,255,255,0.5); font-size: 0.7rem; text-transform: uppercase; padding-left: 12px;">
        Chat
      </v-list-subheader>
      <v-list-item
        prepend-icon="mdi-message-text"
        title="Conversaciones"
        style="color: white; border-radius: 10px; margin-bottom: 2px;"
        class="menu-item"
        to="/chat"
      >
        <template v-slot:append>
          <v-badge
            v-if="totalChatUnread > 0"
            :content="totalChatUnread"
            color="error"
            :model-value="true"
          />
        </template>
      </v-list-item>
      <v-list-item
        prepend-icon="mdi-headset"
        title="Soporte"
        style="color: white; border-radius: 10px; margin-bottom: 2px;"
        class="menu-item"
        to="/chat/support"
      >
        <template v-slot:append>
          <v-badge
            v-if="pendingSupportCount > 0"
            :content="pendingSupportCount"
            color="error"
            :model-value="true"
          />
        </template>
      </v-list-item>
    </v-list>

    <!-- Separador -->
    <v-divider color="rgba(255,255,255,0.1)" />

    <!-- Sección Notificaciones -->
    <v-list density="compact" nav class="pa-3">
      <v-list-subheader style="color: rgba(255,255,255,0.5); font-size: 0.7rem; text-transform: uppercase; padding-left: 12px;">
        Notificaciones
      </v-list-subheader>
      <v-list-item
        prepend-icon="mdi-bell-outline"
        title="Notificaciones"
        style="color: white; border-radius: 10px; margin-bottom: 2px;"
        class="menu-item"
        to="/notifications"
      >
        <template v-slot:append>
          <v-badge
            v-if="unreadNotificationsCount > 0"
            :content="unreadNotificationsCount"
            color="error"
            :model-value="true"
          />
        </template>
      </v-list-item>
      <v-list-item
        prepend-icon="mdi-android"
        title="Push Notifications"
        style="color: white; border-radius: 10px; margin-bottom: 2px;"
        class="menu-item"
        to="/push-notifications"
      />
    </v-list>

    <!-- Separador -->
    <v-divider color="rgba(255,255,255,0.1)" />

    <!-- Sección Reportes -->
    <v-list density="compact" nav class="pa-3">
      <v-list-subheader style="color: rgba(255,255,255,0.5); font-size: 0.7rem; text-transform: uppercase; padding-left: 12px;">
        Reportes
      </v-list-subheader>
      <v-list-item
        prepend-icon="mdi-file-document-outline"
        title="Reportes"
        style="color: white; border-radius: 10px; margin-bottom: 2px;"
        class="menu-item"
        to="/reports"
      />
    </v-list>

    <template v-slot:append>
      <div class="pa-3" style="border-top: 1px solid rgba(255,255,255,0.1);">
        <v-btn
          variant="text"
          block
          @click="logout"
          style="color: white; opacity: 0.8; justify-content: flex-start;"
        >
          <v-icon start icon="mdi-logout" color="white" size="20" />
          Cerrar Sesión
        </v-btn>
      </div>
    </template>
  </v-navigation-drawer>
</template>

<script setup>
import { computed, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import { useAuthStore } from '@/stores/auth'
import { useOrdersStore } from '@/stores/orders'
import { useNotificationsStore } from '@/stores/notifications'
import { useDeliveryStore } from '@/stores/delivery'
import { useChatStore } from '@/stores/chat'

const props = defineProps({
  drawer: {
    type: Boolean,
    default: true,
  },
})

const emit = defineEmits(['toggle-drawer'])

const router = useRouter()
const authStore = useAuthStore()
const ordersStore = useOrdersStore()
const notificationsStore = useNotificationsStore()
const deliveryStore = useDeliveryStore()
const chatStore = useChatStore()

const drawer = computed({
  get: () => props.drawer,
  set: (value) => emit('toggle-drawer'),
})

// Contar pedidos pendientes para el badge
const pendingOrdersCount = computed(() => {
  return ordersStore.orders.filter(o => o.status === 'pending').length || 0
})

// Contar asignaciones pendientes para el badge
const pendingAssignmentsCount = computed(() => {
  return deliveryStore.assignments.filter(a => a.status === 'pending').length || 0
})

// Contar notificaciones no leídas
const unreadNotificationsCount = computed(() => {
  return notificationsStore.unreadCount || 0
})

// Total de mensajes de chat no leídos
const totalChatUnread = computed(() => {
  return chatStore.totalUnread || 0
})

// Contar solicitudes de soporte pendientes
const pendingSupportCount = computed(() => {
  return chatStore.supportRequests.filter(r => r.status === 'pending').length || 0
})

// Cargar contadores al montar el componente
onMounted(async () => {
  await Promise.all([
    notificationsStore.fetchUnreadCount(),
    deliveryStore.fetchAssignments(1),
    chatStore.fetchTotalUnread(),
    chatStore.fetchSupportRequests({ status: 'pending' })
  ])
})

const menuItems = [
  { title: 'Dashboard', icon: 'mdi-view-dashboard', path: '/dashboard' },
  { title: 'Usuarios', icon: 'mdi-account-multiple', path: '/users' },
  { title: 'Restaurantes', icon: 'mdi-store', path: '/restaurants' },
  { title: 'Repartidores', icon: 'mdi-truck-delivery', path: '/deliveries' },
  { title: 'Configuración', icon: 'mdi-cog-outline', path: '/settings' },
  { 
    title: 'Pedidos', 
    icon: 'mdi-cart', 
    path: '/orders',
    badge: pendingOrdersCount.value > 0 ? pendingOrdersCount.value : null
  },
]

const logout = async () => {
  if (confirm('¿Estás seguro de que deseas cerrar sesión?')) {
    await authStore.logout()
    router.push('/login')
  }
}
</script>

<style scoped>
.v-navigation-drawer {
  background: #191c38 !important;
  border-right: 1px solid rgba(255, 255, 255, 0.06) !important;
}

.sidebar-brand {
  height: 70px;
  border-bottom: 1px solid rgba(255, 255, 255, 0.08);
}

.menu-item {
  transition: background-color 0.18s ease, color 0.18s ease;
  opacity: 0.82;
}

.menu-item:hover {
  background: rgba(116, 105, 235, 0.18) !important;
  opacity: 1;
}

:deep(.v-list-item--active) {
  background: #6C3CE1 !important;
  opacity: 1 !important;
}

:deep(.v-list-item--active .v-list-item__content) {
  font-weight: 600 !important;
}

:deep(.v-list-subheader) {
  color: rgba(255, 255, 255, 0.5) !important;
}

/* Badges */
:deep(.v-badge__badge) {
  color: white !important;
  font-size: 10px !important;
  height: 18px !important;
  min-width: 18px !important;
  padding: 0 5px !important;
}

:deep(.v-badge--color-error .v-badge__badge) {
  background: #FF6B6B !important;
}

:deep(.v-badge--color-warning .v-badge__badge) {
  background: #FFC107 !important;
}
</style>