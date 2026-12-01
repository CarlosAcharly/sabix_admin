<template>
  <div>
    <div class="d-flex align-center mb-6">
      <v-btn
        icon
        variant="text"
        color="primary"
        @click="$router.back()"
        class="mr-3"
      >
        <v-icon icon="mdi-arrow-left" />
      </v-btn>
      <div>
        <h1 class="text-h4 font-weight-bold">Detalle de Usuario</h1>
        <p class="text-body-1 text-medium-emphasis">
          Información completa del usuario
        </p>
      </div>
    </div>

    <v-row v-if="loading">
      <v-col cols="12" class="text-center pa-8">
        <v-progress-circular indeterminate color="primary" size="64" />
        <p class="mt-4 text-medium-emphasis">Cargando información del usuario...</p>
      </v-col>
    </v-row>

    <v-row v-else-if="error">
      <v-col cols="12">
        <v-alert type="error" variant="tonal" class="rounded-lg">
          <div class="d-flex align-center">
            <v-icon icon="mdi-alert-circle" size="32" class="mr-3" />
            <div>
              <h3 class="text-h6">Error al cargar el usuario</h3>
              <p class="mb-0">{{ error.message }}</p>
            </div>
          </div>
          <v-btn color="primary" variant="text" @click="loadUser" class="mt-3">
            Reintentar
          </v-btn>
        </v-alert>
      </v-col>
    </v-row>

    <v-row v-else-if="user">
      <!-- Información Principal -->
      <v-col cols="12" lg="4">
        <v-card rounded="lg" class="card-hover">
          <v-card-text class="text-center pa-6">
            <v-avatar size="120" :color="getUserTypeColor(user.user_type)" class="mb-4">
              <span class="text-h2 text-white font-weight-bold">
                {{ getInitials(user) }}
              </span>
            </v-avatar>
            <h2 class="text-h5 font-weight-bold">{{ getFullName(user) }}</h2>
            <p class="text-caption text-medium-emphasis">@{{ user.username }}</p>
            
            <div class="d-flex justify-center flex-wrap gap-1 mt-2">
              <v-chip
                :color="getUserTypeColor(user.user_type)"
                class="status-badge"
              >
                {{ getUserTypeLabel(user.user_type) }}
              </v-chip>
              <v-chip
                :color="user.is_active ? 'success' : 'error'"
                class="status-badge"
              >
                {{ user.is_active ? 'Activo' : 'Inactivo' }}
              </v-chip>
              <v-chip
                v-if="user.user_type === 'restaurant'"
                :color="user.is_restaurant_verified ? 'success' : 'warning'"
                class="status-badge"
              >
                {{ user.is_restaurant_verified ? '✓ Verificado' : '⏳ Pendiente' }}
              </v-chip>
            </div>
            
            <v-divider class="my-4" />
            
            <div class="text-left">
              <div class="d-flex align-center mb-2">
                <v-icon icon="mdi-email" size="20" class="mr-3 text-medium-emphasis" />
                <span>{{ user.email || 'No especificado' }}</span>
              </div>
              <div class="d-flex align-center mb-2">
                <v-icon icon="mdi-phone" size="20" class="mr-3 text-medium-emphasis" />
                <span>{{ user.phone || 'No especificado' }}</span>
              </div>
              <div class="d-flex align-center mb-2">
                <v-icon icon="mdi-calendar" size="20" class="mr-3 text-medium-emphasis" />
                <span>Registrado: {{ formatFullDate(user.created_at) }}</span>
              </div>
              <div class="d-flex align-center">
                <v-icon icon="mdi-clock" size="20" class="mr-3 text-medium-emphasis" />
                <span>Actualizado: {{ formatFullDate(user.updated_at) }}</span>
              </div>
            </div>
          </v-card-text>
        </v-card>
      </v-col>

      <!-- Información Específica por Rol -->
      <v-col cols="12" lg="8">
        <!-- Restaurante -->
        <v-card v-if="user.user_type === 'restaurant'" rounded="lg" class="mb-4">
          <v-card-title class="d-flex align-center">
            <span class="text-h6 font-weight-bold">Información del Restaurante</span>
            <v-spacer />
            <v-btn
              :color="user.is_restaurant_verified ? 'warning' : 'success'"
              size="small"
              @click="toggleVerification"
            >
              <v-icon start :icon="user.is_restaurant_verified ? 'mdi-close' : 'mdi-check'" />
              {{ user.is_restaurant_verified ? 'Desverificar' : 'Verificar' }}
            </v-btn>
          </v-card-title>
          <v-divider />
          <v-card-text>
            <v-row>
              <v-col cols="12" sm="6">
                <div class="text-caption text-medium-emphasis">Nombre</div>
                <div class="font-weight-medium">{{ user.restaurant_name || 'No especificado' }}</div>
              </v-col>
              <v-col cols="12" sm="6">
                <div class="text-caption text-medium-emphasis">Teléfono</div>
                <div class="font-weight-medium">{{ user.restaurant_phone || 'No especificado' }}</div>
              </v-col>
              <v-col cols="12">
                <div class="text-caption text-medium-emphasis">Descripción</div>
                <div class="font-weight-medium">{{ user.restaurant_description || 'No especificado' }}</div>
              </v-col>
              <v-col cols="12">
                <div class="text-caption text-medium-emphasis">Dirección</div>
                <div class="font-weight-medium">{{ user.restaurant_address || 'No especificado' }}</div>
              </v-col>
            </v-row>
          </v-card-text>
        </v-card>

        <!-- Repartidor -->
        <v-card v-if="user.user_type === 'delivery'" rounded="lg" class="mb-4">
          <v-card-title>
            <span class="text-h6 font-weight-bold">Información del Repartidor</span>
          </v-card-title>
          <v-divider />
          <v-card-text>
            <v-row>
              <v-col cols="12" sm="6">
                <div class="text-caption text-medium-emphasis">Tipo de Vehículo</div>
                <div class="font-weight-medium">{{ user.vehicle_type || 'No especificado' }}</div>
              </v-col>
              <v-col cols="12" sm="6">
                <div class="text-caption text-medium-emphasis">Placa</div>
                <div class="font-weight-medium">{{ user.vehicle_plate || 'No especificado' }}</div>
              </v-col>
              <v-col cols="12">
                <div class="text-caption text-medium-emphasis">Estado</div>
                <v-chip :color="user.is_available ? 'success' : 'error'" class="status-badge">
                  {{ user.is_available ? 'Disponible' : 'Ocupado' }}
                </v-chip>
              </v-col>
            </v-row>
          </v-card-text>
        </v-card>

        <!-- Cliente -->
        <v-card v-if="user.user_type === 'client'" rounded="lg" class="mb-4">
          <v-card-title>
            <span class="text-h6 font-weight-bold">Información del Cliente</span>
          </v-card-title>
          <v-divider />
          <v-card-text>
            <v-row>
              <v-col cols="12">
                <div class="text-caption text-medium-emphasis">Dirección</div>
                <div class="font-weight-medium">{{ user.address || 'No especificado' }}</div>
              </v-col>
              <v-col cols="12">
                <div class="text-caption text-medium-emphasis">Método de Pago Preferido</div>
                <div class="font-weight-medium">{{ user.preferred_payment_method || 'No especificado' }}</div>
              </v-col>
            </v-row>
          </v-card-text>
        </v-card>

        <!-- Estadísticas -->
        <v-card rounded="lg">
          <v-card-title>
            <span class="text-h6 font-weight-bold">Estadísticas del Usuario</span>
          </v-card-title>
          <v-divider />
          <v-card-text>
            <v-row>
              <v-col cols="6" md="3">
                <v-card variant="outlined" class="text-center pa-3">
                  <div class="text-h5 font-weight-bold text-primary">0</div>
                  <div class="text-caption text-medium-emphasis">Total Pedidos</div>
                </v-card>
              </v-col>
              <v-col cols="6" md="3">
                <v-card variant="outlined" class="text-center pa-3">
                  <div class="text-h5 font-weight-bold text-success">0</div>
                  <div class="text-caption text-medium-emphasis">Completados</div>
                </v-card>
              </v-col>
              <v-col cols="6" md="3">
                <v-card variant="outlined" class="text-center pa-3">
                  <div class="text-h5 font-weight-bold text-warning">0</div>
                  <div class="text-caption text-medium-emphasis">Pendientes</div>
                </v-card>
              </v-col>
              <v-col cols="6" md="3">
                <v-card variant="outlined" class="text-center pa-3">
                  <div class="text-h5 font-weight-bold text-error">0</div>
                  <div class="text-caption text-medium-emphasis">Cancelados</div>
                </v-card>
              </v-col>
            </v-row>
          </v-card-text>
          <v-card-actions class="pa-4 pt-0">
            <v-btn variant="text" color="primary" prepend-icon="mdi-history">
              Ver Historial Completo
            </v-btn>
          </v-card-actions>
        </v-card>
      </v-col>
    </v-row>
  </div>
