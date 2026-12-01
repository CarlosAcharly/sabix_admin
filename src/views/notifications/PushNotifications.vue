<template>
  <div>
    <!-- Header -->
    <div class="d-flex align-center justify-space-between mb-6">
      <div>
        <h1 class="text-h4 font-weight-bold" style="color: #2d3748;">
          Notificaciones Push
        </h1>
        <p class="text-body-1 text-medium-emphasis">
          Gestiona las notificaciones push del sistema
        </p>
      </div>
      <div class="d-flex gap-2">
        <v-btn
          color="#6C3CE1"
          variant="outlined"
          prepend-icon="mdi-refresh"
          @click="loadData"
          :loading="loading"
        >
          Actualizar
        </v-btn>
        <v-btn
          color="#6C3CE1"
          prepend-icon="mdi-send"
          @click="openBroadcastDialog"
        >
          Enviar Notificación Masiva
        </v-btn>
      </div>
    </div>

    <!-- Estadísticas - HU-PUSH-011 -->
    <v-row class="mb-6">
      <v-col cols="6" sm="4" md="3" v-for="stat in pushMetrics" :key="stat.key">
        <v-card rounded="lg" class="card-hover">
          <v-card-text class="text-center pa-3">
            <div class="text-caption text-medium-emphasis">{{ stat.label }}</div>
            <div class="text-h5 font-weight-bold" :style="{ color: stat.color }">
              {{ stat.value }}
            </div>
          </v-card-text>
        </v-card>
      </v-col>
    </v-row>

    <!-- Estadísticas detalladas -->
    <v-row>
      <!-- Distribución por tipo de usuario -->
      <v-col cols="12" md="6">
        <v-card rounded="lg">
          <v-card-title class="text-h6 font-weight-bold">
            Distribución por Tipo de Usuario
          </v-card-title>
          <v-divider />
          <v-card-text>
            <v-table>
              <thead>
                <tr>
                  <th>Tipo</th>
                  <th class="text-center">Enviadas</th>
                  <th class="text-center">Entregadas</th>
                  <th class="text-center">Leídas</th>
                </tr>
              </thead>
              <tbody>
                <tr v-for="item in pushStats.by_user_type" :key="item.user_type">
                  <td>{{ getUserTypeLabel(item.user_type) }}</td>
                  <td class="text-center">{{ item.sent }}</td>
                  <td class="text-center">{{ item.delivered }}</td>
                  <td class="text-center">{{ item.read }}</td>
                </tr>
              </tbody>
            </v-table>
          </v-card-text>
        </v-card>
      </v-col>

      <!-- Estadísticas de dispositivos -->
      <v-col cols="12" md="6">
        <v-card rounded="lg">
          <v-card-title class="text-h6 font-weight-bold">
            Dispositivos Registrados
          </v-card-title>
          <v-divider />
          <v-card-text>
            <v-row>
              <v-col cols="6">
                <div class="text-center pa-3">
                  <div class="text-h3 font-weight-bold" style="color: #4CAF50;">
                    {{ pushStats.tokens_status?.active_tokens || 0 }}
                  </div>
                  <div class="text-caption text-medium-emphasis">Activos</div>
                </div>
              </v-col>
              <v-col cols="6">
                <div class="text-center pa-3">
                  <div class="text-h3 font-weight-bold" style="color: #FF6B6B;">
                    {{ pushStats.tokens_status?.inactive_tokens || 0 }}
                  </div>
                  <div class="text-caption text-medium-emphasis">Inactivos</div>
                </div>
              </v-col>
              <v-col cols="12">
                <v-divider />
                <div class="d-flex justify-space-around pa-3">
                  <div>
                    <v-icon icon="mdi-android" color="#3DDC84" size="32" />
                    <div class="text-h6">{{ pushStats.devices?.android || 0 }}</div>
                    <div class="text-caption">Android</div>
                  </div>
                  <div>
                    <v-icon icon="mdi-apple" color="#555555" size="32" />
                    <div class="text-h6">{{ pushStats.devices?.ios || 0 }}</div>
                    <div class="text-caption">iOS</div>
                  </div>
                  <div>
                    <v-icon icon="mdi-web" color="#6C3CE1" size="32" />
                    <div class="text-h6">{{ pushStats.devices?.web || 0 }}</div>
                    <div class="text-caption">Web</div>
                  </div>
                </div>
              </v-col>
            </v-row>
          </v-card-text>
        </v-card>
      </v-col>
    </v-row>

    <!-- Top Notificaciones -->
    <v-row class="mt-4">
      <v-col cols="12">
        <v-card rounded="lg">
          <v-card-title class="text-h6 font-weight-bold">
            Top Notificaciones
          </v-card-title>
          <v-divider />
          <v-card-text>
            <v-table>
              <thead>
                <tr>
                  <th>Tipo</th>
                  <th class="text-center">Enviadas</th>
                  <th class="text-center">Tasa de Lectura</th>
                </tr>
              </thead>
              <tbody>
                <tr v-for="item in pushStats.top_notifications" :key="item.type">
                  <td>{{ getNotificationTypeLabel(item.type) }}</td>
                  <td class="text-center">{{ item.count }}</td>
                  <td class="text-center">
                    <v-progress-linear
                      :model-value="parseFloat(item.read_rate)"
                      height="20"
                      rounded
                      :color="item.read_rate > 70 ? 'success' : item.read_rate > 40 ? 'warning' : 'error'"
                    >
                      <template v-slot:default>
                        <span class="text-white text-caption font-weight-bold">
                          {{ item.read_rate }}%
                        </span>
                      </template>
                    </v-progress-linear>
                  </td>
                </tr>
              </tbody>
            </v-table>
          </v-card-text>
        </v-card>
      </v-col>
    </v-row>

    <!-- Diálogo de Enviar Notificación Masiva - HU-PUSH-010 -->
    <v-dialog v-model="broadcastDialog" max-width="600">
      <v-card rounded="lg">
        <v-card-title class="pa-4">
          <span class="text-h6">Enviar Notificación Masiva</span>
          <v-spacer />
          <v-btn icon variant="text" @click="broadcastDialog = false">
            <v-icon icon="mdi-close" />
          </v-btn>
        </v-card-title>
        <v-divider />
        <v-card-text class="pa-4">
          <v-form ref="broadcastFormRef" @submit.prevent="sendBroadcast">
            <v-select
              v-model="broadcastData.user_filter"
              label="Destinatarios"
              :items="filterOptions"
              variant="outlined"
              density="comfortable"
              :rules="[rules.required('Selecciona un grupo')]"
            />
            
            <v-text-field
              v-model="broadcastData.title"
              label="Título *"
              variant="outlined"
              density="comfortable"
              :rules="[rules.required('El título es requerido')]"
            />
            
            <v-textarea
              v-model="broadcastData.message"
              label="Mensaje *"
              rows="4"
              variant="outlined"
              density="comfortable"
              :rules="[rules.required('El mensaje es requerido')]"
            />
            
            <v-select
              v-model="broadcastData.type"
              label="Tipo de Notificación"
              :items="typeOptions"
              variant="outlined"
              density="comfortable"
            />
            
            <v-select
              v-model="broadcastData.priority"
              label="Prioridad"
              :items="priorityOptions"
              variant="outlined"
              density="comfortable"
            />
            
            <v-text-field
              v-model="broadcastData.data"
              label="Datos Adicionales (JSON)"
              variant="outlined"
              density="comfortable"
              placeholder='{"discount": "10%", "code": "DESCUENTO10"}'
              hint="Formato JSON válido"
              persistent-hint
            />

            <v-alert type="info" variant="tonal" class="mt-2" density="compact">
              <div class="text-caption">
                <strong>Grupos disponibles:</strong>
                <ul class="mt-1">
                  <li><strong>Todos</strong> - Todos los usuarios activos</li>
                  <li><strong>Clientes</strong> - Solo usuarios tipo cliente</li>
                  <li><strong>Restaurantes</strong> - Solo usuarios tipo restaurante</li>
                  <li><strong>Repartidores</strong> - Solo usuarios tipo repartidor</li>
                  <li><strong>Administradores</strong> - Solo usuarios tipo admin</li>
                </ul>
              </div>
            </v-alert>
          </v-form>
        </v-card-text>
        <v-card-actions class="pa-4">
          <v-spacer />
          <v-btn variant="text" @click="broadcastDialog = false">Cancelar</v-btn>
          <v-btn color="#6C3CE1" @click="sendBroadcast" :loading="sending">
            <v-icon start icon="mdi-send" />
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
import { useNotificationsStore } from '@/stores/notifications'
import { useToast } from 'vue-toastification'

