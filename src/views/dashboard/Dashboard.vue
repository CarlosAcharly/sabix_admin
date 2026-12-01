<template>
  <div>
    <!-- Header -->
    <div class="d-flex align-center justify-space-between mb-6">
      <div>
        <h1 class="text-h4 font-weight-bold" style="color: #2d3748;">Dashboard</h1>
        <p class="text-body-1 text-medium-emphasis">
          Resumen general del ecosistema de delivery
        </p>
      </div>
      <v-btn color="#6C3CE1" prepend-icon="mdi-refresh" @click="refreshData" :loading="loading">
        Actualizar
      </v-btn>
    </div>

    <!-- Métricas -->
    <v-row>
      <v-col cols="12" sm="6" lg="3" v-for="metric in metrics" :key="metric.title">
        <v-card class="card-hover" rounded="lg">
          <v-card-text>
            <div class="d-flex align-center justify-space-between">
              <div>
                <span class="text-caption text-medium-emphasis">{{ metric.title }}</span>
                <h2 class="text-h3 font-weight-bold mt-1" style="color: #2d3748;">
                  {{ metric.value }}
                </h2>
                <div v-if="metric.trend" class="d-flex align-center mt-1">
                  <v-icon :color="metric.trend > 0 ? 'success' : 'error'" size="16">
                    {{ metric.trend > 0 ? 'mdi-arrow-up' : 'mdi-arrow-down' }}
                  </v-icon>
                  <span :class="metric.trend > 0 ? 'text-success' : 'text-error'" class="text-caption">
                    {{ Math.abs(metric.trend) }}%
                  </span>
                  <span class="text-caption text-medium-emphasis ml-1">vs mes anterior</span>
                </div>
              </div>
              <v-avatar size="56" color="#6C3CE1" style="opacity: 0.12;">
                <v-icon :icon="metric.icon" color="#6C3CE1" size="28" />
              </v-avatar>
            </div>
          </v-card-text>
        </v-card>
      </v-col>
    </v-row>

    <!-- Gráficos -->
    <v-row>
      <v-col cols="12" lg="8">
        <v-card rounded="lg">
          <v-card-title class="d-flex align-center">
            <span class="text-h6 font-weight-bold">Ventas y Pedidos</span>
            <v-spacer />
            <v-select
              v-model="chartPeriod"
              :items="periods"
              density="compact"
              variant="outlined"
              hide-details
              class="chart-select"
            />
          </v-card-title>
          <v-divider />
          <v-card-text>
            <div style="height: 300px;" class="d-flex align-center justify-center">
              <div class="text-center">
                <v-icon icon="mdi-chart-line" size="48" color="#6C3CE1" opacity="0.3" />
                <p class="text-medium-emphasis mt-2">Gráfico de ventas en desarrollo</p>
              </div>
            </div>
          </v-card-text>
        </v-card>
      </v-col>

      <v-col cols="12" lg="4">
        <v-card rounded="lg">
          <v-card-title>
            <span class="text-h6 font-weight-bold">Distribución de Usuarios</span>
          </v-card-title>
          <v-divider />
          <v-card-text>
            <div style="height: 300px;" class="d-flex align-center justify-center">
              <div class="text-center">
                <v-icon icon="mdi-chart-pie" size="48" color="#6C3CE1" opacity="0.3" />
                <p class="text-medium-emphasis mt-2">Gráfico en desarrollo</p>
              </div>
            </div>
          </v-card-text>
        </v-card>
      </v-col>
    </v-row>
  </div>
</template>

<script setup>
import { ref, onMounted } from 'vue'
import { useUsersStore } from '@/stores/users'

const usersStore = useUsersStore()
const loading = ref(false)
const chartPeriod = ref('week')

const periods = [
  { title: 'Semana', value: 'week' },
  { title: 'Mes', value: 'month' },
  { title: 'Año', value: 'year' },
]

const metrics = ref([
  { title: 'Usuarios Totales', value: '0', icon: 'mdi-account-multiple', trend: 0 },
  { title: 'Pedidos Hoy', value: '0', icon: 'mdi-cart', trend: 0 },
  { title: 'Ingresos del Mes', value: '$0', icon: 'mdi-currency-usd', trend: 0 },
  { title: 'Repartidores Activos', value: '0', icon: 'mdi-truck-delivery', trend: 0 },
])

const refreshData = async () => {
  loading.value = true
  try {
    const result = await usersStore.fetchAdminStats()
    if (result.success) {
      const stats = result.stats
      metrics.value = [
        { title: 'Usuarios Totales', value: stats.total_users || 0, icon: 'mdi-account-multiple', trend: 5 },
        { title: 'Pedidos Hoy', value: stats.today_orders || 0, icon: 'mdi-cart', trend: 8 },
        { title: 'Ingresos del Mes', value: `$${stats.monthly_revenue || 0}`, icon: 'mdi-currency-usd', trend: -2 },
        { title: 'Repartidores Activos', value: stats.active_deliveries || 0, icon: 'mdi-truck-delivery', trend: 15 },
      ]
    }
  } catch (error) {
    console.error('Error al cargar estadísticas:', error)
  } finally {
    loading.value = false
  }
}

onMounted(() => {
  refreshData()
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

.chart-select {
  max-width: 150px;
}
.chart-select :deep(.v-field) {
  border-radius: 50px !important;
}
</style>