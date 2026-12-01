<template>
  <div>
    <div class="mb-6">
      <h1 class="text-h4 font-weight-bold">Mi Perfil</h1>
      <p class="text-body-1 text-medium-emphasis">Consulta y actualiza tus datos personales</p>
    </div>

    <v-card rounded="lg">
      <v-card-title>Información de la cuenta</v-card-title>
      <v-divider />
      <v-card-text>
        <v-alert v-if="!authStore.user" type="warning" variant="tonal" class="mb-4">
          No hay información de perfil disponible.
        </v-alert>
        <v-form v-else @submit.prevent="saveProfile">
          <v-row>
            <v-col cols="12" md="6">
              <v-text-field v-model="form.first_name" label="Nombre" />
            </v-col>
            <v-col cols="12" md="6">
              <v-text-field v-model="form.last_name" label="Apellido" />
            </v-col>
            <v-col cols="12" md="6">
              <v-text-field v-model="form.email" label="Correo electrónico" type="email" />
            </v-col>
            <v-col cols="12" md="6">
              <v-text-field v-model="form.phone" label="Teléfono" />
            </v-col>
          </v-row>
          <div class="d-flex justify-end">
            <v-btn color="primary" type="submit" :loading="saving">Guardar cambios</v-btn>
          </div>
        </v-form>
      </v-card-text>
    </v-card>
  </div>
</template>

<script setup>
import { onMounted, reactive, ref } from 'vue'
import { useAuthStore } from '@/stores/auth'
import { useToast } from 'vue-toastification'

const authStore = useAuthStore()
const toast = useToast()
const saving = ref(false)
const form = reactive({ first_name: '', last_name: '', email: '', phone: '' })

const saveProfile = async () => {
  saving.value = true
  try {
    const result = await authStore.updateProfile({ ...form })
    if (!result.success) {
      toast.error(result.error?.message || 'No se pudo actualizar el perfil.')
    }
  } catch (error) {
    toast.error(error.message || 'No se pudo actualizar el perfil.')
  } finally {
    saving.value = false
  }
}

onMounted(() => {
  Object.assign(form, {
    first_name: authStore.user?.first_name || '',
    last_name: authStore.user?.last_name || '',
    email: authStore.user?.email || '',
    phone: authStore.user?.phone || '',
  })
})
</script>
