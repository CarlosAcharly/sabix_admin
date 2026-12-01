<template>
  <div>
    <!-- Header -->
    <div class="d-flex align-center justify-space-between mb-6">
      <div>
        <h1 class="text-h4 font-weight-bold" style="color: #2d3748;">Notificaciones</h1>
        <p class="text-body-1 text-medium-emphasis">
          Gestiona todas las notificaciones del sistema
        </p>
      </div>
      <div class="d-flex gap-2">
        <v-btn
          v-if="hasUnread"
          color="#6C3CE1"
          variant="outlined"
          prepend-icon="mdi-check-all"
          @click="markAllAsRead"
          :loading="loadingMarkAll"
        >
          Marcar todas como leídas
        </v-btn>
        <v-btn
          color="#6C3CE1"
          variant="outlined"
          prepend-icon="mdi-refresh"
          @click="loadNotifications"
          :loading="notificationsStore.loading"
        >
          Actualizar
        </v-btn>
        <v-btn
          color="#6C3CE1"
          prepend-icon="mdi-send"
          @click="openSendDialog"
        >
          Enviar Notificación
        </v-btn>
      </div>
    </div>

    <!-- Resumen de Métricas -->
    <v-row class="mb-6">
      <v-col cols="6" sm="4" md="3" v-for="metric in metrics" :key="metric.key">
        <v-card rounded="lg" class="card-hover">
          <v-card-text class="text-center pa-3">
            <div class="text-caption text-medium-emphasis">{{ metric.label }}</div>
            <div class="text-h5 font-weight-bold" :style="{ color: metric.color }">
              {{ metric.value }}
            </div>
          </v-card-text>
        </v-card>
      </v-col>
    </v-row>

    <!-- Filtros -->
    <v-card rounded="lg" class="mb-6">
      <v-card-text>
        <v-row>
          <v-col cols="12" sm="6" md="4">
            <v-text-field
              v-model="filters.search"
              label="Buscar"
              prepend-inner-icon="mdi-magnify"
              variant="outlined"
              density="compact"
              clearable
              placeholder="Título, mensaje..."
              @update:model-value="applyFilters"
            />
          </v-col>
          <v-col cols="12" sm="6" md="4">
            <v-select
              v-model="filters.type"
              label="Tipo"
              :items="typeOptions"
              variant="outlined"
              density="compact"
              clearable
              @update:model-value="applyFilters"
            />
          </v-col>
          <v-col cols="12" sm="6" md="4">
            <v-select
              v-model="filters.is_read"
              label="Estado"
              :items="statusOptions"
              variant="outlined"
              density="compact"
              clearable
              @update:model-value="applyFilters"
            />
          </v-col>
          <v-col cols="12" class="d-flex align-center justify-end">
            <v-btn
              variant="text"
              color="#6C3CE1"
              @click="clearFilters"
              prepend-icon="mdi-close-circle"
            >
              Limpiar Filtros
            </v-btn>
          </v-col>
        </v-row>
      </v-card-text>
    </v-card>

    <!-- Lista de Notificaciones -->
    <v-card rounded="lg">
      <v-card-text class="pa-0">
        <div v-if="notificationsStore.loading" class="text-center pa-8">
          <v-progress-circular indeterminate color="#6C3CE1" />
          <p class="mt-2 text-caption text-medium-emphasis">Cargando notificaciones...</p>
        </div>

        <div v-else-if="notificationsStore.notifications.length === 0" class="text-center pa-8">
          <v-icon icon="mdi-bell-off" size="48" color="grey-lighten-1" />
          <p class="mt-2 text-medium-emphasis">No hay notificaciones</p>
        </div>

        <v-list v-else class="notification-list">
          <v-list-item
            v-for="notification in notificationsStore.notifications"
            :key="notification.id"
            :class="{ 'notification-unread': !notification.is_read }"
            @click="viewNotification(notification.id)"
          >
            <template v-slot:prepend>
              <v-avatar :color="getTypeColor(notification.type)" size="40" class="mr-3">
                <span class="text-white">{{ getTypeIcon(notification.type) }}</span>
              </v-avatar>
            </template>

            <v-list-item-title class="d-flex align-center flex-wrap">
              <span class="font-weight-medium">{{ notification.title }}</span>
              <v-chip
                v-if="!notification.is_read"
                size="x-small"
                color="error"
                class="ml-2"
              >
                Nuevo
              </v-chip>
              <v-chip
                :color="getPriorityColor(notification.priority)"
                size="x-small"
                class="ml-2"
              >
                {{ getPriorityLabel(notification.priority) }}
              </v-chip>
            </v-list-item-title>

            <v-list-item-subtitle class="mt-1">
              {{ notification.message }}
              <div class="d-flex align-center mt-1 flex-wrap">
                <span class="text-caption text-medium-emphasis">
                  {{ notification.time_ago || formatTimeAgo(notification.created_at) }}
                </span>
                <span class="text-caption text-medium-emphasis mx-1">•</span>
                <span class="text-caption text-medium-emphasis">
                  {{ notification.type_display || notification.type }}
                </span>
                <span v-if="notification.order" class="text-caption text-medium-emphasis mx-1">•</span>
                <span v-if="notification.order" class="text-caption text-medium-emphasis">
                  Pedido #{{ notification.order }}
                </span>
              </div>
            </v-list-item-subtitle>

            <template v-slot:append>
              <div class="d-flex align-center gap-1">
                <v-btn
                  icon
                  variant="text"
                  size="small"
                  color="#6C3CE1"
                  @click.stop="viewNotification(notification.id)"
                  title="Ver detalle"
                >
                  <v-icon icon="mdi-eye" size="20" />
                </v-btn>
                <v-btn
                  v-if="!notification.is_read"
                  icon
                  variant="text"
                  size="small"
                  color="success"
                  @click.stop="markAsRead(notification.id)"
                  title="Marcar como leída"
                >
                  <v-icon icon="mdi-check" size="20" />
                </v-btn>
                <v-btn
                  icon
                  variant="text"
                  size="small"
                  color="error"
                  @click.stop="deleteNotification(notification)"
                  title="Eliminar"
                >
                  <v-icon icon="mdi-delete" size="20" />
                </v-btn>
              </div>
            </template>
          </v-list-item>
        </v-list>
      </v-card-text>

      <!-- Paginación -->
      <v-divider v-if="notificationsStore.notifications.length > 0" />
      <v-card-text v-if="notificationsStore.notifications.length > 0" class="d-flex align-center justify-space-between flex-wrap gap-2">
        <span class="text-caption text-medium-emphasis">
          Mostrando {{ notificationsStore.notifications.length }} de {{ notificationsStore.pagination.totalItems }} notificaciones
        </span>
        <v-pagination
          v-model="currentPage"
          :length="notificationsStore.pagination.totalPages"
          :total-visible="7"
          @update:model-value="changePage"
          color="#6C3CE1"
        />
      </v-card-text>
    </v-card>

    <!-- Diálogo de Enviar Notificación -->
    <v-dialog v-model="sendDialog" max-width="600">
      <v-card rounded="lg">
        <v-card-title class="pa-4">
          <span class="text-h6">Enviar Notificación</span>
          <v-spacer />
          <v-btn icon variant="text" @click="sendDialog = false">
            <v-icon icon="mdi-close" />
          </v-btn>
        </v-card-title>
        <v-divider />
        <v-card-text class="pa-4">
          <v-form ref="sendFormRef" @submit.prevent="sendNotification">
            <!-- Selector de destinatarios con filtro -->
            <v-select
              v-model="sendData.user_filter"
              label="Destinatarios"
              :items="filterOptions"
              variant="outlined"
              density="comfortable"
              :rules="[rules.required('Selecciona un grupo de destinatarios')]"
              hint="Selecciona el grupo de usuarios que recibirá la notificación"
              persistent-hint
            />
            
            <!-- Campo para usuario específico -->
            <v-text-field
              v-if="sendData.user_filter === 'specific'"
              v-model="sendData.user_id"
              label="ID del Usuario *"
              type="number"
              variant="outlined"
              density="comfortable"
              :rules="[rules.required('El ID del usuario es requerido')]"
              hint="Ingresa el ID del usuario destinatario"
              persistent-hint
            />
            
            <v-text-field
              v-model="sendData.title"
              label="Título *"
              variant="outlined"
              density="comfortable"
              :rules="[rules.required('El título es requerido')]"
            />
            
            <v-textarea
              v-model="sendData.message"
              label="Mensaje *"
              rows="4"
              variant="outlined"
              density="comfortable"
              :rules="[rules.required('El mensaje es requerido')]"
            />
            
            <v-select
              v-model="sendData.type"
              label="Tipo de Notificación"
              :items="typeOptions"
              variant="outlined"
              density="comfortable"
            />
            
            <v-text-field
              v-model="sendData.data"
              label="Datos Adicionales (JSON)"
              variant="outlined"
              density="comfortable"
              placeholder='{"discount": "10%", "code": "DESCUENTO10"}'
              hint="Formato JSON válido"
              persistent-hint
            />
            
            <v-alert type="info" variant="tonal" class="mt-2" density="compact">
              <div class="text-caption">
                <strong>Filtros disponibles:</strong>
                <ul class="mt-1">
                  <li><strong>Todos</strong> - Todos los usuarios activos</li>
                  <li><strong>Clientes</strong> - Solo usuarios tipo cliente</li>
                  <li><strong>Restaurantes</strong> - Solo usuarios tipo restaurante</li>
                  <li><strong>Repartidores</strong> - Solo usuarios tipo repartidor</li>
                  <li><strong>Administradores</strong> - Solo usuarios tipo admin</li>
                  <li><strong>Usuario específico</strong> - Enviar a un usuario por ID</li>
                </ul>
              </div>
            </v-alert>
          </v-form>
        </v-card-text>
        <v-card-actions class="pa-4">
          <v-spacer />
          <v-btn variant="text" @click="sendDialog = false">Cancelar</v-btn>
          <v-btn color="#6C3CE1" @click="sendNotification" :loading="sending">
            Enviar
          </v-btn>
        </v-card-actions>
      </v-card>
    </v-dialog>

    <!-- Diálogo de Confirmación -->
    <v-dialog v-model="confirmDialog" max-width="400">
      <v-card rounded="lg">
        <v-card-title class="pa-4">
          <v-icon icon="mdi-alert" color="warning" size="28" class="mr-2" />
          <span class="text-h6">Confirmar</span>
        </v-card-title>
        <v-divider />
        <v-card-text class="pa-4">
          <p>{{ confirmMessage }}</p>
        </v-card-text>
        <v-card-actions class="pa-4">
          <v-spacer />
          <v-btn variant="text" @click="confirmDialog = false">Cancelar</v-btn>
          <v-btn color="error" @click="confirmAction" :loading="confirmLoading">
            Confirmar
          </v-btn>
        </v-card-actions>
      </v-card>
    </v-dialog>
  </div>
