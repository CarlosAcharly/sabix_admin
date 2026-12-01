import api from './api'

export const deliveriesService = {
  // Obtener todos los repartidores
  getDeliveries(params = {}) {
    return api.get('/deliveries/', { params })
  },

  // Obtener repartidor por ID
  getDelivery(id) {
    return api.get(`/deliveries/${id}/`)
  },

  // Obtener ubicación actual
  getCurrentLocation(id) {
    return api.get(`/deliveries/${id}/location/`)
  },

  // Obtener historial de entregas
  getDeliveryHistory(id) {
    return api.get(`/deliveries/${id}/history/`)
  },

  // Obtener estadísticas de rendimiento
  getPerformance(id) {
    return api.get(`/deliveries/${id}/performance/`)
  },

  // Asignar pedido a repartidor
  assignOrder(deliveryId, orderId) {
    return api.post(`/deliveries/${deliveryId}/assign-order/`, { order_id: orderId })
  },

  // Desasignar pedido
  unassignOrder(deliveryId, orderId) {
    return api.post(`/deliveries/${deliveryId}/unassign-order/`, { order_id: orderId })
  },

  // Obtener estadísticas generales
  getStats() {
    return api.get('/deliveries/stats/')
  },
}