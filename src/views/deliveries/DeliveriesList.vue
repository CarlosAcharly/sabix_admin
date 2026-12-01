<template>
  <div>
    <div class="d-flex align-center justify-space-between mb-6">
      <div>
        <h1 class="text-h4 font-weight-bold" style="color: #2d3748;">Repartidores</h1>
        <p class="text-body-1 text-medium-emphasis">
          Gestiona todos los repartidores del sistema
        </p>
      </div>
      <v-btn color="#6C3CE1" prepend-icon="mdi-refresh" @click="loadDeliveries" :loading="loading">
        Actualizar
      </v-btn>
    </div>

    <v-card rounded="lg">
      <v-card-text class="pa-0">
        <v-table class="delivery-table">
          <thead>
            <tr>
              <th>Repartidor</th>
              <th>Email</th>
              <th>Vehículo</th>
              <th>Estado</th>
              <th>Registro</th>
              <th class="text-center">Acciones</th>
            </tr>
          </thead>
          <tbody>
            <tr v-if="loading">
              <td colspan="6" class="text-center pa-8">
                <v-progress-circular indeterminate color="#6C3CE1" />
              </td>
            </tr>
            <tr v-else-if="deliveries.length === 0">
              <td colspan="6" class="text-center pa-8 text-medium-emphasis">
                <v-icon icon="mdi-truck-off" size="48" class="mb-2" />
                <p>No hay repartidores registrados</p>
              </td>
            </tr>
            <tr v-for="delivery in deliveries" :key="delivery.id">
              <td>
                <div class="d-flex align-center">
                  <v-avatar size="40" color="warning" class="mr-3">
                    <span class="text-white text-subtitle-2 font-weight-bold">
                      {{ getInitials(delivery) }}
                    </span>
                  </v-avatar>
                  <div>
                    <div class="font-weight-medium">{{ getFullName(delivery) }}</div>
                    <div class="text-caption text-medium-emphasis">@{{ delivery.username }}</div>
                  </div>
                </div>
              </td>
              <td>{{ delivery.email }}</td>
              <td>
                <div>{{ delivery.vehicle_type || 'No especificado' }}</div>
                <div class="text-caption text-medium-emphasis">{{ delivery.vehicle_plate || '' }}</div>
              </td>
              <td>
                <v-chip :color="delivery.is_available ? 'success' : 'error'" size="small" class="status-badge">
                  {{ delivery.is_available ? 'Disponible' : 'Ocupado' }}
                </v-chip>
                <v-chip :color="delivery.is_active ? 'success' : 'error'" size="small" class="status-badge ml-1">
                  {{ delivery.is_active ? 'Activo' : 'Inactivo' }}
                </v-chip>
              </td>
              <td>{{ formatDate(delivery.created_at) }}</td>
              <td>
                <div class="d-flex justify-center gap-1">
                  <v-btn
                    icon
                    variant="text"
                    size="small"
                    color="primary"
                    @click="viewUser(delivery.id)"
                    title="Ver detalle"
                  >
                    <v-icon icon="mdi-eye" size="20" />
                  </v-btn>
                  <v-btn
                    icon
                    variant="text"
                    size="small"
                    :color="delivery.is_active ? 'warning' : 'success'"
                    @click="toggleStatus(delivery)"
                    :title="delivery.is_active ? 'Desactivar' : 'Activar'"
                  >
                    <v-icon
                      :icon="delivery.is_active ? 'mdi-close-circle' : 'mdi-check-circle'"
                      size="20"
                    />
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
import { ref, computed, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import { useUsersStore } from '@/stores/users'
import { useToast } from 'vue-toastification'

const router = useRouter()
const usersStore = useUsersStore()
const toast = useToast()
const loading = ref(false)

const deliveries = computed(() => usersStore.deliveryDrivers)

const getFullName = (user) => {
  return user.full_name || `${user.first_name || ''} ${user.last_name || ''}`.trim() || user.username
}

const getInitials = (user) => {
  const name = getFullName(user)
  if (!name) return user.username?.charAt(0).toUpperCase() || 'U'
  const parts = name.split(' ').filter(n => n.length > 0)
  if (parts.length === 1) return parts[0].charAt(0).toUpperCase()
  return (parts[0].charAt(0) + parts[parts.length - 1].charAt(0)).toUpperCase()
}

const formatDate = (date) => {
  if (!date) return '-'
  return new Date(date).toLocaleDateString('es-ES', {
    day: '2-digit',
    month: '2-digit',
    year: 'numeric',
  })
}

const loadDeliveries = async () => {
  loading.value = true
  try {
    await usersStore.fetchAdminUsers(1, { user_type: 'delivery' })
  } catch (error) {
    toast.error('Error al cargar repartidores')
  } finally {
    loading.value = false
  }
}

const viewUser = (id) => {
  router.push(`/users/${id}`)
}

const toggleStatus = async (delivery) => {
  const action = delivery.is_active ? 'desactivar' : 'activar'
  if (confirm(`¿Estás seguro de ${action} al repartidor ${getFullName(delivery)}?`)) {
    const result = await usersStore.toggleUserActive(delivery.id)
    if (result.success) {
      toast.success(`Repartidor ${action}do correctamente`)
      await loadDeliveries()
    }
  }
}

onMounted(() => {
  loadDeliveries()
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

.status-badge {
  font-weight: 500;
  letter-spacing: 0.3px;
}
</style>