</template>

<script setup>
import { ref, reactive, onMounted, computed } from 'vue'
import { useRouter } from 'vue-router'
import { useNotificationsStore } from '@/stores/notifications'
import { useToast } from 'vue-toastification'

const router = useRouter()
const notificationsStore = useNotificationsStore()
const toast = useToast()

const currentPage = ref(1)
const sendDialog = ref(false)
const sending = ref(false)
const loadingMarkAll = ref(false)
const sendFormRef = ref(null)
const confirmDialog = ref(false)
const confirmLoading = ref(false)
const confirmMessage = ref('')
const confirmActionFn = ref(null)

const filters = reactive({
  search: '',
  type: '',
  is_read: null,
})

const typeOptions = [
  { title: 'Todos', value: '' },
  { title: 'Nuevo Pedido', value: 'order_new' },
  { title: 'Pedido Confirmado', value: 'order_confirmed' },
  { title: 'Preparando', value: 'order_preparing' },
  { title: 'Listo', value: 'order_ready' },
  { title: 'En Camino', value: 'order_in_delivery' },
  { title: 'Entregado', value: 'order_delivered' },
  { title: 'Cancelado', value: 'order_cancelled' },
  { title: 'Promoción', value: 'promotion' },
  { title: 'Sistema', value: 'system' },
  { title: 'Bienvenida', value: 'welcome' },
]

