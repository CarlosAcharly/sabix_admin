<template>
  <div>
    <div class="d-flex align-center mb-6">
      <v-btn icon variant="text" color="primary" class="mr-3" @click="router.push('/chat/support')">
        <v-icon icon="mdi-arrow-left" />
      </v-btn>
      <div>
        <h1 class="text-h4 font-weight-bold">
          Solicitud #{{ request?.id || route.params.id }}
        </h1>
        <p class="text-body-1 text-medium-emphasis">
          {{ request ? `Chat del pedido #${request.order_id}` : 'Detalle de solicitud de soporte' }}
        </p>
      </div>
    </div>

    <v-progress-linear v-if="loading" indeterminate color="primary" class="mb-4" />
    <v-alert v-else-if="error" type="error" variant="tonal" class="mb-4">
      {{ error.message || 'No se pudo cargar la solicitud.' }}
      <template #append>
        <v-btn variant="text" @click="loadRequest">Reintentar</v-btn>
      </template>
    </v-alert>

    <v-row v-else-if="request">
      <v-col cols="12" lg="7">
        <v-card rounded="lg" class="mb-4">
          <v-card-title class="d-flex align-center flex-wrap ga-2">
            <span>Información de la solicitud</span>
            <v-spacer />
            <v-chip :color="getStatusColor(request.status)" size="small">
              {{ request.status_display || request.status }}
            </v-chip>
            <v-chip :color="getPriorityColor(request.priority)" size="small">
              {{ request.priority_display || request.priority }}
            </v-chip>
          </v-card-title>
          <v-divider />
          <v-card-text>
            <v-row>
              <v-col cols="12" sm="6">
                <div class="text-caption text-medium-emphasis">Pedido</div>
                <v-btn
                  variant="text"
                  color="primary"
                  class="pa-0"
                  :to="`/orders/${request.order_id}`"
                >
                  #{{ request.order_id }}
                </v-btn>
              </v-col>
              <v-col cols="12" sm="6">
                <div class="text-caption text-medium-emphasis">Solicitado por</div>
                <div class="font-weight-medium">{{ request.requested_by_name || 'No especificado' }}</div>
              </v-col>
              <v-col cols="12" sm="6">
                <div class="text-caption text-medium-emphasis">Creado</div>
                <div class="font-weight-medium">{{ formatDate(request.created_at) }}</div>
              </v-col>
              <v-col cols="12" sm="6">
                <div class="text-caption text-medium-emphasis">Asignado a</div>
                <div class="font-weight-medium">{{ request.assigned_to_name || 'Sin asignar' }}</div>
              </v-col>
              <v-col cols="12">
                <div class="text-caption text-medium-emphasis">Motivo</div>
                <div class="text-body-1">{{ request.reason || 'Sin descripción.' }}</div>
              </v-col>
            </v-row>

            <v-alert
              v-if="request.assigned_to && request.assigned_to !== authStore.user?.id"
              type="info"
              variant="tonal"
              class="mt-4"
            >
              Esta solicitud está asignada a {{ request.assigned_to_name || 'otro administrador' }}.
            </v-alert>

            <div class="d-flex flex-wrap ga-2 mt-4">
              <v-btn
                v-if="request.assigned_to === authStore.user?.id && isActiveRequest"
                color="primary"
                prepend-icon="mdi-message-text"
                @click="openChat"
              >
                Abrir chat del pedido
              </v-btn>
              <v-btn
                v-else-if="!request.assigned_to && request.status === 'pending'"
                color="primary"
                prepend-icon="mdi-account-check"
                :loading="assigning"
                @click="assignToMeAndOpen"
              >
                Asignarme y abrir chat
              </v-btn>
            </div>
          </v-card-text>
        </v-card>
      </v-col>

      <v-col cols="12" lg="5">
        <v-card rounded="lg">
          <v-card-title>Gestionar solicitud</v-card-title>
          <v-divider />
          <v-card-text>
            <v-form @submit.prevent="saveRequest">
              <v-select
                v-model="form.status"
                :items="statusOptions"
                label="Estado"
                variant="outlined"
                density="comfortable"
              />
              <v-select
                v-model="form.priority"
                :items="priorityOptions"
                label="Prioridad"
                variant="outlined"
                density="comfortable"
              />
              <v-textarea
                v-model="form.resolution_notes"
                label="Notas de resolución"
                variant="outlined"
                rows="3"
                auto-grow
              />
              <div class="d-flex justify-end">
                <v-btn color="primary" type="submit" :loading="saving">
                  Guardar cambios
                </v-btn>
              </div>
            </v-form>
          </v-card-text>
        </v-card>
      </v-col>
    </v-row>
  </div>
