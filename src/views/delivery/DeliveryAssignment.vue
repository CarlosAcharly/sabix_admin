<template>
  <div>
    <!-- Header -->
    <div class="d-flex align-center justify-space-between mb-6">
      <div>
        <h1 class="text-h4 font-weight-bold" style="color: #2d3748;">
          Asignación de Repartidores
        </h1>
        <p class="text-body-1 text-medium-emphasis">
          Busca y asigna repartidores a pedidos listos para entregar
        </p>
      </div>
      <div class="d-flex gap-2">
        <v-btn
          color="#6C3CE1"
          variant="outlined"
          prepend-icon="mdi-refresh"
          @click="clearResults"
          :loading="loading"
        >
          Limpiar
        </v-btn>
      </div>
    </div>

    <!-- Buscador de Repartidores - HU-ASIG-001 -->
    <v-card rounded="lg" class="mb-6">
      <v-card-title class="text-h6 font-weight-bold">
        <v-icon icon="mdi-magnify" class="mr-2" />
        Buscar Repartidores Cercanos
      </v-card-title>
      <v-divider />
      <v-card-text>
        <v-row>
          <v-col cols="12" md="4">
            <v-text-field
              v-model="searchForm.order_id"
              label="ID del Pedido *"
              type="number"
              variant="outlined"
              density="comfortable"
              min="1"
              step="1"
              :rules="[rules.required('El ID del pedido es requerido')]"
              @update:model-value="clearSearchResults"
            />
          </v-col>
          <v-col cols="12" md="8" class="d-flex align-center">
            <v-btn
              color="#6C3CE1"
              block
              @click="searchDeliveryPeople"
              :loading="searching"
            >
              <v-icon start icon="mdi-magnify" />
              Buscar
            </v-btn>
          </v-col>
        </v-row>

        <!-- Radio de búsqueda -->
        <v-row>
          <v-col cols="12" md="6">
            <v-slider
              v-model="searchForm.radius_km"
              label="Radio de búsqueda (km)"
              :min="searchRadiusRange.min"
              :max="searchRadiusRange.max"
              :step="searchRadiusRange.step"
              thumb-label
              :thumb-size="24"
              color="#6C3CE1"
            >
              <template v-slot:append>
                <v-text-field
                  v-model="searchForm.radius_km"
                  type="number"
                  style="width: 70px;"
                  variant="outlined"
                  density="compact"
                  hide-details
                  single-line
                  :min="searchRadiusRange.min"
                  :max="searchRadiusRange.max"
                  :step="searchRadiusRange.step"
                />
              </template>
            </v-slider>
            <div class="text-caption text-medium-emphasis">
              El radio aplica a esta búsqueda de opciones; la asignación automática usa los criterios del servidor.
            </div>
          </v-col>
          <v-col cols="12" md="6">
            <v-slider
              v-model="searchForm.limit"
              label="Límite de resultados"
              :min="searchLimitRange.min"
              :max="searchLimitRange.max"
              :step="searchLimitRange.step"
              thumb-label
              :thumb-size="24"
              color="#6C3CE1"
            >
              <template v-slot:append>
                <v-text-field
                  v-model="searchForm.limit"
                  type="number"
                  style="width: 70px;"
                  variant="outlined"
                  density="compact"
                  hide-details
                  single-line
                  :min="searchLimitRange.min"
                  :max="searchLimitRange.max"
                  :step="searchLimitRange.step"
                />
              </template>
            </v-slider>
          </v-col>
        </v-row>
      </v-card-text>
    </v-card>

    <!-- Resultados de Búsqueda -->
    <v-card v-if="searchResults.length > 0 || searchPerformed" rounded="lg" class="mb-6">
      <v-card-title class="d-flex align-center">
        <span class="text-h6 font-weight-bold">
          Repartidores Disponibles
        </span>
        <v-spacer />
        <v-chip color="success" size="small">
          {{ searchResults.length }} encontrados
        </v-chip>
        <v-chip v-if="orderInfo" color="info" size="small" class="ml-2">
          Pedido #{{ orderInfo.id }}
        </v-chip>
      </v-card-title>
      <v-divider />
      <v-card-text class="pa-0">
        <div v-if="searching" class="text-center pa-8">
          <v-progress-circular indeterminate color="#6C3CE1" />
          <p class="mt-2 text-caption text-medium-emphasis">Buscando repartidores...</p>
        </div>

        <div v-else-if="searchResults.length === 0 && searchPerformed" class="text-center pa-8">
          <v-icon icon="mdi-truck-off" size="48" color="grey-lighten-1" />
          <p class="mt-2 text-medium-emphasis">No se encontraron repartidores disponibles</p>
          <p class="text-caption text-medium-emphasis">
            Amplía el radio de búsqueda o espera a que haya repartidores disponibles
          </p>
        </div>

        <v-table v-else class="delivery-table">
          <thead>
            <tr>
              <th>Repartidor</th>
              <th>Distancia</th>
              <th>Tiempo Estimado</th>
              <th>Teléfono</th>
              <th>Disponibilidad</th>
              <th class="text-center">Acciones</th>
            </tr>
          </thead>
          <tbody>
            <tr v-for="delivery in searchResults" :key="delivery.id">
              <td>
                <div class="d-flex align-center">
                  <v-avatar size="40" color="warning" class="mr-3">
                    <span class="text-white text-subtitle-2 font-weight-bold">
                      {{ getInitials(delivery.full_name) }}
                    </span>
                  </v-avatar>
                  <div>
                    <div class="font-weight-medium">{{ delivery.full_name }}</div>
                    <div class="text-caption text-medium-emphasis">@{{ delivery.username }}</div>
                  </div>
                </div>
              </td>
              <td>
                <v-chip color="primary" size="small">
                  {{ delivery.distance_km }} km
                </v-chip>
              </td>
              <td>
                <v-chip color="info" size="small">
                  {{ delivery.estimated_time }} min
                </v-chip>
              </td>
              <td>
                {{ delivery.phone || 'No especificado' }}
              </td>
              <td>
                <v-chip :color="delivery.is_available ? 'success' : 'error'" size="small">
                  {{ delivery.is_available ? 'Disponible' : 'No disponible' }}
                </v-chip>
              </td>
              <td>
                <div class="d-flex justify-center gap-1">
                  <v-btn
                    color="success"
                    size="small"
                    @click="assignManually(delivery.id)"
                    :loading="assigningIds.includes(delivery.id)"
                  >
                    <v-icon start icon="mdi-check" size="16" />
                    Asignar
                  </v-btn>
                  <v-btn
                    color="info"
                    size="small"
                    variant="text"
                    @click="viewDeliveryPerson(delivery.id)"
                  >
                    <v-icon icon="mdi-eye" size="16" />
                  </v-btn>
                </div>
              </td>
            </tr>
          </tbody>
        </v-table>
      </v-card-text>

      <!-- Acciones adicionales -->
      <v-card-actions v-if="searchPerformed" class="pa-4">
        <v-btn
          color="#6C3CE1"
          variant="outlined"
          prepend-icon="mdi-robot"
          @click="autoAssign"
          :loading="autoAssigning"
        >
          Asignar automáticamente
        </v-btn>
        <v-spacer />
        <v-btn
          variant="text"
          color="#6C3CE1"
          @click="clearResults"
        >
          Limpiar resultados
        </v-btn>
      </v-card-actions>
    </v-card>

    <!-- Historial de Asignaciones - HU-ASIG-005 -->
    <v-card rounded="lg">
      <v-card-title class="d-flex align-center">
        <span class="text-h6 font-weight-bold">
          <v-icon icon="mdi-history" class="mr-2" />
          Historial de Asignaciones
        </span>
        <v-spacer />
        <v-chip color="primary" size="small" class="mr-2">
          Total: {{ pagination.totalItems }}
        </v-chip>
      </v-card-title>
      <v-divider />

      <v-card-text class="pa-0">
        <v-alert
          v-if="assignmentsError && !deliveryStore.loading"
          type="error"
          variant="tonal"
          class="ma-4"
        >
          {{ assignmentsError.message || 'No se pudo cargar el historial.' }}
          <template #append>
            <v-btn variant="text" @click="loadAssignments">Reintentar</v-btn>
          </template>
        </v-alert>

        <div v-else-if="deliveryStore.loading && !searching" class="text-center pa-8">
          <v-progress-circular indeterminate color="#6C3CE1" />
          <p class="mt-2 text-caption text-medium-emphasis">Cargando historial...</p>
        </div>

        <div v-else-if="assignments.length === 0" class="text-center pa-8">
          <v-icon icon="mdi-clipboard-text-off" size="48" color="grey-lighten-1" />
          <p class="mt-2 text-medium-emphasis">No hay asignaciones registradas</p>
        </div>

        <v-table v-else class="delivery-table">
          <thead>
            <tr>
              <th>ID</th>
              <th>Pedido</th>
              <th>Repartidor</th>
              <th>Distancia</th>
              <th>Estado</th>
              <th>Asignado</th>
              <th class="text-center">Acciones</th>
            </tr>
          </thead>
          <tbody>
            <tr v-for="assignment in assignments" :key="assignment.id">
              <td class="font-weight-bold">#{{ assignment.id }}</td>
              <td>#{{ assignment.order_id }}</td>
              <td>{{ assignment.delivery_person_name || 'N/A' }}</td>
              <td>{{ assignment.distance_km }} km</td>
              <td>
                <v-chip :color="getStatusColor(assignment.status)" size="small" class="status-badge">
                  {{ getStatusLabel(assignment.status) }}
                </v-chip>
              </td>
              <td>{{ formatDate(assignment.assigned_at) }}</td>
              <td>
                <div class="d-flex justify-center gap-1">
                  <v-btn
                    icon
                    variant="text"
                    size="small"
                    color="#6C3CE1"
                    @click="viewOrder(assignment.order_id)"
                    title="Ver pedido"
                  >
                    <v-icon icon="mdi-eye" size="20" />
                  </v-btn>
                </div>
              </td>
            </tr>
          </tbody>
        </v-table>
      </v-card-text>

      <!-- Paginación -->
      <v-divider v-if="!assignmentsError && assignments.length > 0" />
      <v-card-text
        v-if="!assignmentsError && assignments.length > 0"
        class="d-flex align-center justify-space-between flex-wrap gap-2"
      >
        <span class="text-caption text-medium-emphasis">
          Mostrando {{ assignments.length }} de {{ pagination.totalItems }} asignaciones
        </span>
        <v-pagination
          v-model="currentPage"
          :length="pagination.totalPages"
          :total-visible="7"
          @update:model-value="changePage"
          color="#6C3CE1"
        />
      </v-card-text>
    </v-card>

  </div>
