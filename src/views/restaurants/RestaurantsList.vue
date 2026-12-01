<template>
  <div>
    <div class="d-flex align-center justify-space-between mb-6">
      <div>
        <h1 class="text-h4 font-weight-bold" style="color: #2d3748;">Restaurantes</h1>
        <p class="text-body-1 text-medium-emphasis">
          Gestiona los restaurantes registrados
        </p>
      </div>
      <v-btn
        color="#6C3CE1"
        prepend-icon="mdi-refresh"
        @click="loadRestaurants"
        :loading="loading"
      >
        Actualizar
      </v-btn>
    </div>

    <v-card rounded="lg" class="mb-6">
      <v-card-text>
        <v-row>
          <v-col cols="12" md="6">
            <v-text-field
              v-model="filters.search"
              label="Buscar restaurante"
              placeholder="Nombre, usuario o correo"
              prepend-inner-icon="mdi-magnify"
              variant="outlined"
              density="compact"
              clearable
              hide-details
              @update:model-value="applyFilters"
            />
          </v-col>
          <v-col cols="12" sm="6" md="3">
            <v-select
              v-model="filters.is_active"
              label="Estado"
              :items="statusOptions"
              variant="outlined"
              density="compact"
              clearable
              hide-details
              @update:model-value="applyFilters"
            />
          </v-col>
          <v-col cols="12" sm="6" md="3">
            <v-select
              v-model="filters.is_verified"
              label="Verificación"
              :items="verificationOptions"
              variant="outlined"
              density="compact"
              clearable
              hide-details
              @update:model-value="applyFilters"
            />
          </v-col>
        </v-row>
      </v-card-text>
    </v-card>

    <v-alert
      v-if="!loading && usersStore.error"
      type="error"
      variant="tonal"
      class="mb-6"
    >
      {{ usersStore.error.message || 'No se pudieron cargar los restaurantes.' }}
      <template #append>
        <v-btn variant="text" @click="loadRestaurants">Reintentar</v-btn>
      </template>
    </v-alert>

    <v-row v-if="loading">
      <v-col cols="12" class="text-center pa-8">
        <v-progress-circular indeterminate color="#6C3CE1" />
        <p class="mt-2 text-caption text-medium-emphasis">Cargando restaurantes...</p>
      </v-col>
    </v-row>

    <v-row v-else-if="restaurants.length && !usersStore.error">
      <v-col
        v-for="restaurant in restaurants"
        :key="restaurant.id"
        cols="12"
        md="6"
        lg="4"
      >
        <v-card class="card-hover h-100" rounded="lg">
          <v-card-text>
            <div class="d-flex align-center mb-3">
              <v-avatar size="56" color="#6C3CE1" class="mr-3">
                <span class="text-white text-h6 font-weight-bold">
                  {{ getInitials(restaurant.restaurant_name || restaurant.username) }}
                </span>
              </v-avatar>
              <div class="overflow-hidden">
                <h3 class="text-subtitle-1 font-weight-bold text-truncate">
                  {{ restaurant.restaurant_name || restaurant.username || 'Restaurante' }}
                </h3>
                <div class="d-flex flex-wrap align-center">
                  <v-chip
                    :color="restaurant.is_restaurant_verified ? 'success' : 'warning'"
                    size="x-small"
                    class="status-badge mr-1"
                  >
                    {{ restaurant.is_restaurant_verified ? 'Verificado' : 'Pendiente' }}
                  </v-chip>
                  <v-chip
                    :color="restaurant.is_active ? 'success' : 'error'"
                    size="x-small"
                    class="status-badge"
                  >
                    {{ restaurant.is_active ? 'Activo' : 'Inactivo' }}
                  </v-chip>
                </div>
              </div>
            </div>
            <div class="text-caption text-medium-emphasis mb-1">
              <v-icon icon="mdi-email" size="14" class="mr-1" />
              {{ restaurant.email || 'Correo no especificado' }}
            </div>
            <div class="text-caption text-medium-emphasis mb-1">
              <v-icon icon="mdi-phone" size="14" class="mr-1" />
              {{ restaurant.restaurant_phone || restaurant.phone || 'Teléfono no especificado' }}
            </div>
            <div class="text-caption text-medium-emphasis">
              <v-icon icon="mdi-map-marker" size="14" class="mr-1" />
              {{ restaurant.restaurant_address || 'Dirección no especificada' }}
            </div>
          </v-card-text>

          <v-card-actions class="pa-4 pt-0 flex-wrap">
            <v-btn
              variant="text"
              color="#6C3CE1"
              size="small"
              :to="`/restaurants/${restaurant.id}`"
              prepend-icon="mdi-eye"
            >
              Ver detalle
            </v-btn>
            <v-spacer />
            <v-btn
              :color="restaurant.is_restaurant_verified ? 'warning' : 'success'"
              size="small"
              variant="text"
              @click="toggleVerification(restaurant)"
            >
              {{ restaurant.is_restaurant_verified ? 'Desverificar' : 'Verificar' }}
            </v-btn>
            <v-btn
              :color="restaurant.is_active ? 'warning' : 'success'"
              size="small"
              variant="text"
              @click="toggleStatus(restaurant)"
            >
              {{ restaurant.is_active ? 'Desactivar' : 'Activar' }}
            </v-btn>
          </v-card-actions>
        </v-card>
      </v-col>
    </v-row>

    <v-card v-else-if="!loading && !usersStore.error" rounded="lg">
      <v-card-text class="text-center pa-8 text-medium-emphasis">
        <v-icon icon="mdi-store-off" size="48" class="mb-2" />
        <p>No se encontraron restaurantes</p>
      </v-card-text>
    </v-card>

    <v-card
      v-if="!loading && restaurants.length && usersStore.pagination.totalPages > 1"
      rounded="lg"
      class="mt-4"
    >
      <v-card-text class="d-flex align-center justify-space-between flex-wrap ga-2">
        <span class="text-caption text-medium-emphasis">
          Mostrando {{ restaurants.length }} de {{ usersStore.pagination.totalItems }} restaurantes
        </span>
        <v-pagination
          v-model="currentPage"
          :length="usersStore.pagination.totalPages"
          :total-visible="7"
          color="#6C3CE1"
          @update:model-value="changePage"
        />
      </v-card-text>
    </v-card>
  </div>
