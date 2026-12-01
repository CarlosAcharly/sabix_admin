<template>
  <div>
    <!-- Header -->
    <div class="d-flex align-center justify-space-between mb-6">
      <div>
        <h1 class="text-h4 font-weight-bold" style="color: #2d3748;">Usuarios</h1>
        <p class="text-body-1 text-medium-emphasis">
          Gestiona todos los usuarios del ecosistema
        </p>
      </div>
      <div class="d-flex gap-2">
        <v-btn
          color="#6C3CE1"
          variant="outlined"
          prepend-icon="mdi-refresh"
          @click="loadUsers"
          :loading="usersStore.loading"
        >
          Actualizar
        </v-btn>
        <v-btn
          color="#6C3CE1"
          prepend-icon="mdi-plus"
          @click="createUser"
        >
          Nuevo Usuario
        </v-btn>
      </div>
    </div>

    <!-- Filtros -->
    <v-card rounded="lg" class="mb-6">
      <v-card-text>
        <v-row>
          <v-col cols="12" sm="6" md="4" lg="3">
            <v-text-field
              v-model="filters.search"
              label="Buscar"
              prepend-inner-icon="mdi-magnify"
              variant="outlined"
              density="compact"
              clearable
              placeholder="Nombre, email..."
              @update:model-value="applyFilters"
            />
          </v-col>
          <v-col cols="12" sm="6" md="4" lg="3">
            <v-select
              v-model="filters.user_type"
              label="Tipo de Usuario"
              :items="userTypeOptions"
              variant="outlined"
              density="compact"
              clearable
              @update:model-value="applyFilters"
            />
          </v-col>
          <v-col cols="12" sm="6" md="4" lg="3">
            <v-select
              v-model="filters.is_active"
              label="Estado"
              :items="statusOptions"
              variant="outlined"
              density="compact"
              clearable
              @update:model-value="applyFilters"
            />
          </v-col>
          <v-col cols="12" sm="6" md="12" lg="3" class="d-flex align-center justify-end">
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

    <!-- Tabla de Usuarios -->
    <v-card rounded="lg">
      <v-card-text class="pa-0">
        <v-table class="user-table">
          <thead>
            <tr>
              <th>Usuario</th>
              <th>Email</th>
              <th>Tipo</th>
              <th>Estado</th>
              <th>Registro</th>
              <th class="text-center">Acciones</th>
            </tr>
          </thead>
          <tbody>
            <tr v-if="usersStore.loading">
              <td colspan="6" class="text-center pa-8">
                <v-progress-circular indeterminate color="#6C3CE1" />
                <p class="mt-2 text-caption text-medium-emphasis">Cargando usuarios...</p>
              </td>
            </tr>
            <tr v-else-if="usersStore.users.length === 0">
              <td colspan="6" class="text-center pa-8">
                <v-icon icon="mdi-account-off" size="48" color="grey-lighten-1" />
                <p class="mt-2 text-medium-emphasis">No se encontraron usuarios</p>
                <v-btn color="#6C3CE1" variant="text" @click="loadUsers">Recargar</v-btn>
              </td>
            </tr>
            <tr v-for="user in usersStore.users" :key="user.id">
              <td>
                <div class="d-flex align-center">
                  <v-avatar size="40" :color="getUserTypeColor(user.user_type)" class="mr-3">
                    <span class="text-white text-subtitle-2 font-weight-bold">
                      {{ getInitials(user) }}
                    </span>
                  </v-avatar>
                  <div>
                    <div class="font-weight-medium">{{ getFullName(user) }}</div>
                    <div class="text-caption text-medium-emphasis">@{{ user.username }}</div>
                  </div>
                </div>
              </td>
              <td>
                <div class="text-body-2">{{ user.email }}</div>
                <div v-if="user.phone" class="text-caption text-medium-emphasis">{{ user.phone }}</div>
              </td>
              <td>
                <v-chip
                  size="small"
                  :color="getUserTypeColor(user.user_type)"
                  class="status-badge"
                >
                  {{ getUserTypeLabel(user.user_type) }}
                </v-chip>
              </td>
              <td>
                <div class="d-flex flex-wrap gap-1">
                  <v-chip
                    size="small"
                    :color="user.is_active ? 'success' : 'error'"
                    class="status-badge"
                  >
                    {{ user.is_active ? 'Activo' : 'Inactivo' }}
                  </v-chip>
                  <v-chip
                    v-if="user.user_type === 'restaurant'"
                    size="small"
                    :color="user.is_restaurant_verified ? 'success' : 'warning'"
                    class="status-badge"
                  >
                    {{ user.is_restaurant_verified ? '✓ Verificado' : '⏳ Pendiente' }}
                  </v-chip>
                </div>
              </td>
              <td>
                <div class="text-caption">{{ formatDate(user.created_at) }}</div>
              </td>
              <td>
                <div class="d-flex justify-center gap-1">
                  <v-btn
                    icon
                    variant="text"
                    size="small"
                    color="#6C3CE1"
                    @click="viewUser(user.id)"
                    title="Ver detalle"
                  >
                    <v-icon icon="mdi-eye" size="20" />
                  </v-btn>
                  <v-btn
                    icon
                    variant="text"
                    size="small"
                    color="#6C3CE1"
                    @click="editUser(user)"
                    title="Editar"
                  >
                    <v-icon icon="mdi-pencil" size="20" />
                  </v-btn>
                  <v-btn
                    icon
                    variant="text"
                    size="small"
                    :color="user.is_active ? 'warning' : 'success'"
                    @click="toggleStatus(user)"
                    :title="user.is_active ? 'Desactivar' : 'Activar'"
                  >
                    <v-icon
                      :icon="user.is_active ? 'mdi-close-circle' : 'mdi-check-circle'"
                      size="20"
                    />
                  </v-btn>
                  <v-btn
                    v-if="user.user_type === 'restaurant'"
                    icon
                    variant="text"
                    size="small"
                    :color="user.is_restaurant_verified ? 'warning' : 'success'"
                    @click="toggleVerification(user)"
                    :title="user.is_restaurant_verified ? 'Desverificar' : 'Verificar'"
                  >
                    <v-icon
                      :icon="user.is_restaurant_verified ? 'mdi-close' : 'mdi-check'"
                      size="20"
                    />
                  </v-btn>
                  <v-btn
                    icon
                    variant="text"
                    size="small"
                    color="error"
                    @click="deleteUser(user)"
                    title="Eliminar"
                  >
                    <v-icon icon="mdi-delete" size="20" />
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
          Mostrando {{ usersStore.users.length }} de {{ usersStore.pagination.totalItems }} usuarios
        </span>
        <v-pagination
          v-model="currentPage"
          :length="usersStore.pagination.totalPages"
          :total-visible="7"
          @update:model-value="changePage"
          color="#6C3CE1"
        />
      </v-card-text>
    </v-card>
  </div>
