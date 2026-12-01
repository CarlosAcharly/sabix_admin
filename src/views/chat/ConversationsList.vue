<template>
  <div>
    <!-- Header -->
    <div class="d-flex align-center justify-space-between mb-6">
      <div>
        <h1 class="text-h4 font-weight-bold" style="color: #2d3748;">Conversaciones</h1>
        <p class="text-body-1 text-medium-emphasis">
          Monitorea todas las conversaciones del sistema
        </p>
      </div>
      <v-btn
        color="#6C3CE1"
        variant="outlined"
        prepend-icon="mdi-refresh"
        @click="loadConversations"
        :loading="chatStore.conversationsLoading"
      >
        Actualizar
      </v-btn>
    </div>

    <!-- Filtros -->
    <v-card rounded="lg" class="mb-6">
      <v-card-text>
        <v-row>
          <v-col cols="12" sm="6">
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
          <v-col cols="12" sm="6">
            <v-select
              v-model="filters.has_support"
              label="Soporte"
              :items="supportOptions"
              variant="outlined"
              density="compact"
              clearable
              @update:model-value="applyFilters"
            />
          </v-col>
        </v-row>
      </v-card-text>
    </v-card>

    <!-- Lista de conversaciones -->
    <v-card rounded="lg">
      <v-card-text class="pa-0">
        <div v-if="chatStore.conversationsLoading" class="text-center pa-8">
          <v-progress-circular indeterminate color="#6C3CE1" />
        </div>

        <v-alert
          v-else-if="chatStore.error"
          type="error"
          variant="tonal"
          class="ma-4"
        >
          {{ chatStore.error.message || 'No se pudieron cargar las conversaciones.' }}
          <template #append>
            <v-btn variant="text" @click="loadConversations">Reintentar</v-btn>
          </template>
        </v-alert>

        <div v-else-if="chatStore.conversations.length === 0" class="text-center pa-8">
          <v-icon icon="mdi-message-off" size="48" color="grey-lighten-1" />
          <p class="mt-2 text-medium-emphasis">No hay conversaciones</p>
        </div>

        <v-list v-else class="conversation-list">
          <v-list-item
            v-for="conv in chatStore.conversations"
            :key="conv.id"
            @click="openConversation(conv.id)"
          >
            <template v-slot:prepend>
              <v-avatar :color="conv.is_support_requested ? 'error' : 'primary'" size="44" class="mr-3">
                <v-icon :icon="conv.is_support_requested ? 'mdi-headset' : 'mdi-message-text'" color="white" />
              </v-avatar>
            </template>

            <v-list-item-title class="d-flex align-center flex-wrap">
              <span class="font-weight-bold">Pedido #{{ conv.order_id }}</span>
              <v-chip
                v-if="conv.is_support_requested"
                size="x-small"
                color="error"
                class="ml-2"
              >
                🆘 Soporte
              </v-chip>
              <v-chip
                :color="conv.is_active ? 'success' : 'grey'"
                size="x-small"
                class="ml-2"
              >
                {{ conv.is_active ? 'Activo' : 'Cerrado' }}
              </v-chip>
              <v-badge
                v-if="conv.unread_count > 0"
                :content="conv.unread_count"
                color="error"
                class="ml-2"
              />
            </v-list-item-title>

            <v-list-item-subtitle class="mt-1">
              <div class="d-flex align-center flex-wrap">
                <span class="text-caption">
                  👤 {{ conv.client_name }} • 
                  🏪 {{ conv.restaurant_name }}
                  <span v-if="conv.delivery_person_name"> • 🚚 {{ conv.delivery_person_name }}</span>
                </span>
              </div>
              <div v-if="conv.last_message" class="text-caption text-medium-emphasis mt-1">
                <strong>{{ conv.last_message.sender_name || 'Sistema' }}:</strong> 
                {{ conv.last_message.content }}
              </div>
              <div class="text-caption text-medium-emphasis mt-1">
                {{ conv.last_message?.time_ago || formatDate(conv.updated_at) }}
              </div>
            </v-list-item-subtitle>

            <template v-slot:append>
              <div class="d-flex align-center gap-1">
                <v-btn
                  icon
                  variant="text"
                  size="small"
                  color="#6C3CE1"
                  @click.stop="openConversation(conv.id)"
                >
                  <v-icon icon="mdi-eye" size="20" />
                </v-btn>
              </div>
            </template>
          </v-list-item>
        </v-list>
      </v-card-text>

      <!-- Paginación -->
      <v-divider v-if="!chatStore.error && chatStore.conversations.length > 0" />
      <v-card-text
        v-if="!chatStore.error && chatStore.conversations.length > 0"
        class="d-flex align-center justify-space-between flex-wrap gap-2"
      >
        <span class="text-caption text-medium-emphasis">
          Mostrando {{ chatStore.conversations.length }} de {{ chatStore.pagination.totalItems }} conversaciones
        </span>
        <v-pagination
          v-model="currentPage"
          :length="chatStore.pagination.totalPages"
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
import { useChatStore } from '@/stores/chat'

const router = useRouter()
const chatStore = useChatStore()

const currentPage = ref(1)

const filters = reactive({ ...chatStore.filters })

const statusOptions = [
  { title: 'Todas', value: '' },
  { title: 'Activas', value: true },
  { title: 'Cerradas', value: false },
]

const supportOptions = [
  { title: 'Todas', value: null },
  { title: 'Con soporte', value: true },
]

const loadConversations = async () => {
  await chatStore.fetchAdminConversations(currentPage.value)
}

const applyFilters = () => {
  chatStore.setFilters(filters)
  currentPage.value = 1
  loadConversations()
}

const changePage = (page) => {
  currentPage.value = page
  loadConversations()
}

const openConversation = (id) => {
  router.push(`/chat/${id}`)
}

const formatDate = (date) => {
  if (!date) return '-'
  return new Date(date).toLocaleDateString('es-ES', {
    day: '2-digit',
    month: '2-digit',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  })
}

onMounted(() => {
  loadConversations()
})
</script>

<style scoped>
.conversation-list .v-list-item {
  padding: 12px 16px;
  border-bottom: 1px solid rgba(0,0,0,0.05);
  cursor: pointer;
  transition: background 0.2s;
}

.conversation-list .v-list-item:hover {
  background: #f8f9fa;
}

.gap-1 {
  gap: 4px;
}
.gap-2 {
  gap: 8px;
}
</style>