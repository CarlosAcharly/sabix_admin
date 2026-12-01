<template>
  <div>
    <!-- Header -->
    <div class="d-flex align-center justify-space-between mb-6">
      <div>
        <h1 class="text-h4 font-weight-bold" style="color: #2d3748;">Pedidos</h1>
        <p class="text-body-1 text-medium-emphasis">
          Gestiona todos los pedidos del sistema
        </p>
      </div>
      <div class="d-flex gap-2">
        <v-btn
          color="#6C3CE1"
          variant="outlined"
          prepend-icon="mdi-refresh"
          @click="loadOrders"
          :loading="ordersStore.loading"
        >
          Actualizar
        </v-btn>
      </div>
    </div>

    <!-- Resumen de Métricas -->
    <v-row class="mb-6">
      <v-col cols="6" sm="4" md="2" v-for="metric in metrics" :key="metric.key">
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
          <v-col cols="12" sm="6" md="3">
            <v-text-field
              v-model="filters.search"
              label="Buscar"
              prepend-inner-icon="mdi-magnify"
              variant="outlined"
              density="compact"
              clearable
              placeholder="ID, cliente, restaurante..."
              @update:model-value="applyFilters"
            />
          </v-col>
          <v-col cols="12" sm="6" md="3">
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
          <v-col cols="12" sm="6" md="3">
            <v-text-field
              v-model="filters.date_from"
              label="Fecha Desde"
              type="date"
              variant="outlined"
              density="compact"
              @update:model-value="applyFilters"
            />
          </v-col>
          <v-col cols="12" sm="6" md="3">
            <v-text-field
              v-model="filters.date_to"
              label="Fecha Hasta"
              type="date"
              variant="outlined"
              density="compact"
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

    <!-- Tabla de Pedidos -->
    <v-card rounded="lg">
      <v-card-text class="pa-0">
        <v-table class="orders-table">
          <thead>
            <tr>
              <th>ID</th>
              <th>Cliente</th>
              <th>Restaurante</th>
              <th>Total</th>
              <th>Estado</th>
              <th>Repartidor</th>
              <th>Fecha</th>
              <th class="text-center">Acciones</th>
            </tr>
          </thead>
          <tbody>
            <tr v-if="ordersStore.loading">
              <td colspan="8" class="text-center pa-8">
                <v-progress-circular indeterminate color="#6C3CE1" />
                <p class="mt-2 text-caption text-medium-emphasis">Cargando pedidos...</p>
              </td>
            </tr>
            <tr v-else-if="ordersStore.orders.length === 0">
              <td colspan="8" class="text-center pa-8">
                <v-icon icon="mdi-cart-off" size="48" color="grey-lighten-1" />
                <p class="mt-2 text-medium-emphasis">No se encontraron pedidos</p>
                <v-btn color="#6C3CE1" variant="text" @click="loadOrders">Recargar</v-btn>
              </td>
            </tr>
            <tr v-for="order in ordersStore.orders" :key="order.id">
              <td class="font-weight-bold">#{{ order.id }}</td>
              <td>
                <div class="font-weight-medium">{{ order.client_name || 'Cliente' }}</div>
                <div class="text-caption text-medium-emphasis">{{ order.client_phone || '' }}</div>
              </td>
              <td>{{ order.restaurant_name || 'Restaurante' }}</td>
              <td class="font-weight-medium">{{ formatPrice(order.total) }}</td>
              <td>
                <v-chip :color="getStatusColor(order.status)" size="small" class="status-badge">
                  {{ getStatusLabel(order.status) }}
                </v-chip>
                <div v-if="order.time_elapsed" class="text-caption text-medium-emphasis mt-1">
                  {{ order.time_elapsed }}
                </div>
              </td>
              <td>
                <span v-if="order.delivery_person_name">{{ order.delivery_person_name }}</span>
                <span v-else class="text-medium-emphasis text-caption">Sin asignar</span>
              </td>
              <td>
                <div class="text-caption">{{ formatDate(order.created_at) }}</div>
              </td>
              <td>
                <div class="d-flex justify-center gap-1">
                  <v-btn
                    icon
                    variant="text"
                    size="small"
                    color="#6C3CE1"
                    @click="viewOrder(order.id)"
                    title="Ver detalle"
                  >
                    <v-icon icon="mdi-eye" size="20" />
                  </v-btn>
                  <v-btn
                    icon
                    variant="text"
                    size="small"
                    color="#6C3CE1"
                    @click="editOrder(order)"
                    title="Editar"
                  >
                    <v-icon icon="mdi-pencil" size="20" />
                  </v-btn>
                </div>
              </td>
            </tr>
          </tbody>
        </v-table>
      </v-card-text>

      <!-- Paginación -->
      <v-divider />
      <v-card-text class="d-flex align-center justify-space-between flex-wrap gap-2">
        <span class="text-caption text-medium-emphasis">
          Mostrando {{ ordersStore.orders.length }} de {{ ordersStore.pagination.totalItems }} pedidos
        </span>
        <v-pagination
          v-model="currentPage"
          :length="ordersStore.pagination.totalPages"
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
import { useOrdersStore } from '@/stores/orders'
import { useToast } from 'vue-toastification'