</template>

<script setup>
import { ref, reactive, onMounted, computed } from 'vue'
import { useRouter } from 'vue-router'
import { useDeliveryStore } from '@/stores/delivery'
import { useToast } from 'vue-toastification'

const router = useRouter()
const deliveryStore = useDeliveryStore()
const toast = useToast()

// Estado
const currentPage = ref(1)
const searching = ref(false)
const assigningIds = ref([])
const autoAssigning = ref(false)
const searchPerformed = ref(false)
const searchedOrderId = ref(null)
const orderInfo = ref(null)
const assignmentsError = ref(null)

// Formulario de búsqueda
const searchForm = reactive({
  order_id: '',
  radius_km: 5,
  limit: 5,
})

const searchRadiusRange = { min: 1, max: 20, step: 0.5 }
const searchLimitRange = { min: 1, max: 10, step: 1 }

// Reglas de validación
const rules = {
  required: (message) => (v) => !!v || message,
}

// Computed
const searchResults = computed(() => deliveryStore.availableDeliveryPeople)
const assignments = computed(() => deliveryStore.assignments)
const pagination = computed(() => deliveryStore.pagination)
const loading = computed(() => deliveryStore.loading)

// Métodos de utilidad
const getInitials = (name) => {
  if (!name) return 'U'
  return name.split(' ').map(n => n.charAt(0)).join('').toUpperCase().slice(0, 2)
}

