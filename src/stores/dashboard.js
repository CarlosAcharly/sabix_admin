import { defineStore } from 'pinia'
import { usersService } from '@/services/users.service'
import { ordersService } from '@/services/orders.service'
import { deliveriesService } from '@/services/deliveries.service'
import { handleApiError } from '@/services/api'

export const useDashboardStore = defineStore('dashboard', {
  state: () => ({
    metrics: {},
    recentOrders: [],
    recentActivity: [],
    loading: false,
    stats: {
      users: {},
      orders: {},
      deliveries: {},
      revenue: {},
    },
  }),

  actions: {
    async fetchMetrics() {
      this.loading = true
      try {
        const [usersStats, ordersStats, deliveriesStats] = await Promise.all([
          usersService.getStats(),
          ordersService.getStats(),
          deliveriesService.getStats(),
        ])

        this.stats.users = usersStats.data
        this.stats.orders = ordersStats.data
        this.stats.deliveries = deliveriesStats.data

        // Procesar métricas para el dashboard
        this.metrics = {
          totalUsers: usersStats.data.total || 0,
          totalOrders: ordersStats.data.total || 0,
          totalRevenue: ordersStats.data.revenue || 0,
          activeDeliveries: deliveriesStats.data.active || 0,
        }

        return { success: true }
      } catch (error) {
        const errorData = handleApiError(error)
        console.error('Error al cargar métricas:', errorData)
        return { success: false, error: errorData }
      } finally {
        this.loading = false
      }
    },

    async fetchRecentOrders() {
      try {
        const response = await ordersService.getOrders({ limit: 5, ordering: '-created_at' })
        this.recentOrders = response.data.results || response.data
        return { success: true }
      } catch (error) {
        const errorData = handleApiError(error)
        console.error('Error al cargar pedidos recientes:', errorData)
        return { success: false, error: errorData }
      }
    },

    async fetchActivity() {
      try {
        // Implementar endpoint de actividad
        // Por ahora usamos datos de ejemplo
        this.recentActivity = []
        return { success: true }
      } catch (error) {
        const errorData = handleApiError(error)
        console.error('Error al cargar actividad:', errorData)
        return { success: false, error: errorData }
      }
    },
  },
})