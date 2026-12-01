import { defineStore } from 'pinia'
import { ordersService } from '@/services/orders.service'
import { handleApiError } from '@/services/api'
import { useToast } from 'vue-toastification'

const toast = useToast()

export const useOrdersStore = defineStore('orders', {
  state: () => ({
    // Lista de pedidos
    orders: [],
    currentOrder: null,
    
    // Estados de carga
    loading: false,
    error: null,
    
    // Paginación
    pagination: {
      currentPage: 1,
      totalPages: 1,
      totalItems: 0,
      itemsPerPage: 10,
    },
    
    // Filtros
    filters: {
      status: '',
      restaurant: '',
      client: '',
      delivery_person: '',
      date_from: '',
      date_to: '',
      search: '',
    },
    
    // Estadísticas
    stats: {
      total_orders: 0,
      pending_orders: 0,
      in_progress_orders: 0,
      delivered_orders: 0,
      cancelled_orders: 0,
      total_revenue: 0,
      avg_delivery_time: 0,
      status_distribution: [],
      orders_by_day: [],
      top_restaurants: [],
      top_delivery_people: [],
    },
  }),

  getters: {
    // Pedidos por estado
    pendingOrders: (state) => state.orders.filter(o => o.status === 'pending'),
    confirmedOrders: (state) => state.orders.filter(o => o.status === 'confirmed'),
    preparingOrders: (state) => state.orders.filter(o => o.status === 'preparing'),
    readyOrders: (state) => state.orders.filter(o => o.status === 'ready'),
    inDeliveryOrders: (state) => state.orders.filter(o => o.status === 'in_delivery'),
    deliveredOrders: (state) => state.orders.filter(o => o.status === 'delivered'),
    cancelledOrders: (state) => state.orders.filter(o => o.status === 'cancelled'),
    rejectedOrders: (state) => state.orders.filter(o => o.status === 'rejected'),
    
    // Total de pedidos
    totalOrders: (state) => state.pagination.totalItems,
    
    // Resumen de estados para dashboard
    statusSummary: (state) => ({
      pending: state.orders.filter(o => o.status === 'pending').length,
      confirmed: state.orders.filter(o => o.status === 'confirmed').length,
      preparing: state.orders.filter(o => o.status === 'preparing').length,
      ready: state.orders.filter(o => o.status === 'ready').length,
      in_delivery: state.orders.filter(o => o.status === 'in_delivery').length,
      delivered: state.orders.filter(o => o.status === 'delivered').length,
      cancelled: state.orders.filter(o => o.status === 'cancelled').length,
      rejected: state.orders.filter(o => o.status === 'rejected').length,
    }),
  },

  actions: {
    // ============ ADMIN - LISTAR PEDIDOS ============
    async fetchAdminOrders(page = 1) {
      this.loading = true
      this.error = null
      try {
        const params = {
          page,
          page_size: this.pagination.itemsPerPage,
          ...this.filters,
        }
        // Remover filtros vacíos
        Object.keys(params).forEach(key => {
          if (params[key] === '' || params[key] === null || params[key] === undefined) {
            delete params[key]
          }
        })

        const response = await ordersService.getAdminOrders(params)
        this.orders = response.data.results || response.data
        this.pagination = {
          currentPage: page,
          totalPages: Math.ceil(response.data.count / this.pagination.itemsPerPage) || 1,
          totalItems: response.data.count || response.data.length,
          itemsPerPage: this.pagination.itemsPerPage,
        }
        return { success: true, data: response.data }
      } catch (error) {
        this.error = handleApiError(error)
        toast.error(this.error.message || 'Error al cargar pedidos')
        return { success: false, error: this.error }
      } finally {
        this.loading = false
      }
    },

    // ============ ADMIN - OBTENER DETALLE ============
    async fetchAdminOrder(id) {
      this.loading = true
      this.error = null
      try {
        const response = await ordersService.getAdminOrder(id)
        this.currentOrder = response.data
        return { success: true, order: response.data }
      } catch (error) {
        this.error = handleApiError(error)
        toast.error(this.error.message || 'Error al cargar pedido')
        return { success: false, error: this.error }
      } finally {
        this.loading = false
      }
    },

    // ============ ADMIN - ACTUALIZAR PEDIDO ============
    async updateAdminOrder(id, data) {
      this.loading = true
      this.error = null
      try {
        const response = await ordersService.updateAdminOrder(id, data)
        const index = this.orders.findIndex(o => o.id === id)
        if (index !== -1) {
          this.orders[index] = response.data
        }
        if (this.currentOrder?.id === id) {
          this.currentOrder = response.data
        }
        toast.success('Pedido actualizado correctamente')
        return { success: true, order: response.data }
      } catch (error) {
        this.error = handleApiError(error)
        toast.error(this.error.message || 'Error al actualizar pedido')
        return { success: false, error: this.error }
      } finally {
        this.loading = false
      }
    },

    // ============ ADMIN - ESTADÍSTICAS ============
    async fetchAdminStats(params = {}) {
      this.loading = true
      this.error = null
      try {
        const response = await ordersService.getAdminStats(params)
        this.stats = {
          ...this.stats,
          ...response.data,
        }
        return { success: true, stats: response.data }
      } catch (error) {
        this.error = handleApiError(error)
        console.error('Error al cargar estadísticas:', this.error)
        // Si falla, usar datos mock para desarrollo
        if (import.meta.env.VITE_ENVIRONMENT === 'development') {
          this.stats = {
            total_orders: 156,
            pending_orders: 8,
            in_progress_orders: 12,
            delivered_orders: 120,
            cancelled_orders: 10,
            rejected_orders: 6,
            total_revenue: 5432.50,
            avg_delivery_time: 28.5,
            status_distribution: [
              { status: 'pending', count: 8, percentage: 5.1 },
              { status: 'confirmed', count: 5, percentage: 3.2 },
              { status: 'preparing', count: 4, percentage: 2.6 },
              { status: 'ready', count: 3, percentage: 1.9 },
              { status: 'in_delivery', count: 12, percentage: 7.7 },
              { status: 'delivered', count: 120, percentage: 76.9 },
              { status: 'cancelled', count: 10, percentage: 6.4 },
            ],
            orders_by_day: [
              { day: '2026-07-05', count: 15, total_revenue: 525.50 },
              { day: '2026-07-06', count: 18, total_revenue: 630.00 },
              { day: '2026-07-07', count: 12, total_revenue: 420.00 },
            ],
            top_restaurants: [
              { name: 'Pizzería El Buen Sabor', orders: 30, revenue: 1050.50 },
              { name: 'Sushi Express', orders: 25, revenue: 875.00 },
            ],
            top_delivery_people: [
              { name: 'Juan Repartidor', deliveries: 40, average_time: 20.5 },
              { name: 'Ana Repartidora', deliveries: 35, average_time: 18.0 },
            ],
          }
          toast.info('Usando datos de demostración')
          return { success: true, stats: this.stats }
        }
        return { success: false, error: this.error }
      } finally {
        this.loading = false
      }
    },

    // ============ FILTROS ============
    setFilters(filters) {
      this.filters = { ...this.filters, ...filters }
    },

    clearFilters() {
      this.filters = {
        status: '',
        restaurant: '',
        client: '',
        delivery_person: '',
        date_from: '',
        date_to: '',
        search: '',
      }
    },

    // ============ RESET ============
    resetState() {
      this.orders = []
      this.currentOrder = null
      this.loading = false
      this.error = null
      this.pagination = {
        currentPage: 1,
        totalPages: 1,
        totalItems: 0,
        itemsPerPage: 10,
      }
      this.filters = {
        status: '',
        restaurant: '',
        client: '',
        delivery_person: '',
        date_from: '',
        date_to: '',
        search: '',
      }
      this.stats = {
        total_orders: 0,
        pending_orders: 0,
        in_progress_orders: 0,
        delivered_orders: 0,
        cancelled_orders: 0,
        total_revenue: 0,
        avg_delivery_time: 0,
        status_distribution: [],
        orders_by_day: [],
        top_restaurants: [],
        top_delivery_people: [],
      }
    },
  },
})