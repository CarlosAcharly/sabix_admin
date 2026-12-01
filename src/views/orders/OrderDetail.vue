<template>
  <div>
    <!-- Header -->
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
          Pedido #{{ order?.id || '...' }}
        </h1>
        <p class="text-body-1 text-medium-emphasis">
          Detalle completo del pedido
        </p>
      </div>
      <v-spacer />
      <v-chip :color="getStatusColor(order?.status)" size="large" class="status-badge">
        {{ getStatusLabel(order?.status) }}
      </v-chip>
    </div>

    <!-- Cargando -->
    <v-row v-if="loading">
      <v-col cols="12" class="text-center pa-8">
        <v-progress-circular indeterminate color="#6C3CE1" size="64" />
        <p class="mt-4 text-medium-emphasis">Cargando información del pedido...</p>
      </v-col>
    </v-row>

    <!-- Error -->
    <v-row v-else-if="error">
      <v-col cols="12">
        <v-alert type="error" variant="tonal" class="rounded-lg">
          <div class="d-flex align-center">
            <v-icon icon="mdi-alert-circle" size="32" class="mr-3" />
            <div>
              <h3 class="text-h6">Error al cargar el pedido</h3>
              <p class="mb-0">{{ error.message }}</p>
            </div>
          </div>
          <v-btn color="#6C3CE1" variant="text" @click="loadOrder" class="mt-3">
            Reintentar
          </v-btn>
        </v-alert>
      </v-col>
    </v-row>

    <!-- Contenido -->
    <v-row v-else-if="order">
      <!-- Columna Izquierda - Info Principal -->
      <v-col cols="12" lg="4">
        <!-- Información del Pedido -->
        <v-card rounded="lg" class="mb-4">
          <v-card-title class="text-h6 font-weight-bold">
            Información del Pedido
          </v-card-title>
          <v-divider />
          <v-card-text>
            <div class="d-flex align-center mb-2">
              <v-icon icon="mdi-calendar" size="20" class="mr-2 text-medium-emphasis" />
              <span>Creado: {{ formatFullDate(order.created_at) }}</span>
            </div>
            <div class="d-flex align-center mb-2">
              <v-icon icon="mdi-currency-usd" size="20" class="mr-2 text-medium-emphasis" />
              <span>Total: <strong>{{ formatPrice(order.total) }}</strong></span>
            </div>
            <div class="d-flex align-center mb-2">
              <v-icon icon="mdi-cash" size="20" class="mr-2 text-medium-emphasis" />
              <span>Pago: {{ order.payment_method || 'No especificado' }}</span>
            </div>
            <div class="d-flex align-center">
              <v-icon icon="mdi-credit-card" size="20" class="mr-2 text-medium-emphasis" />
              <span>Estado Pago: {{ order.is_paid ? '✅ Pagado' : '⏳ Pendiente' }}</span>
            </div>
            <v-divider class="my-3" />
            <div class="text-caption text-medium-emphasis">Dirección de Entrega</div>
            <div class="font-weight-medium">{{ order.delivery_address || 'No especificada' }}</div>
            <div v-if="order.delivery_notes" class="text-caption mt-1">
              📝 {{ order.delivery_notes }}
            </div>
          </v-card-text>
        </v-card>

        <!-- Cliente -->
        <v-card rounded="lg" class="mb-4">
          <v-card-title class="text-h6 font-weight-bold">
            <v-icon icon="mdi-account" class="mr-2" />
            Cliente
          </v-card-title>
          <v-divider />
          <v-card-text>
            <div class="font-weight-medium">{{ order.client?.name || order.client_name || 'Cliente' }}</div>
            <div class="text-caption text-medium-emphasis">{{ order.client?.phone || order.client_phone || '' }}</div>
            <div class="text-caption text-medium-emphasis">{{ order.client?.email || '' }}</div>
          </v-card-text>
        </v-card>

        <!-- Restaurante -->
        <v-card rounded="lg" class="mb-4">
          <v-card-title class="text-h6 font-weight-bold">
            <v-icon icon="mdi-store" class="mr-2" />
            Restaurante
          </v-card-title>
          <v-divider />
          <v-card-text>
            <div class="font-weight-medium">{{ order.restaurant?.name || order.restaurant_name || 'Restaurante' }}</div>
            <div class="text-caption text-medium-emphasis">{{ order.restaurant?.phone || '' }}</div>
            <div class="text-caption text-medium-emphasis">{{ order.restaurant?.address || '' }}</div>
          </v-card-text>
        </v-card>

        <!-- Distribución de ganancias -->
        <v-card
          v-if="order.restaurant_earnings != null || order.delivery_person_earnings != null || order.platform_earnings != null"
          rounded="lg"
          class="mb-4"
        >
          <v-card-title class="text-h6 font-weight-bold">
            <v-icon icon="mdi-cash-multiple" class="mr-2" />
            Distribución del pago
          </v-card-title>
          <v-divider />
          <v-card-text>
            <div class="d-flex align-center justify-space-between mb-3">
              <span class="text-medium-emphasis">Estado financiero</span>
              <v-chip :color="order.is_paid ? 'success' : 'warning'" size="small">
                {{ order.is_paid ? 'Pagado' : 'Pendiente' }}
              </v-chip>
            </div>
            <div v-if="order.restaurant_earnings != null" class="d-flex justify-space-between mb-2">
              <span>Ganancia del restaurante</span>
              <strong>{{ formatPrice(order.restaurant_earnings) }}</strong>
            </div>
            <div v-if="order.delivery_person_earnings != null" class="d-flex justify-space-between mb-2">
              <span>Ganancia del repartidor</span>
              <strong>{{ formatPrice(order.delivery_person_earnings) }}</strong>
            </div>
            <div v-if="order.platform_earnings != null" class="d-flex justify-space-between">
              <span>Comisión de la plataforma</span>
              <strong>{{ formatPrice(order.platform_earnings) }}</strong>
            </div>
          </v-card-text>
        </v-card>

        <!-- Repartidor -->
        <v-card rounded="lg">
          <v-card-title class="text-h6 font-weight-bold">
            <v-icon icon="mdi-truck-delivery" class="mr-2" />
            Repartidor
          </v-card-title>
          <v-divider />
          <v-card-text>
            <div v-if="order.delivery_person">
              <div class="font-weight-medium">{{ order.delivery_person.name }}</div>
              <div class="text-caption text-medium-emphasis">{{ order.delivery_person.phone }}</div>
              <div class="text-caption" style="color: #6C3CE1;">
                ⭐ {{ order.delivery_person.rating || 'Sin calificar' }}
              </div>
            </div>
            <div v-else class="text-medium-emphasis text-caption">
              Sin repartidor asignado
            </div>
          </v-card-text>
        </v-card>
      </v-col>

      <!-- Columna Derecha - Productos y Estados -->
      <v-col cols="12" lg="8">
        <!-- Productos -->
        <v-card rounded="lg" class="mb-4">
          <v-card-title class="text-h6 font-weight-bold">
            <v-icon icon="mdi-food" class="mr-2" />
            Productos
            <v-spacer />
            <span class="text-caption text-medium-emphasis">
              {{ order.items?.length || 0 }} items
            </span>
          </v-card-title>
          <v-divider />
          <v-card-text class="pa-0">
            <v-table>
              <thead>
                <tr>
                  <th>Producto</th>
                  <th class="text-center">Cantidad</th>
                  <th class="text-right">Precio</th>
                  <th class="text-right">Total</th>
                </tr>
              </thead>
              <tbody>
                <tr v-for="item in order.items" :key="item.id">
                  <td>
                    <div class="font-weight-medium">{{ item.product_name }}</div>
                    <div v-if="item.selected_options && Object.keys(item.selected_options).length > 0" class="text-caption text-medium-emphasis">
                      Opciones: {{ formatOptions(item.selected_options) }}
                    </div>
                    <div v-if="item.notes" class="text-caption text-medium-emphasis">
                      📝 {{ item.notes }}
                    </div>
                  </td>
                  <td class="text-center">{{ item.quantity }}</td>
                  <td class="text-right">{{ formatPrice(item.product_price) }}</td>
                  <td class="text-right font-weight-bold">{{ formatPrice(item.total) }}</td>
                </tr>
              </tbody>
              <tfoot>
                <tr>
                  <td colspan="3" class="text-right font-weight-bold">Subtotal</td>
                  <td class="text-right font-weight-bold">{{ formatPrice(order.subtotal) }}</td>
                </tr>
                <tr>
                  <td colspan="3" class="text-right">Costo de Envío</td>
                  <td class="text-right">{{ formatPrice(order.delivery_fee || 0) }}</td>
                </tr>
                <tr>
                  <td colspan="3" class="text-right text-h6 font-weight-bold">Total</td>
                  <td class="text-right text-h6 font-weight-bold" style="color: #6C3CE1;">
                    {{ formatPrice(order.total) }}
                  </td>
                </tr>
              </tfoot>
            </v-table>
          </v-card-text>
        </v-card>

        <!-- Historial de Estados -->
        <v-card rounded="lg">
          <v-card-title class="text-h6 font-weight-bold">
            <v-icon icon="mdi-timeline" class="mr-2" />
            Historial del Pedido
          </v-card-title>
          <v-divider />
          <v-card-text>
            <v-timeline density="compact" align="start" side="end">
              <v-timeline-item
                v-for="status in order.status_history || []"
                :key="status.status"
                :dot-color="getStatusColor(status.status)"
                size="small"
              >
                <div>
                  <div class="d-flex align-center">
                    <span class="text-body-2 font-weight-medium">{{ getStatusLabel(status.status) }}</span>
                    <span class="text-caption text-medium-emphasis ml-2">
                      {{ formatFullDate(status.timestamp) }}
                    </span>
                  </div>
                  <div v-if="status.notes" class="text-caption text-medium-emphasis mt-1">
                    {{ status.notes }}
                  </div>
                </div>
              </v-timeline-item>
            </v-timeline>
          </v-card-text>
        </v-card>
      </v-col>
    </v-row>
  </div>