</template>

<script setup>
import { computed, onMounted, reactive, ref } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { useChatStore } from '@/stores/chat'
import { useAuthStore } from '@/stores/auth'
import { useToast } from 'vue-toastification'

const route = useRoute()
const router = useRouter()
const chatStore = useChatStore()
const authStore = useAuthStore()
const toast = useToast()
const request = ref(null)
const loading = ref(false)
const saving = ref(false)
const assigning = ref(false)
const error = ref(null)
const form = reactive({ status: '', priority: '', resolution_notes: '' })
const isActiveRequest = computed(() => ['pending', 'in_progress'].includes(request.value?.status))

const statusOptions = [
  { title: 'Pendiente', value: 'pending' },
  { title: 'En progreso', value: 'in_progress' },
  { title: 'Resuelta', value: 'resolved' },
  { title: 'Cerrada', value: 'closed' },
]
const priorityOptions = [
  { title: 'Baja', value: 'low' },
  { title: 'Media', value: 'medium' },
  { title: 'Alta', value: 'high' },
  { title: 'Urgente', value: 'urgent' },
]

const getStatusColor = status => ({
  pending: 'warning',
  in_progress: 'info',
  resolved: 'success',
  closed: 'grey',
}[status] || 'grey')

const getPriorityColor = priority => ({
  low: 'grey',
  medium: 'info',
  high: 'warning',
  urgent: 'error',
}[priority] || 'grey')

const loadRequest = async () => {
  loading.value = true
  error.value = null
  try {
    const listResult = await chatStore.fetchSupportRequests()
    if (!listResult.success) {
      error.value = listResult.error || { message: 'No se pudieron cargar las solicitudes.' }
      return
    }

    const detailResult = await chatStore.fetchSupportRequest(route.params.id)
    if (!detailResult.success) {
      error.value = detailResult.error || { message: 'No se encontró la solicitud.' }
      return
    }

    const listData = chatStore.supportRequests.find(
      item => String(item.id) === String(route.params.id)
    )
    if (!listData) {
      error.value = { message: 'La solicitud no aparece en la lista del backend.' }
      return
    }

    request.value = { ...listData, ...detailResult.data }
    form.status = request.value.status || ''
    form.priority = request.value.priority || ''
    form.resolution_notes = request.value.resolution_notes || ''
  } catch (loadError) {
    error.value = { message: loadError.message || 'No se pudo cargar la solicitud.' }
  } finally {
    loading.value = false
  }
}

const saveRequest = async () => {
  saving.value = true
  try {
    const result = await chatStore.updateSupportRequest(route.params.id, { ...form })
    if (!result.success) {
      toast.error(result.error?.message || 'No se pudieron guardar los cambios.')
      return
    }
    request.value = { ...request.value, ...result.data }
  } catch (saveError) {
    toast.error(saveError.message || 'No se pudieron guardar los cambios.')
  } finally {
    saving.value = false
  }
}

const assignToMeAndOpen = async () => {
  assigning.value = true
  try {
    const result = await chatStore.updateSupportRequest(route.params.id, {
      assigned_to: authStore.user.id,
      status: 'in_progress',
    })
    if (!result.success) return

    request.value = {
      ...request.value,
      ...result.data,
      assigned_to: authStore.user.id,
      assigned_to_name: authStore.fullName,
    }
    openChat()
  } finally {
    assigning.value = false
  }
}

const openChat = () => {
  if (request.value?.conversation) {
    router.push(`/chat/${request.value.conversation}`)
  }
}

const formatDate = value => value ? new Date(value).toLocaleString('es-MX') : 'No especificada'

onMounted(loadRequest)
</script>