const getStatusColor = (status) => {
  const colors = {
    pending: 'warning',
    accepted: 'success',
    rejected: 'error',
    expired: 'grey',
  }
  return colors[status] || 'grey'
}

const getStatusLabel = (status) => {
  const labels = {
    pending: 'Pendiente',
    accepted: 'Aceptado',
    rejected: 'Rechazado',
    expired: 'Expirado',
  }
  return labels[status] || status
}

const formatDate = (date) => {
  if (!date) return '-'
  return new Date(date).toLocaleDateString('es-ES', {
    day: '2-digit',
    month: '2-digit',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  })
}

// Acciones de búsqueda y asignación - HU-ASIG-001
const searchDeliveryPeople = async () => {
  const orderId = Number(searchForm.order_id)
  const radiusKm = Number(searchForm.radius_km)
  const limit = Number(searchForm.limit)

  if (!Number.isInteger(orderId) || orderId < 1) {
    toast.error('Ingresa un ID de pedido válido')
    return
  }
  if (
    !Number.isFinite(radiusKm) ||
    radiusKm < searchRadiusRange.min ||
    radiusKm > searchRadiusRange.max ||
    (radiusKm - searchRadiusRange.min) % searchRadiusRange.step !== 0
  ) {
    toast.error(`El radio debe estar entre ${searchRadiusRange.min} y ${searchRadiusRange.max} km, en pasos de ${searchRadiusRange.step} km`)
    return
  }
  if (
    !Number.isInteger(limit) ||
    limit < searchLimitRange.min ||
    limit > searchLimitRange.max
  ) {
    toast.error(`El límite debe ser un entero entre ${searchLimitRange.min} y ${searchLimitRange.max}`)
    return
  }

  searching.value = true
  searchPerformed.value = true

  try {
    const data = {
      order_id: orderId,
      radius_km: radiusKm,
      limit,
    }

    const result = await deliveryStore.findNearestDeliveryPeople(data)
    if (result.success) {
      searchedOrderId.value = orderId
      orderInfo.value = result.order
      if (result.count === 0) {
        toast.info('No se encontraron repartidores disponibles en el radio especificado')
      } else {
        toast.success(`Se encontraron ${result.count} repartidores disponibles`)
      }
    } else {
      clearSearchResults()
    }
  } catch (error) {
    console.error('Error en búsqueda:', error)
  } finally {
    searching.value = false
  }
}

