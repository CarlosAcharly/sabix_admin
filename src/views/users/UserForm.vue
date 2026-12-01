<template>
  <div>
    <div class="d-flex align-center mb-6">
      <v-btn icon variant="text" color="primary" class="mr-3" @click="router.push('/users')">
        <v-icon icon="mdi-arrow-left" />
      </v-btn>
      <div>
        <h1 class="text-h4 font-weight-bold">{{ isCreate ? 'Crear Usuario' : 'Editar Usuario' }}</h1>
        <p class="text-body-1 text-medium-emphasis">
          {{ isCreate ? 'Alta de usuario' : 'Actualiza la información del usuario' }}
        </p>
      </div>
    </div>

    <v-alert v-if="isCreate" type="info" variant="tonal" class="mb-4">
      El frontend no cuenta con una operación administrativa para crear usuarios. No se enviará
      ninguna solicitud de alta hasta que el backend exponga ese contrato.
    </v-alert>

    <v-row v-else-if="loading">
      <v-col cols="12" class="text-center pa-8">
        <v-progress-circular indeterminate color="primary" size="48" />
        <p class="mt-4 text-medium-emphasis">Cargando usuario...</p>
      </v-col>
    </v-row>

    <v-alert v-else-if="error" type="error" variant="tonal" class="mb-4">
      {{ error.message || 'No se pudo cargar el usuario.' }}
      <template #append>
        <v-btn variant="text" @click="loadUser">Reintentar</v-btn>
      </template>
    </v-alert>

    <v-card v-else rounded="lg">
      <v-card-title>Datos del usuario</v-card-title>
      <v-divider />
      <v-card-text>
        <v-form ref="formRef" @submit.prevent="saveUser">
          <v-row>
            <v-col cols="12" md="6">
              <v-text-field v-model="form.username" label="Nombre de usuario" disabled />
            </v-col>
            <v-col cols="12" md="6">
              <v-text-field
                v-model="form.email"
                label="Correo electrónico"
                type="email"
                :rules="[requiredRule]"
                required
              />
            </v-col>
            <v-col cols="12" md="6">
              <v-text-field v-model="form.first_name" label="Nombre" />
            </v-col>
            <v-col cols="12" md="6">
              <v-text-field v-model="form.last_name" label="Apellido" />
            </v-col>
            <v-col cols="12" md="6">
              <v-text-field v-model="form.phone" label="Teléfono" />
            </v-col>
          </v-row>
          <div class="d-flex justify-end ga-2">
            <v-btn variant="text" @click="router.push(`/users/${route.params.id}`)">Cancelar</v-btn>
            <v-btn color="primary" type="submit" :loading="saving">Guardar cambios</v-btn>
          </div>
        </v-form>
      </v-card-text>
    </v-card>
  </div>
</template>

<script setup>
import { computed, onMounted, reactive, ref } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { useUsersStore } from '@/stores/users'
import { useToast } from 'vue-toastification'

const route = useRoute()
const router = useRouter()
const usersStore = useUsersStore()
const toast = useToast()
const formRef = ref(null)
const loading = ref(false)
const saving = ref(false)
const error = ref(null)
const isCreate = computed(() => route.name === 'UserCreate')
const form = reactive({
  username: '',
  email: '',
  first_name: '',
  last_name: '',
  phone: '',
})

const requiredRule = value => Boolean(value) || 'Este campo es requerido'

const loadUser = async () => {
  loading.value = true
  error.value = null
  try {
    const result = await usersStore.fetchAdminUser(route.params.id)
    if (!result.success) {
      error.value = result.error || { message: 'No se encontró el usuario.' }
      return
    }

    const user = result.user
    Object.assign(form, {
      username: user.username || '',
      email: user.email || '',
      first_name: user.first_name || '',
      last_name: user.last_name || '',
      phone: user.phone || '',
    })
  } catch (loadError) {
    error.value = { message: loadError.message || 'No se pudo cargar el usuario.' }
  } finally {
    loading.value = false
  }
}

const saveUser = async () => {
  const validation = await formRef.value?.validate()
  if (!validation?.valid) return

  saving.value = true
  try {
    const result = await usersStore.updateAdminUser(route.params.id, {
      email: form.email,
      first_name: form.first_name,
      last_name: form.last_name,
      phone: form.phone,
    })
    if (!result.success) {
      toast.error(result.error?.message || 'No se pudieron guardar los cambios.')
      return
    }
    toast.success('Usuario actualizado correctamente')
    router.push(`/users/${route.params.id}`)
  } catch (saveError) {
    toast.error(saveError.message || 'No se pudieron guardar los cambios.')
  } finally {
    saving.value = false
  }
}

onMounted(() => {
  if (!isCreate.value) loadUser()
})
</script>