const notificationsStore = useNotificationsStore()
const toast = useToast()

// Estado
const broadcastDialog = ref(false)
const sending = ref(false)
const loading = ref(false)
const broadcastFormRef = ref(null)
const confirmDialog = ref(false)
const confirmLoading = ref(false)
const confirmMessage = ref('')
const confirmActionFn = ref(null)

// Datos del broadcast
const broadcastData = reactive({
  user_filter: 'all',
  title: '',
  message: '',
  type: 'system',
  priority: 'normal',
  data: '{}'
})

// Opciones
const filterOptions = [
  { title: '👥 Todos los usuarios', value: 'all' },
  { title: '👤 Solo clientes', value: 'clients' },
  { title: '🏪 Solo restaurantes', value: 'restaurants' },
  { title: '🚚 Solo repartidores', value: 'deliveries' },
  { title: '🛡️ Solo administradores', value: 'admins' }
]

const typeOptions = [
  { title: 'Sistema', value: 'system' },
  { title: 'Promoción', value: 'promotion' },
  { title: 'Pedido', value: 'order' },
  { title: 'Información', value: 'info' }
]

const priorityOptions = [
  { title: 'Normal', value: 'normal' },
  { title: 'Alta', value: 'high' }
]

const rules = {
  required: (message) => (v) => !!v || message
}

