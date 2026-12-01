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
            <div style="height: 300px;">
              <canvas ref="salesChartCanvas" />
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
            <div style="height: 300px;">
              <canvas ref="usersChartCanvas" />
            </div>
          </v-card-text>
        </v-card>
      </v-col>
    </v-row>
  </div>
</template>

<script setup>
import { ref, onMounted, onBeforeUnmount, watch, nextTick } from 'vue'
import Chart from 'chart.js/auto'
import { useUsersStore } from '@/stores/users'
import { useOrdersStore } from '@/stores/orders'
import { useToast } from 'vue-toastification'

const usersStore = useUsersStore()
const ordersStore = useOrdersStore()
const toast = useToast()
const loading = ref(false)
const chartPeriod = ref('week')
const salesChartCanvas = ref(null)
const usersChartCanvas = ref(null)
let salesChart = null
let usersChart = null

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

const numberValue = (value) => {
  const number = Number(value)
  return Number.isFinite(number) ? number : 0
}

const formatCurrency = (value) => {
  return new Intl.NumberFormat('es-MX', {
    style: 'currency',
    currency: 'MXN',
    maximumFractionDigits: 0,
  }).format(numberValue(value))
}

const trendValue = (value) => numberValue(value) || 0

const buildCharts = () => {
  const orderStats = ordersStore.stats || {}
  const userStats = usersStore.stats || {}

  const salesData = Array.isArray(orderStats.orders_by_day)
    ? orderStats.orders_by_day
    : []

  const salesLabels = salesData.map(item =>
    item.day
      ? new Intl.DateTimeFormat('es-MX', { day: '2-digit', month: 'short' })
        .format(new Date(`${item.day}T00:00:00`))
      : item.label || item.period || ''
  )
  const salesOrders = salesData.map(item => numberValue(item.count ?? item.orders))
  const salesRevenue = salesData.map(item =>
    numberValue(item.total_revenue ?? item.revenue)
  )

  if (salesChart) salesChart.destroy()
  if (salesChartCanvas.value) {
    salesChart = new Chart(salesChartCanvas.value, {
      type: 'bar',
      data: {
        labels: salesLabels,
        datasets: [
          {
            type: 'bar',
            label: 'Pedidos',
            data: salesOrders,
            backgroundColor: 'rgba(108, 60, 225, 0.16)',
            borderColor: '#6C3CE1',
            borderWidth: 2,
            borderRadius: 8,
            yAxisID: 'yOrders',
          },
          {
            type: 'line',
            label: 'Ingresos',
            data: salesRevenue,
            borderColor: '#22C55E',
            backgroundColor: 'rgba(34, 197, 94, 0.12)',
            tension: 0.35,
            fill: true,
            yAxisID: 'yRevenue',
          },
        ],
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        interaction: { mode: 'index', intersect: false },
        plugins: {
          legend: { position: 'bottom' },
        },
        scales: {
          yOrders: {
            beginAtZero: true,
            position: 'left',
            ticks: { precision: 0 },
            grid: { color: 'rgba(45, 55, 72, 0.06)' },
          },
          yRevenue: {
            beginAtZero: true,
            position: 'right',
            grid: { display: false },
            ticks: {
              callback: (value) => `$${numberValue(value).toLocaleString('es-MX')}`,
            },
          },
        },
      },
    })
  }

  const userDistribution = [
    numberValue(userStats.total_clients),
    numberValue(userStats.total_restaurants),
    numberValue(userStats.total_deliveries),
    numberValue(userStats.total_admins),
  ]

  if (usersChart) usersChart.destroy()
  if (usersChartCanvas.value) {
    usersChart = new Chart(usersChartCanvas.value, {
      type: 'doughnut',
      data: {
        labels: ['Clientes', 'Restaurantes', 'Repartidores', 'Administradores'],
        datasets: [{
          data: userDistribution,
          backgroundColor: ['#6C3CE1', '#22C55E', '#F59E0B', '#3B82F6'],
          borderWidth: 0,
          hoverOffset: 6,
        }],
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        cutout: '68%',
        plugins: {
          legend: {
            position: 'bottom',
            labels: { usePointStyle: true, padding: 16 },
          },
        },
      },
    })
  }
}

const refreshData = async () => {
  loading.value = true
  try {
    const [userResult, orderResult] = await Promise.all([
      usersStore.fetchAdminStats(),
      ordersStore.fetchAdminStats({ period: chartPeriod.value }),
    ])

    if (!userResult.success && !orderResult.success) {
      toast.error('No fue posible cargar los datos del dashboard')
      return
    }

    const stats = userResult.stats || usersStore.stats
    const orderStats = orderResult.stats || ordersStore.stats

    metrics.value = [
      {
        title: 'Usuarios Totales',
        value: numberValue(stats.total_users).toLocaleString('es-MX'),
        icon: 'mdi-account-multiple',
        trend: trendValue(stats.users_growth),
      },
      {
        title: 'Pedidos Hoy',
        value: numberValue(stats.today_orders || orderStats.today_orders).toLocaleString('es-MX'),
        icon: 'mdi-cart',
        trend: trendValue(stats.orders_growth || orderStats.orders_growth),
      },
      {
        title: 'Ingresos del Mes',
        value: formatCurrency(stats.monthly_revenue ?? orderStats.total_revenue),
        icon: 'mdi-currency-usd',
        trend: trendValue(stats.revenue_growth || orderStats.revenue_growth),
      },
      {
        title: 'Repartidores Activos',
        value: numberValue(stats.active_deliveries).toLocaleString('es-MX'),
        icon: 'mdi-truck-delivery',
        trend: trendValue(stats.deliveries_growth),
      },
    ]

    await nextTick()
    buildCharts()
  } catch (error) {
    console.error('Error al cargar estadísticas:', error)
    toast.error('Ocurrió un error al actualizar el dashboard')
  } finally {
    loading.value = false
  }
}

watch(chartPeriod, () => {
  refreshData()
})

onMounted(() => {
  refreshData()
})

onBeforeUnmount(() => {
  if (salesChart) salesChart.destroy()
  if (usersChart) usersChart.destroy()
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