<template>
  <div>
    <!-- Header -->
    <div class="d-flex align-center justify-space-between mb-6">
      <div>
        <h1 class="text-h4 font-weight-bold" style="color: #2d3748;">Soporte</h1>
        <p class="text-body-1 text-medium-emphasis">
          Gestiona las solicitudes de soporte del sistema
        </p>
      </div>
      <v-btn
        color="#6C3CE1"
        variant="outlined"
        prepend-icon="mdi-refresh"
        @click="loadSupportRequests"
        :loading="chatStore.supportLoading"
      >
        Actualizar
      </v-btn>
    </div>

    <!-- Métricas -->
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
            <v-select
              v-model="filters.status"
              label="Estado"
              :items="statusOptions"
              variant="outlined"
              density="compact"
              clearable
              @update:model-value="applyFilters"
            />
          </v-col>
          <v-col cols="12" sm="6" md="4">
            <v-select
              v-model="filters.priority"
              label="Prioridad"
              :items="priorityOptions"
              variant="outlined"
              density="compact"
              clearable
              @update:model-value="applyFilters"
            />
          </v-col>
          <v-col cols="12" md="4" class="d-flex align-center justify-end">
            <v-btn
              variant="text"
              color="#6C3CE1"
              @click="clearFilters"
              prepend-icon="mdi-close-circle"
            >
              Limpiar
            </v-btn>
          </v-col>
        </v-row>
      </v-card-text>
    </v-card>

    <!-- Lista de solicitudes -->
    <v-card rounded="lg">
      <v-card-text class="pa-0">
        <v-table class="support-table">
          <thead>
            <tr>
              <th>ID</th>
              <th>Pedido</th>
              <th>Solicitante</th>
              <th>Motivo</th>
              <th>Prioridad</th>
              <th>Estado</th>
              <th>Asignado</th>
              <th class="text-center">Acciones</th>
            </tr>
          </thead>
          <tbody>
            <tr v-if="chatStore.supportLoading">
              <td colspan="8" class="text-center pa-8">
                <v-progress-circular indeterminate color="#6C3CE1" />
              </td>
            </tr>
            <tr v-else-if="chatStore.supportRequests.length === 0">
              <td colspan="8" class="text-center pa-8">
                <v-icon icon="mdi-headset" size="48" color="grey-lighten-1" />
                <p class="mt-2 text-medium-emphasis">No hay solicitudes de soporte</p>
              </td>
            </tr>
            <tr v-for="request in chatStore.supportRequests" :key="request.id">
              <td class="font-weight-bold">#{{ request.id }}</td>
              <td>
                <div class="font-weight-medium">#{{ request.order_id }}</div>
              </td>
              <td>
                <div class="font-weight-medium">{{ request.requested_by_name }}</div>
              </td>
              <td>
                <div class="text-body-2" style="max-width: 250px;">
                  {{ request.reason }}
                </div>
              </td>
              <td>
                <v-chip :color="getPriorityColor(request.priority)" size="small" class="status-badge">
                  {{ request.priority_display }}
                </v-chip>
              </td>
              <td>
                <v-chip :color="getStatusColor(request.status)" size="small" class="status-badge">
                  {{ request.status_display }}
                </v-chip>
              </td>
              <td>
                <span v-if="request.assigned_to_name">{{ request.assigned_to_name }}</span>
                <v-btn
                  v-else
                  color="success"
                  size="small"
                  @click="assignToMe(request)"
                >
                  Asignarme
                </v-btn>
              </td>
              <td>
                <div class="d-flex justify-center gap-1">
                  <v-btn
                    icon
                    variant="text"
                    size="small"
                    color="#6C3CE1"
                    @click="viewRequest(request.id)"
                    title="Ver detalle"
                  >
                    <v-icon icon="mdi-eye" size="20" />
                  </v-btn>
                  <v-btn
                    v-if="request.assigned_to === authStore.user?.id && ['pending', 'in_progress'].includes(request.status)"
                    icon
                    variant="text"
                    size="small"
                    color="primary"
                    @click="openChat(request.conversation)"
                    title="Abrir chat"
                  >
                    <v-icon icon="mdi-message-text" size="20" />
                  </v-btn>
                </div>
              </td>
            </tr>
          </tbody>
        </v-table>
      </v-card-text>
    </v-card>
  </div>
