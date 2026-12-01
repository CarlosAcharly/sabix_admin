import { defineStore } from 'pinia'
import { deliveryService } from '@/services/delivery.service'
import { handleApiError } from '@/services/api'
import { useToast } from 'vue-toastification'

const toast = useToast()

export const useDeliveryStore = defineStore('delivery', {
  state: () => ({
    // Repartidores disponibles
    availableDeliveryPeople: [],
    
    // Asignaciones
    assignments: [],
    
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
    
  }),

  getters: {
    // Repartidores disponibles
    availableList: (state) => state.availableDeliveryPeople,
    availableCount: (state) => state.availableDeliveryPeople.length,
    
    // Asignaciones por estado
    pendingAssignments: (state) => state.assignments.filter(a => a.status === 'pending'),
    acceptedAssignments: (state) => state.assignments.filter(a => a.status === 'accepted'),
    rejectedAssignments: (state) => state.assignments.filter(a => a.status === 'rejected'),
    expiredAssignments: (state) => state.assignments.filter(a => a.status === 'expired'),
    
  },

  actions: {
    // ============ BUSCAR REPARTIDORES CERCANOS - HU-ASIG-001 ============
    async findNearestDeliveryPeople(data) {
      this.loading = true
      this.error = null
      try {
        const response = await deliveryService.findNearestDeliveryPeople(data)
        this.availableDeliveryPeople = response.data.available_delivery_people || []
        return { 
          success: true, 
          data: response.data,
          count: response.data.count || 0,
          order: response.data.order
        }
      } catch (error) {
        this.error = handleApiError(error)
        toast.error(this.error.message || 'Error al buscar repartidores')
        return { success: false, error: this.error }
      } finally {
        this.loading = false
      }
    },

    // ============ ASIGNAR REPARTIDOR MANUALMENTE - HU-ASIG-002 ============
    async assignManually(data) {
      this.loading = true
      this.error = null
      try {
        const response = await deliveryService.assignDeliveryManually(data)
        toast.success(response.data.message || 'Repartidor asignado exitosamente')
        return { success: true, data: response.data }
      } catch (error) {
        this.error = handleApiError(error)
        toast.error(this.error.message || 'Error al asignar repartidor')
        return { success: false, error: this.error }
      } finally {
        this.loading = false
      }
    },

    // ============ ASIGNACIÓN AUTOMÁTICA - HU-ASIG-003 ============
    async assignAutomatically(data) {
      this.loading = true
      this.error = null
      try {
        const response = await deliveryService.assignDeliveryAutomatically(data)
        toast.success(response.data.message || 'Repartidor asignado automáticamente')
        return { success: true, data: response.data }
      } catch (error) {
        this.error = handleApiError(error)
        toast.error(this.error.message || 'Error en asignación automática')
        return { success: false, error: this.error }
      } finally {
        this.loading = false
      }
    },

    // ============ OBTENER HISTORIAL DE ASIGNACIONES - HU-ASIG-005 ============
    async fetchAssignments(page = 1) {
      this.loading = true
      this.error = null
      try {
        const params = {
          page,
          page_size: this.pagination.itemsPerPage,
        }

        const response = await deliveryService.getAssignments(params)
        const assignments = Array.isArray(response.data) ? response.data : response.data.results
        if (!Array.isArray(assignments)) {
          throw new Error('La respuesta de asignaciones tiene un formato inesperado')
        }
        this.assignments = assignments
        const totalItems = Array.isArray(response.data)
          ? response.data.length
          : (response.data.count ?? assignments.length)
        this.pagination = {
          currentPage: page,
          totalPages: Math.ceil(totalItems / this.pagination.itemsPerPage) || 1,
          totalItems,
          itemsPerPage: this.pagination.itemsPerPage,
        }
        return { success: true, data: response.data }
      } catch (error) {
        this.error = handleApiError(error)
        toast.error(this.error.message || 'Error al cargar historial')
        return { success: false, error: this.error }
      } finally {
        this.loading = false
      }
    },

    // ============ RESET ============
    resetState() {
      this.availableDeliveryPeople = []
      this.assignments = []
      this.loading = false
      this.error = null
      this.pagination = {
        currentPage: 1,
        totalPages: 1,
        totalItems: 0,
        itemsPerPage: 10,
      }
    },
  },
})