// Asignar manualmente - HU-ASIG-002
const assignManually = async (deliveryPersonId) => {
  if (!searchedOrderId.value) return

  assigningIds.value.push(deliveryPersonId)
  try {
    const data = {
      order_id: searchedOrderId.value,
      delivery_person_id: deliveryPersonId,
    }

    const result = await deliveryStore.assignManually(data)
    if (result.success) {
      // Limpiar resultados y recargar historial
      clearResults()
      await loadAssignments()
    }
  } catch (error) {
    console.error('Error en asignación:', error)
  } finally {
    assigningIds.value = assigningIds.value.filter(id => id !== deliveryPersonId)
  }
}

// Asignación automática - HU-ASIG-003
const autoAssign = async () => {
  if (!searchedOrderId.value) {
    toast.error('Busca repartidores para un pedido antes de asignar')
    return
  }

  autoAssigning.value = true
  try {
    const data = { order_id: searchedOrderId.value }

    const result = await deliveryStore.assignAutomatically(data)
    if (result.success) {
      clearResults()
      await loadAssignments()
    }
  } catch (error) {
    console.error('Error en asignación automática:', error)
  } finally {
    autoAssigning.value = false
  }
}

// Ver pedido relacionado
const viewOrder = (id) => {
  router.push(`/orders/${id}`)
}

const viewDeliveryPerson = (id) => {
  router.push(`/users/${id}`)
}

// Cargar historial de asignaciones - HU-ASIG-005
const loadAssignments = async () => {
  const result = await deliveryStore.fetchAssignments(currentPage.value)
  assignmentsError.value = result.success ? null : result.error
}

// Cambiar página
const changePage = (page) => {
  currentPage.value = page
  loadAssignments()
}

// Limpiar resultados de búsqueda
const clearSearchResults = () => {
  deliveryStore.availableDeliveryPeople = []
  orderInfo.value = null
  searchPerformed.value = false
  searchedOrderId.value = null
}

const clearResults = () => {
  clearSearchResults()
  searchForm.order_id = ''
}

onMounted(() => {
  loadAssignments()
})
</script>

<style scoped>
.delivery-table {
  width: 100%;
}

.delivery-table th {
  background: #f8f9fa;
  color: #4a5568;
  font-weight: 600;
  font-size: 0.75rem;
  text-transform: uppercase;
  letter-spacing: 0.5px;
  padding: 12px 16px !important;
}

.delivery-table td {
  padding: 12px 16px !important;
}

.gap-1 {
  gap: 4px;
}
.gap-2 {
  gap: 8px;
}

.status-badge {
  font-weight: 500;
  letter-spacing: 0.3px;
}

/* Card hover effect */
.card-hover {
  transition: transform 0.2s, box-shadow 0.2s;
}

.card-hover:hover {
  transform: translateY(-4px);
  box-shadow: 0 8px 25px rgba(0,0,0,0.15) !important;
}
</style>