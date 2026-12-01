import { defineStore } from 'pinia'
import { usersService } from '@/services/users.service'
import { handleApiError } from '@/services/api'
import { useToast } from 'vue-toastification'

const toast = useToast()

export const useUsersStore = defineStore('users', {
  state: () => ({
    users: [],
    currentUser: null,
    loading: false,
    error: null,
    pagination: {
      currentPage: 1,
      totalPages: 1,
      totalItems: 0,
      itemsPerPage: 10,
    },
    filters: {
      user_type: '',
      search: '',
      is_active: null,
      is_verified: null,
    },
    stats: {
      total_users: 0,
      total_clients: 0,
      total_deliveries: 0,
      total_restaurants: 0,
      total_admins: 0,
      active_users: 0,
      inactive_users: 0,
      verified_restaurants: 0,
      unverified_restaurants: 0,
      today_orders: 0,
      monthly_revenue: 0,
      active_deliveries: 0,
    },
  }),

  getters: {
    getUsersByType: (state) => (type) => {
      return state.users.filter(user => user.user_type === type)
    },
    totalUsers: (state) => state.pagination.totalItems,
    clients: (state) => state.users.filter(user => user.user_type === 'client'),
    deliveryDrivers: (state) => state.users.filter(user => user.user_type === 'delivery'),
    restaurants: (state) => state.users.filter(user => user.user_type === 'restaurant'),
    admins: (state) => state.users.filter(user => user.user_type === 'admin'),
    activeUsers: (state) => state.users.filter(user => user.is_active),
    inactiveUsers: (state) => state.users.filter(user => !user.is_active),
    verifiedRestaurants: (state) => state.users.filter(
      user => user.user_type === 'restaurant' && user.is_restaurant_verified
    ),
  },

  actions: {
    // ============ ADMIN - LISTAR USUARIOS ============
    async fetchAdminUsers(page = 1, filters = this.filters) {
      this.loading = true
      this.error = null
      try {
        const params = {
          page,
          page_size: this.pagination.itemsPerPage,
          ...filters,
        }
        // Remover filtros vacíos
        Object.keys(params).forEach(key => {
          if (params[key] === '' || params[key] === null || params[key] === undefined) {
            delete params[key]
          }
        })

        const response = await usersService.getAdminUsers(params)
        const users = Array.isArray(response.data) ? response.data : response.data.results
        if (!Array.isArray(users)) {
          throw new Error('La respuesta de usuarios tiene un formato inesperado')
        }
        this.users = users
        const totalItems = Array.isArray(response.data)
          ? response.data.length
          : (response.data.count ?? users.length)
        this.pagination = {
          currentPage: page,
          totalPages: Math.ceil(totalItems / this.pagination.itemsPerPage) || 1,
          totalItems,
          itemsPerPage: this.pagination.itemsPerPage,
        }
        return { success: true, data: response.data }
      } catch (error) {
        this.error = handleApiError(error)
        toast.error(this.error.message || 'Error al cargar usuarios')
        return { success: false, error: this.error }
      } finally {
        this.loading = false
      }
    },

    // ============ ADMIN - FILTRAR USUARIOS ============
    async filterAdminUsers(filters = {}) {
      this.loading = true
      this.error = null
      try {
        const response = await usersService.filterAdminUsers(filters)
        this.users = response.data.results || response.data
        return { success: true, data: response.data }
      } catch (error) {
        this.error = handleApiError(error)
        toast.error(this.error.message || 'Error al filtrar usuarios')
        return { success: false, error: this.error }
      } finally {
        this.loading = false
      }
    },

    // ============ ADMIN - OBTENER DETALLE ============
    async fetchAdminUser(id) {
      this.loading = true
      this.error = null
      try {
        const response = await usersService.getAdminUser(id)
        this.currentUser = response.data
        return { success: true, user: response.data }
      } catch (error) {
        this.error = handleApiError(error)
        toast.error(this.error.message || 'Error al cargar usuario')
        return { success: false, error: this.error }
      } finally {
        this.loading = false
      }
    },

    // ============ ADMIN - ACTUALIZAR USUARIO ============
    async updateAdminUser(id, data) {
      this.loading = true
      this.error = null
      try {
        const response = await usersService.updateAdminUser(id, data)
        // Actualizar en la lista si existe
        const index = this.users.findIndex(u => u.id === id)
        if (index !== -1) {
          this.users[index] = response.data
        }
        if (this.currentUser?.id === id) {
          this.currentUser = response.data
        }
        toast.success('Usuario actualizado correctamente')
        return { success: true, user: response.data }
      } catch (error) {
        this.error = handleApiError(error)
        toast.error(this.error.message || 'Error al actualizar usuario')
        return { success: false, error: this.error }
      } finally {
        this.loading = false
      }
    },

    // ============ ADMIN - ELIMINAR USUARIO ============
    async deleteAdminUser(id) {
      this.loading = true
      this.error = null
      try {
        await usersService.deleteAdminUser(id)
        this.users = this.users.filter(u => u.id !== id)
        if (this.currentUser?.id === id) {
          this.currentUser = null
        }
        toast.success('Usuario eliminado correctamente')
        return { success: true }
      } catch (error) {
        this.error = handleApiError(error)
        toast.error(this.error.message || 'Error al eliminar usuario')
        return { success: false, error: this.error }
      } finally {
        this.loading = false
      }
    },

    // ============ ADMIN - ACTIVAR/DESACTIVAR ============
    async toggleUserActive(id) {
      this.loading = true
      this.error = null
      try {
        const response = await usersService.toggleUserActive(id)
        const index = this.users.findIndex(u => u.id === id)
        if (index !== -1) {
          this.users[index] = response.data
        }
        if (this.currentUser?.id === id) {
          this.currentUser = response.data
        }
        toast.success('Estado del usuario actualizado')
        return { success: true, user: response.data }
      } catch (error) {
        this.error = handleApiError(error)
        toast.error(this.error.message || 'Error al cambiar estado')
        return { success: false, error: this.error }
      } finally {
        this.loading = false
      }
    },

    // ============ ADMIN - VERIFICAR/DESVERIFICAR RESTAURANTE ============
    async toggleUserVerify(id) {
      this.loading = true
      this.error = null
      try {
        const response = await usersService.toggleUserVerify(id)
        const index = this.users.findIndex(u => u.id === id)
        if (index !== -1) {
          this.users[index] = response.data
        }
        if (this.currentUser?.id === id) {
          this.currentUser = response.data
        }
        toast.success('Verificación del restaurante actualizada')
        return { success: true, user: response.data }
      } catch (error) {
        this.error = handleApiError(error)
        toast.error(this.error.message || 'Error al verificar restaurante')
        return { success: false, error: this.error }
      } finally {
        this.loading = false
      }
    },

    // ============ ADMIN - ESTADÍSTICAS ============
    async fetchAdminStats() {
      this.loading = true
      this.error = null
      try {
        const response = await usersService.getAdminStats()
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
            total_users: 1284,
            total_clients: 850,
            total_deliveries: 120,
            total_restaurants: 314,
            total_admins: 0,
            active_users: 1100,
            inactive_users: 184,
            verified_restaurants: 280,
            unverified_restaurants: 34,
            today_orders: 156,
            monthly_revenue: 34567,
            active_deliveries: 43,
          }
          toast.info('Usando datos de demostración')
          return { success: true, stats: this.stats }
        }
        return { success: false, error: this.error }
      } finally {
        this.loading = false
      }
    },

    // ============ MÉTODOS LEGACY (Compatibilidad) ============
    async fetchUsers(page = 1) {
      return this.fetchAdminUsers(page)
    },

    async fetchUser(id) {
      return this.fetchAdminUser(id)
    },

    async updateUser(id, data) {
      return this.updateAdminUser(id, data)
    },

    async toggleUserStatus(id) {
      return this.toggleUserActive(id)
    },

    async toggleRestaurantVerification(id) {
      return this.toggleUserVerify(id)
    },

    async getStats() {
      try {
        const response = await usersService.getStats()
        return { success: true, stats: response.data }
      } catch (error) {
        const errorData = handleApiError(error)
        console.error('Error al obtener estadísticas:', errorData)
        return { success: false, error: errorData }
      }
    },

    setFilters(filters) {
      this.filters = { ...this.filters, ...filters }
    },

    clearFilters() {
      this.filters = {
        user_type: '',
        search: '',
        is_active: null,
        is_verified: null,
      }
    },

    // ============ RESET STATE ============
    resetState() {
      this.users = []
      this.currentUser = null
      this.loading = false
      this.error = null
      this.pagination = {
        currentPage: 1,
        totalPages: 1,
        totalItems: 0,
        itemsPerPage: 10,
      }
      this.filters = {
        user_type: '',
        search: '',
        is_active: null,
        is_verified: null,
      }
      this.stats = {
        total_users: 0,
        total_clients: 0,
        total_deliveries: 0,
        total_restaurants: 0,
        total_admins: 0,
        active_users: 0,
        inactive_users: 0,
        verified_restaurants: 0,
        unverified_restaurants: 0,
        today_orders: 0,
        monthly_revenue: 0,
        active_deliveries: 0,
      }
    },
  },
})