</template>

<script setup>
import { ref, onMounted } from 'vue'
import { useRoute } from 'vue-router'
import { useOrdersStore } from '@/stores/orders'
import { useToast } from 'vue-toastification'

const route = useRoute()
const ordersStore = useOrdersStore()
const toast = useToast()

const order = ref(null)
const loading = ref(true)
const error = ref(null)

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

const formatOptions = (options) => {
  if (!options) return ''
  return Object.entries(options)
    .map(([key, value]) => `${key}: ${value}`)
    .join(', ')
}

const loadOrder = async () => {
  loading.value = true
  error.value = null
  try {
    const id = route.params.id
    const result = await ordersStore.fetchAdminOrder(id)
    if (result.success) {
      order.value = result.order
    } else {
      error.value = result.error || { message: 'Pedido no encontrado' }
    }
  } catch (err) {
    error.value = { message: 'Error al cargar el pedido' }
    console.error(err)
  } finally {
    loading.value = false
  }
}

onMounted(() => {
  loadOrder()
})
</script>

<style scoped>
.status-badge {
  font-weight: 500;
  letter-spacing: 0.3px;
  font-size: 0.9rem;
  padding: 6px 16px;
}

.v-table th {
  background: #f8f9fa;
  color: #4a5568;
  font-weight: 600;
  font-size: 0.75rem;
  text-transform: uppercase;
  letter-spacing: 0.5px;
}

.v-table td {
  padding: 10px 16px;
}
</style>