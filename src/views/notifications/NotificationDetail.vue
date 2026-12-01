<template>
  <div>
    <div class="d-flex align-center mb-6">
      <v-btn
        icon
        variant="text"
        color="#6C3CE1"
        @click="$router.back()"
        class="mr-3"
      >
        <v-icon icon="mdi-arrow-left" />
      </v-btn>
      <div>
        <h1 class="text-h4 font-weight-bold" style="color: #2d3748;">
          Detalle de Notificación
        </h1>
        <p class="text-body-1 text-medium-emphasis">
          Información completa de la notificación
        </p>
      </div>
      <v-spacer />
      <v-chip
        v-if="notification"
        :color="!notification.is_read ? 'error' : 'success'"
        size="large"
      >
        {{ notification.is_read ? '✅ Leída' : '📩 No leída' }}
      </v-chip>
    </div>

    <v-row v-if="loading">
      <v-col cols="12" class="text-center pa-8">
        <v-progress-circular indeterminate color="#6C3CE1" size="64" />
        <p class="mt-4 text-medium-emphasis">Cargando notificación...</p>
      </v-col>
    </v-row>

    <v-row v-else-if="error">
      <v-col cols="12">
        <v-alert type="error" variant="tonal" class="rounded-lg">
          <div class="d-flex align-center">
            <v-icon icon="mdi-alert-circle" size="32" class="mr-3" />
            <div>
              <h3 class="text-h6">Error al cargar la notificación</h3>
              <p class="mb-0">{{ error.message }}</p>
            </div>
          </div>
          <v-btn color="#6C3CE1" variant="text" @click="loadNotification" class="mt-3">
            Reintentar
          </v-btn>
        </v-alert>
      </v-col>
    </v-row>

    <v-row v-else-if="notification">
      <v-col cols="12" lg="8">
        <v-card rounded="lg" class="mb-4">
          <v-card-title class="d-flex align-center">
            <v-avatar :color="getTypeColor(notification.type)" size="48" class="mr-3">
              <span class="text-h5">{{ getTypeIcon(notification.type) }}</span>
            </v-avatar>
            <div>
              <div class="text-h5 font-weight-bold">{{ notification.title }}</div>
              <div class="text-caption text-medium-emphasis">
                {{ notification.type_display || notification.type }}
                <span class="mx-1">•</span>
                {{ formatFullDate(notification.created_at) }}
              </div>
            </div>
          </v-card-title>
          <v-divider />
          <v-card-text class="pa-6">
            <div class="text-body-1" style="font-size: 1.1rem; line-height: 1.6;">
              {{ notification.message }}
            </div>

            <v-divider class="my-4" />

            <v-row>
              <v-col cols="12" sm="6">
                <div class="text-caption text-medium-emphasis">ID</div>
                <div class="font-weight-medium">#{{ notification.id }}</div>
              </v-col>
              <v-col cols="12" sm="6">
                <div class="text-caption text-medium-emphasis">Prioridad</div>
                <v-chip :color="getPriorityColor(notification.priority)" size="small">
                  {{ getPriorityLabel(notification.priority) }}
                </v-chip>
              </v-col>
              <v-col v-if="notification.order" cols="12" sm="6">
                <div class="text-caption text-medium-emphasis">Pedido Asociado</div>
                <div class="font-weight-medium">#{{ notification.order }}</div>
              </v-col>
              <v-col cols="12" sm="6">
                <div class="text-caption text-medium-emphasis">Creado</div>
                <div class="font-weight-medium">{{ formatFullDate(notification.created_at) }}</div>
              </v-col>
              <v-col v-if="notification.read_at" cols="12" sm="6">
                <div class="text-caption text-medium-emphasis">Leído</div>
                <div class="font-weight-medium">{{ formatFullDate(notification.read_at) }}</div>
              </v-col>
            </v-row>

            <v-divider class="my-4" />

            <div v-if="notification.data" class="mt-4">
              <div class="text-caption text-medium-emphasis">Datos Adicionales</div>
              <v-card variant="outlined" class="mt-2">
                <v-card-text class="pa-4">
                  <pre class="ma-0" style="font-size: 0.85rem; white-space: pre-wrap; word-break: break-all;">
                    {{ JSON.stringify(notification.data, null, 2) }}
                  </pre>
                </v-card-text>
              </v-card>
            </div>
          </v-card-text>
          <v-card-actions class="pa-4">
            <v-btn
              v-if="!notification.is_read"
              color="success"
              @click="markAsRead"
              :loading="markingRead"
            >
              <v-icon start icon="mdi-check" />
              Marcar como leída
            </v-btn>
            <v-btn
              v-if="notification.action_url"
              color="#6C3CE1"
              @click="goToAction"
            >
              <v-icon start icon="mdi-open-in-new" />
              Ver acción
            </v-btn>
            <v-spacer />
            <v-btn
              color="error"
              variant="text"
              @click="deleteNotification"
            >
              <v-icon start icon="mdi-delete" />
              Eliminar
            </v-btn>
          </v-card-actions>
        </v-card>
      </v-col>

      <v-col cols="12" lg="4">
        <v-card rounded="lg">
          <v-card-title class="text-h6 font-weight-bold">
            Información del Usuario
          </v-card-title>
          <v-divider />
          <v-card-text>
            <div class="d-flex align-center mb-3">
              <v-avatar size="48" color="#6C3CE1" class="mr-3">
                <span class="text-white text-h6">
                  {{ getUserInitials() }}
                </span>
              </v-avatar>
              <div>
                <div class="font-weight-medium">{{ notification.user?.name || 'Usuario' }}</div>
                <div class="text-caption text-medium-emphasis">
                  {{ notification.user?.email || '' }}
                </div>
              </div>
            </div>
            <v-divider class="my-2" />
            <div class="mt-2">
              <div class="d-flex align-center mb-1">
                <v-icon icon="mdi-account" size="18" class="mr-2 text-medium-emphasis" />
                <span class="text-caption">ID: {{ notification.user?.id || 'N/A' }}</span>
              </div>
              <div class="d-flex align-center">
                <v-icon icon="mdi-account-cog" size="18" class="mr-2 text-medium-emphasis" />
                <span class="text-caption">Tipo: {{ notification.user?.user_type || 'N/A' }}</span>
              </div>
            </div>
          </v-card-text>
        </v-card>
      </v-col>
    </v-row>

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
import { ref, onMounted } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { useNotificationsStore } from '@/stores/notifications'
import { useToast } from 'vue-toastification'