// Computed
const pushStats = computed(() => notificationsStore.pushStats)

const pushMetrics = computed(() => {
  const stats = pushStats.value.summary || {}
  return [
    { key: 'sent', label: 'Total Enviadas', value: stats.total_push_sent || 0, color: '#6C3CE1' },
    { key: 'delivered', label: 'Entregadas', value: stats.total_delivered || 0, color: '#4CAF50' },
    { key: 'rate', label: 'Tasa de Entrega', value: stats.delivery_rate || '0%', color: '#2196F3' },
    { key: 'read_rate', label: 'Tasa de Lectura', value: stats.read_rate || '0%', color: '#FF9800' }
  ]
})

// Métodos
const getUserTypeLabel = (type) => {
  const labels = {
    clients: 'Clientes',
    restaurants: 'Restaurantes',
    delivery: 'Repartidores',
    admins: 'Administradores'
  }
  return labels[type] || type
}

const getNotificationTypeLabel = (type) => {
  const labels = {
    order_confirmed: 'Pedido Confirmado',
    order_in_delivery: 'Pedido en Camino',
    promotion: 'Promoción',
    system: 'Sistema',
    order_new: 'Nuevo Pedido'
  }
  return labels[type] || type
}

const loadData = async () => {
  loading.value = true
  try {
    // ✅ Solo cargar estadísticas push y dispositivos FCM
    // fetchBroadcastHistory eliminado porque el endpoint no existe (404)
    await Promise.all([
      notificationsStore.fetchPushStats(),
      notificationsStore.fetchFCMDevices()
    ])
  } catch (error) {
    console.error('Error al cargar datos:', error)
  } finally {
    loading.value = false
  }
}

const openBroadcastDialog = () => {
  resetBroadcastForm()
  broadcastDialog.value = true
}

const resetBroadcastForm = () => {
  Object.assign(broadcastData, {
    user_filter: 'all',
    title: '',
    message: '',
    type: 'system',
    priority: 'normal',
    data: '{}'
  })
}

const sendBroadcast = async () => {
  const { valid } = await broadcastFormRef.value.validate()
  if (!valid) return

  sending.value = true
  try {
    const data = {
      title: broadcastData.title.trim(),
      message: broadcastData.message.trim(),
      type: broadcastData.type,
      user_filter: broadcastData.user_filter,
      priority: broadcastData.priority,
      data: broadcastData.data ? JSON.parse(broadcastData.data) : {}
    }

    const result = await notificationsStore.broadcastPushNotification(data)
    if (result.success) {
      broadcastDialog.value = false
      await loadData()
      toast.success('Notificación enviada correctamente')
    }
  } catch (error) {
    console.error('Error al enviar:', error)
    toast.error('Error al enviar la notificación')
  } finally {
    sending.value = false
  }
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

onMounted(() => {
  loadData()
})
</script>

<style scoped>
.card-hover {
  transition: transform 0.2s, box-shadow 0.2s;
}
.card-hover:hover {
  transform: translateY(-2px);
  box-shadow: 0 4px 12px rgba(0,0,0,0.1) !important;
}

ul {
  padding-left: 20px;
  margin-bottom: 0;
}
</style>