</template>

<script setup>
import { ref, reactive, onMounted, computed } from 'vue'
import { useRouter } from 'vue-router'
import { useChatStore } from '@/stores/chat'
import { useAuthStore } from '@/stores/auth'
import { useToast } from 'vue-toastification'

const router = useRouter()
const chatStore = useChatStore()
const authStore = useAuthStore()
const toast = useToast()

const filters = reactive({
  status: '',
  priority: '',
})

const statusOptions = [
  { title: 'Todos', value: '' },
  { title: 'Pendiente', value: 'pending' },
  { title: 'En Progreso', value: 'in_progress' },
  { title: 'Resuelto', value: 'resolved' },
  { title: 'Cerrado', value: 'closed' },
]

const priorityOptions = [
  { title: 'Todas', value: '' },
  { title: 'Baja', value: 'low' },
  { title: 'Media', value: 'medium' },
  { title: 'Alta', value: 'high' },
  { title: 'Urgente', value: 'urgent' },
]

const metrics = computed(() => {
  const requests = chatStore.supportRequests
  return [
    { key: 'total', label: 'Total', value: requests.length, color: '#6C3CE1' },
    { key: 'pending', label: 'Pendientes', value: requests.filter(r => r.status === 'pending').length, color: '#FFC107' },
    { key: 'in_progress', label: 'En Progreso', value: requests.filter(r => r.status === 'in_progress').length, color: '#2196F3' },
    { key: 'resolved', label: 'Resueltas', value: requests.filter(r => r.status === 'resolved').length, color: '#4CAF50' },
  ]
})

const getPriorityColor = (priority) => {
  const colors = {
    low: 'grey',
    medium: 'info',
    high: 'warning',
    urgent: 'error',
  }
  return colors[priority] || 'grey'
}

const getStatusColor = (status) => {
  const colors = {
    pending: 'warning',
    in_progress: 'info',
    resolved: 'success',
    closed: 'grey',
  }
  return colors[status] || 'grey'
}

const loadSupportRequests = async () => {
  await chatStore.fetchSupportRequests(filters)
}

const applyFilters = () => {
  loadSupportRequests()
}

const clearFilters = () => {
  filters.status = ''
  filters.priority = ''
  loadSupportRequests()
}

const assignToMe = async (request) => {
  const result = await chatStore.updateSupportRequest(request.id, {
    status: 'in_progress',
    assigned_to: authStore.user.id,
  })
  if (result.success) {
    await loadSupportRequests()
  }
}

const viewRequest = (id) => {
  router.push(`/chat/support/${id}`)
}

const openChat = (conversationId) => {
  router.push(`/chat/${conversationId}`)
}

onMounted(() => {
  loadSupportRequests()
})
</script>

<style scoped>
.support-table {
  width: 100%;
}

.support-table th {
  background: #f8f9fa;
  color: #4a5568;
  font-weight: 600;
  font-size: 0.75rem;
  text-transform: uppercase;
  letter-spacing: 0.5px;
  padding: 12px 16px !important;
}

.support-table td {
  padding: 12px 16px !important;
}

.card-hover {
  transition: transform 0.2s, box-shadow 0.2s;
}

.card-hover:hover {
  transform: translateY(-2px);
  box-shadow: 0 4px 12px rgba(0,0,0,0.1) !important;
}

.gap-1 {
  gap: 4px;
}

.status-badge {
  font-weight: 500;
  letter-spacing: 0.3px;
}
</style>