const route = useRoute()
const router = useRouter()
const notificationsStore = useNotificationsStore()
const toast = useToast()

const notification = ref(null)
const loading = ref(true)
const error = ref(null)
const markingRead = ref(false)
const confirmDialog = ref(false)
const confirmLoading = ref(false)
const confirmMessage = ref('')
const confirmActionFn = ref(null)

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

const formatFullDate = (date) => {
  if (!date) return '-'
  return new Date(date).toLocaleDateString('es-ES', {
    day: '2-digit',
    month: 'long',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  })
}

const getUserInitials = () => {
  if (!notification.value?.user) return 'U'
  const name = notification.value.user.name || 'Usuario'
  return name.split(' ').map(n => n.charAt(0)).join('').toUpperCase().slice(0, 2)
}

const loadNotification = async () => {
  loading.value = true
  error.value = null
  try {
    const id = route.params.id
    const result = await notificationsStore.fetchNotification(id)
    if (result.success) {
      notification.value = result.notification
    } else {
      error.value = result.error || { message: 'Notificación no encontrada' }
    }
  } catch (err) {
    error.value = { message: 'Error al cargar la notificación' }
    console.error(err)
  } finally {
    loading.value = false
  }
}

const markAsRead = async () => {
  markingRead.value = true
  try {
    const result = await notificationsStore.markAsRead(notification.value.id)
    if (result.success) {
      notification.value = result.notification
      toast.success('Notificación marcada como leída')
    }
  } finally {
    markingRead.value = false
  }
}

const deleteNotification = () => {
  confirmMessage.value = '¿Estás seguro de eliminar esta notificación?'
  confirmActionFn.value = async () => {
    const result = await notificationsStore.deleteNotification(notification.value.id)
    if (result.success) {
      router.push('/notifications')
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

const goToAction = () => {
  if (notification.value?.action_url) {
    router.push(notification.value.action_url)
  }
}

onMounted(() => {
  loadNotification()
})
</script>

<style scoped>
pre {
  background: #f8f9fa;
  padding: 12px;
  border-radius: 8px;
}
</style>