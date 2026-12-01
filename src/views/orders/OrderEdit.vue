<template>
  <div>
    <div class="d-flex align-center mb-6">
      <v-btn icon variant="text" color="primary" class="mr-3" @click="router.push(`/orders/${route.params.id}`)">
        <v-icon icon="mdi-arrow-left" />
      </v-btn>
      <div>
        <h1 class="text-h4 font-weight-bold">Editar Pedido</h1>
        <p class="text-body-1 text-medium-emphasis">Actualiza el estado del pedido</p>
      </div>
    </div>

    <v-progress-linear v-if="loading" indeterminate color="primary" class="mb-4" />
    <v-alert v-else-if="error" type="error" variant="tonal" class="mb-4">
      {{ error.message || 'No se pudo cargar el pedido.' }}
      <template #append>
        <v-btn variant="text" @click="loadOrder">Reintentar</v-btn>
      </template>
    </v-alert>

    <v-card v-else-if="order" rounded="lg">
      <v-card-title>Pedido #{{ order.id }}</v-card-title>
      <v-divider />
      <v-card-text>
        <v-form ref="formRef" @submit.prevent="saveOrder">
          <v-select
            v-model="form.status"
            :items="statusOptions"
            label="Estado"
            item-title="title"
            item-value="value"
            required
          />
          <div class="d-flex justify-end ga-2">
            <v-btn variant="text" @click="router.push(`/orders/${route.params.id}`)">Cancelar</v-btn>
            <v-btn color="primary" type="submit" :loading="saving">Guardar cambios</v-btn>
          </div>
        </v-form>
      </v-card-text>
    </v-card>
  </div>
</template>

<script setup>
import { onMounted, reactive, ref } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { useOrdersStore } from '@/stores/orders'
import { useToast } from 'vue-toastification'

const route = useRoute()
const router = useRouter()
const ordersStore = useOrdersStore()
const toast = useToast()
const formRef = ref(null)
const order = ref(null)
const loading = ref(false)
const saving = ref(false)
const error = ref(null)
const form = reactive({ status: '' })
const statusOptions = [
  { title: 'Pendiente', value: 'pending' },
  { title: 'Confirmado', value: 'confirmed' },
  { title: 'Preparando', value: 'preparing' },
  { title: 'Listo', value: 'ready' },
  { title: 'En Camino', value: 'in_delivery' },
  { title: 'Entregado', value: 'delivered' },
  { title: 'Cancelado', value: 'cancelled' },
  { title: 'Rechazado', value: 'rejected' },
]

const loadOrder = async () => {
  loading.value = true
  error.value = null
  try {
    const result = await ordersStore.fetchAdminOrder(route.params.id)
    if (!result.success) {
      error.value = result.error || { message: 'No se encontró el pedido.' }
      return
    }
    order.value = result.order
    form.status = result.order.status || ''
  } catch (loadError) {
    error.value = { message: loadError.message || 'No se pudo cargar el pedido.' }
  } finally {
    loading.value = false
  }
}

const saveOrder = async () => {
  if (!form.status) {
    toast.error('Selecciona un estado para el pedido.')
    return
  }

  saving.value = true
  try {
    const result = await ordersStore.updateAdminOrder(route.params.id, { status: form.status })
    if (!result.success) {
      toast.error(result.error?.message || 'No se pudieron guardar los cambios.')
      return
    }
    toast.success('Pedido actualizado correctamente')
    router.push(`/orders/${route.params.id}`)
  } catch (saveError) {
    toast.error(saveError.message || 'No se pudieron guardar los cambios.')
  } finally {
    saving.value = false
  }
}

onMounted(loadOrder)
</script>