</template>

<script setup>
import { ref, onMounted } from 'vue'
import { useRoute } from 'vue-router'
import { useUsersStore } from '@/stores/users'
import { useToast } from 'vue-toastification'

const route = useRoute()
const usersStore = useUsersStore()
const toast = useToast()

const user = ref(null)
const loading = ref(true)
const error = ref(null)

const getUserTypeColor = (type) => {
  const colors = {
    client: 'info',
    delivery: 'warning',
    restaurant: 'success',
    admin: 'error',
  }
  return colors[type] || 'grey'
}

const getUserTypeLabel = (type) => {
  const labels = {
    client: 'Cliente',
    delivery: 'Repartidor',
    restaurant: 'Restaurante',
    admin: 'Administrador',
  }
  return labels[type] || type
}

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

const loadUser = async () => {
  loading.value = true
  error.value = null
  try {
    const id = route.params.id
    const result = await usersStore.fetchAdminUser(id)
    if (result.success) {
      user.value = result.user
    } else {
      error.value = result.error || { message: 'Usuario no encontrado' }
    }
  } catch (err) {
    error.value = { message: 'Error al cargar el usuario' }
    console.error(err)
  } finally {
    loading.value = false
  }
}

const toggleVerification = async () => {
  if (!user.value) return
  const action = user.value.is_restaurant_verified ? 'desverificar' : 'verificar'
  
  if (confirm(`¿Estás seguro de ${action} este restaurante?`)) {
    const result = await usersStore.toggleUserVerify(user.value.id)
    if (result.success) {
      user.value = result.user
      toast.success(`Restaurante ${action}do correctamente`)
    } else {
      toast.error(result.error?.message || 'Error al cambiar verificación')
    }
  }
}

onMounted(() => {
  loadUser()
})
</script>

<style scoped>
.card-hover {
  transition: transform 0.2s, box-shadow 0.2s;
}
.card-hover:hover {
  transform: translateY(-4px);
  box-shadow: 0 8px 25px rgba(0,0,0,0.15) !important;
}

.gap-1 {
  gap: 4px;
}

.status-badge {
  font-weight: 500;
  letter-spacing: 0.3px;
}
</style>