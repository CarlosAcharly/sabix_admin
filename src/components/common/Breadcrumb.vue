<template>
  <div class="admin-breadcrumb mb-5">
    <span class="text-body-2">
      <v-icon icon="mdi-home-outline" size="17" color="#6C3CE1" class="mr-1" />
      Inicio <span class="breadcrumb-divider">/</span> <strong>{{ currentPage }}</strong>
    </span>
  </div>
</template>

<script setup>
import { computed } from 'vue'
import { useRoute } from 'vue-router'

const route = useRoute()

const currentPage = computed(() => {
  const path = route.path
  const names = {
    '/dashboard': 'Dashboard',
    '/users': 'Usuarios',
    '/restaurants': 'Restaurantes',
    '/deliveries': 'Repartidores',
    '/orders': 'Pedidos',
    '/reports': 'Reportes',
  }
  return names[path] || 'Dashboard'
})
</script>