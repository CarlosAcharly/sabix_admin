<template>
  <div>
    <div class="d-flex align-center mb-6">
      <v-btn icon variant="text" class="mr-3" @click="router.push('/restaurants')">
        <v-icon icon="mdi-arrow-left" />
      </v-btn>
      <div>
        <h1 class="text-h4 font-weight-bold" style="color: #2d3748;">Detalle del restaurante</h1>
        <p class="text-body-1 text-medium-emphasis">
          Información y estado de registro
        </p>
      </div>
    </div>

    <div v-if="loading" class="text-center pa-8">
      <v-progress-circular indeterminate color="#6C3CE1" size="48" />
      <p class="mt-3 text-medium-emphasis">Cargando restaurante...</p>
    </div>

    <v-alert v-else-if="error" type="error" variant="tonal">
      {{ error.message || 'No se pudo cargar el restaurante.' }}
      <template #append>
        <v-btn variant="text" @click="loadRestaurant">Reintentar</v-btn>
      </template>
    </v-alert>

    <v-alert v-else-if="user && user.user_type !== 'restaurant'" type="warning" variant="tonal">
      El usuario solicitado no está registrado como restaurante.
    </v-alert>

    <v-row v-else-if="user">
      <v-col cols="12" lg="4">
        <v-card rounded="lg" class="text-center">
          <v-card-text class="pa-6">
            <v-avatar size="112" color="#6C3CE1" class="mb-4">
              <span class="text-h3 text-white font-weight-bold">
                {{ getInitials(user.restaurant_name || user.username) }}
              </span>
            </v-avatar>
            <h2 class="text-h5 font-weight-bold">
              {{ user.restaurant_name || user.username || 'Restaurante' }}
            </h2>
            <p class="text-caption text-medium-emphasis">@{{ user.username }}</p>
            <div class="d-flex justify-center flex-wrap ga-2 mt-3">
              <v-chip :color="user.is_active ? 'success' : 'error'">
                {{ user.is_active ? 'Activo' : 'Inactivo' }}
              </v-chip>
              <v-chip :color="user.is_restaurant_verified ? 'success' : 'warning'">
                {{ user.is_restaurant_verified ? 'Verificado' : 'Pendiente de verificación' }}
              </v-chip>
            </div>
            <v-divider class="my-5" />
            <div class="text-left">
              <div class="d-flex align-center mb-3">
                <v-icon icon="mdi-email" size="20" class="mr-3 text-medium-emphasis" />
                <span>{{ user.email || 'Correo no especificado' }}</span>
              </div>
              <div class="d-flex align-center mb-3">
                <v-icon icon="mdi-phone" size="20" class="mr-3 text-medium-emphasis" />
                <span>{{ user.restaurant_phone || user.phone || 'Teléfono no especificado' }}</span>
              </div>
              <div class="d-flex align-start">
                <v-icon icon="mdi-map-marker" size="20" class="mr-3 text-medium-emphasis" />
                <span>{{ user.restaurant_address || 'Dirección no especificada' }}</span>
              </div>
            </div>
          </v-card-text>
        </v-card>
      </v-col>

      <v-col cols="12" lg="8">
        <v-card rounded="lg" class="mb-4">
          <v-card-title class="text-h6 font-weight-bold">Información del restaurante</v-card-title>
          <v-divider />
          <v-card-text>
            <v-row>
              <v-col cols="12" sm="6">
                <div class="text-caption text-medium-emphasis">Nombre del restaurante</div>
                <div class="font-weight-medium">{{ user.restaurant_name || 'No especificado' }}</div>
              </v-col>
              <v-col cols="12" sm="6">
                <div class="text-caption text-medium-emphasis">Usuario</div>
                <div class="font-weight-medium">{{ user.username || 'No especificado' }}</div>
              </v-col>
              <v-col cols="12">
                <div class="text-caption text-medium-emphasis">Descripción</div>
                <div class="font-weight-medium">{{ user.restaurant_description || 'No especificada' }}</div>
              </v-col>
              <v-col cols="12">
                <div class="text-caption text-medium-emphasis">Dirección</div>
                <div class="font-weight-medium">{{ user.restaurant_address || 'No especificada' }}</div>
              </v-col>
              <v-col cols="12" sm="6">
                <div class="text-caption text-medium-emphasis">Teléfono</div>
                <div class="font-weight-medium">{{ user.restaurant_phone || user.phone || 'No especificado' }}</div>
              </v-col>
              <v-col cols="12" sm="6">
                <div class="text-caption text-medium-emphasis">Fecha de registro</div>
                <div class="font-weight-medium">{{ formatDate(user.created_at) }}</div>
              </v-col>
            </v-row>
          </v-card-text>
          <v-card-actions class="pa-4 pt-0 flex-wrap ga-2">
            <v-btn
              :color="user.is_restaurant_verified ? 'warning' : 'success'"
              variant="tonal"
              @click="toggleVerification"
            >
              <v-icon start :icon="user.is_restaurant_verified ? 'mdi-close' : 'mdi-check'" />
              {{ user.is_restaurant_verified ? 'Desverificar restaurante' : 'Verificar restaurante' }}
            </v-btn>
            <v-btn
              :color="user.is_active ? 'warning' : 'success'"
              variant="tonal"
              @click="toggleStatus"
            >
              <v-icon start :icon="user.is_active ? 'mdi-close-circle' : 'mdi-check-circle'" />
              {{ user.is_active ? 'Desactivar cuenta' : 'Activar cuenta' }}
            </v-btn>
          </v-card-actions>
        </v-card>
      </v-col>
    </v-row>
  </div>
</template>

<script setup>
import { ref, watch } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { useUsersStore } from '@/stores/users'

const route = useRoute()
const router = useRouter()
const usersStore = useUsersStore()
const user = ref(null)
const loading = ref(false)
const error = ref(null)

const getInitials = (name) => {
  if (!name) return 'R'
  return name.split(' ').filter(Boolean).map(part => part.charAt(0)).join('').toUpperCase().slice(0, 2)
}

const formatDate = (date) => {
  if (!date) return 'No especificada'
  return new Date(date).toLocaleDateString('es-ES', {
    day: '2-digit',
    month: 'long',
    year: 'numeric',
  })
}

const loadRestaurant = async () => {
  loading.value = true
  error.value = null
  user.value = null
  const result = await usersStore.fetchAdminUser(route.params.id)
  if (result.success) {
    user.value = result.user
  } else {
    error.value = result.error || { message: 'No se encontró el restaurante.' }
  }
  loading.value = false
}

const toggleVerification = async () => {
  const action = user.value.is_restaurant_verified ? 'desverificar' : 'verificar'
  if (!confirm(`¿Estás seguro de ${action} este restaurante?`)) return

  const result = await usersStore.toggleUserVerify(user.value.id)
  if (result.success) user.value = result.user
}

const toggleStatus = async () => {
  const action = user.value.is_active ? 'desactivar' : 'activar'
  if (!confirm(`¿Estás seguro de ${action} este restaurante?`)) return

  const result = await usersStore.toggleUserActive(user.value.id)
  if (result.success) user.value = result.user
}

watch(() => route.params.id, loadRestaurant, { immediate: true })
</script>