const router = useRouter()
const ordersStore = useOrdersStore()
const toast = useToast()

const currentPage = ref(1)

const filters = reactive({
  search: '',
  status: '',
  date_from: '',
  date_to: '',
})

const statusOptions = [
  { title: 'Todos', value: '' },
  { title: 'Pendiente', value: 'pending' },
  { title: 'Confirmado', value: 'confirmed' },
  { title: 'Preparando', value: 'preparing' },
  { title: 'Listo', value: 'ready' },
  { title: 'En Camino', value: 'in_delivery' },
  { title: 'Entregado', value: 'delivered' },
  { title: 'Cancelado', value: 'cancelled' },
  { title: 'Rechazado', value: 'rejected' },
]

const metrics = computed(() => {
  const stats = ordersStore.stats
  return [
    { key: 'total', label: 'Total Pedidos', value: stats.total_orders || 0, color: '#6C3CE1' },
    { key: 'pending', label: 'Pendientes', value: stats.pending_orders || 0, color: '#FFC107' },
    { key: 'in_progress', label: 'En Progreso', value: stats.in_progress_orders || 0, color: '#2196F3' },
    { key: 'delivered', label: 'Entregados', value: stats.delivered_orders || 0, color: '#4CAF50' },
    { key: 'cancelled', label: 'Cancelados', value: stats.cancelled_orders || 0, color: '#F44336' },
    { key: 'revenue', label: 'Ingresos', value: formatPrice(stats.total_revenue || 0), color: '#2d3748' },
  ]
})

const getStatusColor = (status) => {
  const colors = {
    pending: 'warning',
    confirmed: 'info',
    preparing: 'info',
    ready: 'success',
    in_delivery: 'primary',
    delivered: 'success',
    cancelled: 'error',
    rejected: 'error',
  }
  return colors[status] || 'grey'
}

const getStatusLabel = (status) => {
  const labels = {
    pending: 'Pendiente',
    confirmed: 'Confirmado',
    preparing: 'Preparando',
    ready: 'Listo',
    in_delivery: 'En Camino',
    delivered: 'Entregado',
    cancelled: 'Cancelado',
    rejected: 'Rechazado',
  }
  return labels[status] || status
}

const formatPrice = (price) => {
  return new Intl.NumberFormat('es-MX', {
    style: 'currency',
    currency: 'MXN',
  }).format(price || 0)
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

const loadOrders = async () => {
  await ordersStore.fetchAdminOrders(currentPage.value)
}

const loadStats = async () => {
  await ordersStore.fetchAdminStats()
}

const applyFilters = () => {
  ordersStore.setFilters(filters)
  currentPage.value = 1
  loadOrders()
}

const clearFilters = () => {
  ordersStore.clearFilters()
  filters.search = ''
  filters.status = ''
  filters.date_from = ''
  filters.date_to = ''
  currentPage.value = 1
  loadOrders()
}

const changePage = (page) => {
  currentPage.value = page
  loadOrders()
}

const viewOrder = (id) => {
  router.push(`/orders/${id}`)
}

const editOrder = (order) => {
  router.push(`/orders/${order.id}/edit`)
}

onMounted(() => {
  loadStats()
  loadOrders()
})
</script>

<style scoped>
.orders-table {
  width: 100%;
}

.orders-table th {
  background: #f8f9fa;
  color: #4a5568;
  font-weight: 600;
  font-size: 0.75rem;
  text-transform: uppercase;
  letter-spacing: 0.5px;
  padding: 12px 16px !important;
}

.orders-table td {
  padding: 12px 16px !important;
}

.gap-1 {
  gap: 4px;
}
.gap-2 {
  gap: 8px;
}

.card-hover {
  transition: transform 0.2s, box-shadow 0.2s;
}
.card-hover:hover {
  transform: translateY(-2px);
  box-shadow: 0 4px 12px rgba(0,0,0,0.1) !important;
}

.status-badge {
  font-weight: 500;
  letter-spacing: 0.3px;
}
</style>