const statusOptions = [
  { title: 'Todos', value: null },
  { title: 'No leídas', value: false },
  { title: 'Leídas', value: true },
]

// Opciones de filtro para el selector
const filterOptions = [
  { title: '👥 Todos los usuarios', value: 'all' },
  { title: '👤 Solo clientes', value: 'clients' },
  { title: '🏪 Solo restaurantes', value: 'restaurants' },
  { title: '🚚 Solo repartidores', value: 'deliveries' },
  { title: '🛡️ Solo administradores', value: 'admins' },
  { title: '🎯 Usuario específico', value: 'specific' },
]

const sendData = reactive({
  user_filter: 'all',
  title: '',
  message: '',
  type: 'system',
  user_id: '',
  data: '{}',
})

const rules = {
  required: (message) => (v) => !!v || message,
}

const hasUnread = computed(() => notificationsStore.unreadCount > 0)

const metrics = computed(() => {
  const stats = notificationsStore.stats
  return [
    { key: 'total', label: 'Total Notificaciones', value: stats.summary?.total_notifications || 0, color: '#6C3CE1' },
    { key: 'unread', label: 'No leídas', value: stats.summary?.total_unread || 0, color: '#FF6B6B' },
    { key: 'read', label: 'Leídas', value: stats.summary?.total_read || 0, color: '#4CAF50' },
    { key: 'rate', label: 'Tasa de lectura', value: stats.summary?.read_rate || '0%', color: '#6C3CE1' },
  ]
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

const getPriorityColor = (priority) => {
  const colors = {
    0: 'grey',
    1: 'error',
  }
  return colors[priority] || 'grey'
}

const getPriorityLabel = (priority) => {
  const labels = {
    0: 'Normal',
    1: 'Alta',
  }
  return labels[priority] || 'Normal'
}

const formatTimeAgo = (date) => {
  if (!date) return '-'
  const now = new Date()
  const diff = Math.floor((now - new Date(date)) / 1000 / 60)
  if (diff < 1) return 'Hace un momento'
  if (diff < 60) return `Hace ${diff} min`
  if (diff < 1440) return `Hace ${Math.floor(diff / 60)} h`
  return `Hace ${Math.floor(diff / 1440)} d`
}

const loadNotifications = async () => {
  await Promise.all([
    notificationsStore.fetchNotifications(currentPage.value),
    notificationsStore.fetchUnreadCount(),
  ])
}

const loadStats = async () => {
  await notificationsStore.fetchAdminStats()
}

const applyFilters = () => {
  notificationsStore.setFilters(filters)
  currentPage.value = 1
  loadNotifications()
}

const clearFilters = () => {
  notificationsStore.clearFilters()
  filters.search = ''
  filters.type = ''
  filters.is_read = null
  currentPage.value = 1
  loadNotifications()
}

const changePage = (page) => {
  currentPage.value = page
  loadNotifications()
}

const viewNotification = (id) => {
  router.push(`/notifications/${id}`)
}

const markAsRead = async (id) => {
  await notificationsStore.markAsRead(id)
  await loadNotifications()
}

const markAllAsRead = async () => {
  if (!confirm('¿Marcar todas las notificaciones como leídas?')) return
  loadingMarkAll.value = true
  try {
    await notificationsStore.markAllAsRead()
    await loadNotifications()
  } finally {
    loadingMarkAll.value = false
  }
}

const deleteNotification = (notification) => {
  confirmMessage.value = `¿Estás seguro de eliminar la notificación "${notification.title}"?`
  confirmActionFn.value = async () => {
    const result = await notificationsStore.deleteNotification(notification.id)
    if (result.success) {
      await loadNotifications()
    }
  }
  confirmDialog.value = true
}

const confirmAction = async () => {
  confirmLoading.value = true
  try {
    await confirmActionFn.value()
  } finally {
    confirmLoading.value = false
    confirmDialog.value = false
  }
}

const openSendDialog = () => {
  resetSendForm()
  sendDialog.value = true
}

const resetSendForm = () => {
  Object.assign(sendData, {
    user_filter: 'all',
    title: '',
    message: '',
    type: 'system',
    user_id: '',
    data: '{}',
  })
}

const sendNotification = async () => {
  const { valid } = await sendFormRef.value.validate()
  if (!valid) return

  sending.value = true
  try {
    let data = {
      title: sendData.title.trim(),
      message: sendData.message.trim(),
      type: sendData.type || 'system',
      data: sendData.data ? JSON.parse(sendData.data) : {},
      priority: 0,
    }

    let result

    // Si es para un usuario específico
    if (sendData.user_filter === 'specific') {
      data.user_id = parseInt(sendData.user_id)
      if (!data.user_id) {
        toast.error('El ID del usuario es requerido')
        return
      }
      result = await notificationsStore.sendNotification(data)
    } else {
      // Notificación masiva con filtro
      data.user_filter = sendData.user_filter || 'all'
      result = await notificationsStore.broadcastNotification(data)
    }
    
    if (result.success) {
      sendDialog.value = false
      await loadNotifications()
      await loadStats()
      toast.success('Notificación enviada correctamente')
    } else {
      toast.error(result.error?.message || 'Error al enviar la notificación')
    }
  } catch (error) {
    console.error('Error al enviar notificación:', error)
    toast.error('Error al enviar la notificación')
  } finally {
    sending.value = false
  }
}

onMounted(() => {
  loadStats()
  loadNotifications()
})
</script>

<style scoped>
.notification-list .v-list-item {
  padding: 12px 16px;
  border-bottom: 1px solid rgba(0,0,0,0.05);
  cursor: pointer;
  transition: background 0.2s;
}

.notification-list .v-list-item:hover {
  background: #f8f9fa;
}

.notification-unread {
  background: #f0ebff;
  border-left: 4px solid #6C3CE1;
}

.notification-unread:hover {
  background: #e8e0ff !important;
}

.card-hover {
  transition: transform 0.2s, box-shadow 0.2s;
  cursor: pointer;
}

.card-hover:hover {
  transform: translateY(-2px);
  box-shadow: 0 4px 12px rgba(0,0,0,0.1) !important;
}

.gap-1 {
  gap: 4px;
}
.gap-2 {
  gap: 8px;
}

ul {
  padding-left: 20px;
  margin-bottom: 0;
}
</style>