</template>

<script setup>
import { ref, reactive, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import { useUsersStore } from '@/stores/users'
import { useToast } from 'vue-toastification'

const router = useRouter()
const usersStore = useUsersStore()
const toast = useToast()

const currentPage = ref(1)
const filters = reactive({
  search: '',
  user_type: '',
  is_active: null,
})

const userTypeOptions = [
  { title: 'Todos', value: '' },
  { title: 'Cliente', value: 'client' },
  { title: 'Repartidor', value: 'delivery' },
  { title: 'Restaurante', value: 'restaurant' },
  { title: 'Administrador', value: 'admin' },
]

const statusOptions = [
  { title: 'Todos', value: null },
  { title: 'Activo', value: true },
  { title: 'Inactivo', value: false },
]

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

const formatDate = (date) => {
  if (!date) return '-'
  return new Date(date).toLocaleDateString('es-ES', {
    day: '2-digit',
    month: '2-digit',
    year: 'numeric',
  })
}

const loadUsers = async () => {
  await usersStore.fetchAdminUsers(currentPage.value)
}

const applyFilters = () => {
  usersStore.setFilters(filters)
  currentPage.value = 1
  loadUsers()
}

const clearFilters = () => {
  usersStore.clearFilters()
  filters.search = ''
  filters.user_type = ''
  filters.is_active = null
  currentPage.value = 1
  loadUsers()
}

const changePage = (page) => {
  currentPage.value = page
  loadUsers()
}

const viewUser = (id) => {
  router.push(`/users/${id}`)
}

const editUser = (user) => {
  router.push(`/users/${user.id}/edit`)
}

const createUser = () => {
  router.push('/users/create')
}

const toggleStatus = async (user) => {
  const action = user.is_active ? 'desactivar' : 'activar'
  if (confirm(`¿Estás seguro de ${action} al usuario ${getFullName(user)}?`)) {
    const result = await usersStore.toggleUserActive(user.id)
    if (result.success) {
      toast.success(`Usuario ${action}do correctamente`)
      loadUsers()
    } else {
      toast.error(result.error?.message || 'Error al cambiar estado')
    }
  }
}

const toggleVerification = async (user) => {
  const action = user.is_restaurant_verified ? 'desverificar' : 'verificar'
  if (confirm(`¿Estás seguro de ${action} el restaurante ${user.restaurant_name || getFullName(user)}?`)) {
    const result = await usersStore.toggleUserVerify(user.id)
    if (result.success) {
      toast.success(`Restaurante ${action}do correctamente`)
      loadUsers()
    } else {
      toast.error(result.error?.message || 'Error al cambiar verificación')
    }
  }
}

const deleteUser = async (user) => {
  if (confirm(`¿Estás seguro de eliminar al usuario ${getFullName(user)}? Esta acción no se puede deshacer.`)) {
    const result = await usersStore.deleteAdminUser(user.id)
    if (result.success) {
      toast.success('Usuario eliminado correctamente')
      loadUsers()
    } else {
      toast.error(result.error?.message || 'Error al eliminar usuario')
    }
  }
}

onMounted(() => {
  loadUsers()
})
</script>

<style scoped>
.user-table {
  width: 100%;
}

.user-table th {
  background: #f8f9fa;
  color: #4a5568;
  font-weight: 600;
  font-size: 0.75rem;
  text-transform: uppercase;
  letter-spacing: 0.5px;
  padding: 12px 16px !important;
}

.user-table td {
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
</style>