</template>

<script setup>
import { ref, reactive, computed, onMounted } from 'vue'
import { useUsersStore } from '@/stores/users'

const usersStore = useUsersStore()
const loading = ref(false)
const currentPage = ref(1)
const filters = reactive({
  search: '',
  is_active: null,
  is_verified: null,
})

const statusOptions = [
  { title: 'Activo', value: true },
  { title: 'Inactivo', value: false },
]

const verificationOptions = [
  { title: 'Verificado', value: true },
  { title: 'Pendiente', value: false },
]

const restaurants = computed(() => usersStore.restaurants)

const getInitials = (name) => {
  if (!name) return 'R'
  return name.split(' ').filter(Boolean).map(n => n.charAt(0)).join('').toUpperCase().slice(0, 2)
}

const loadRestaurants = async () => {
  loading.value = true
  try {
    await usersStore.fetchAdminUsers(currentPage.value, {
      user_type: 'restaurant',
      ...filters,
    })
  } finally {
    loading.value = false
  }
}

const applyFilters = () => {
  currentPage.value = 1
  loadRestaurants()
}

const toggleVerification = async (restaurant) => {
  const action = restaurant.is_restaurant_verified ? 'desverificar' : 'verificar'
  if (!confirm(`¿Estás seguro de ${action} este restaurante?`)) return

  const result = await usersStore.toggleUserVerify(restaurant.id)
  if (result.success) await loadRestaurants()
}

const toggleStatus = async (restaurant) => {
  const action = restaurant.is_active ? 'desactivar' : 'activar'
  if (!confirm(`¿Estás seguro de ${action} este restaurante?`)) return

  const result = await usersStore.toggleUserActive(restaurant.id)
  if (result.success) await loadRestaurants()
}

const changePage = (page) => {
  currentPage.value = page
  loadRestaurants()
}

onMounted(loadRestaurants)
</script>

<style scoped>
.card-hover {
  transition: transform 0.2s, box-shadow 0.2s;
}

.card-hover:hover {
  transform: translateY(-4px);
  box-shadow: 0 8px 25px rgba(0, 0, 0, 0.15) !important;
}

.status-badge {
  font-weight: 500;
  letter-spacing: 0.3px;
}
</style>