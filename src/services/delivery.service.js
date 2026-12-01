import api from './api'

export const deliveryService = {
  // ============ BÚSQUEDA DE REPARTIDORES ============
  
  // POST /api/v1/orders/delivery/find-nearest/ - Buscar repartidores cercanos - HU-ASIG-001
  findNearestDeliveryPeople(data) {
    return api.post('/orders/delivery/find-nearest/', data)
  },

  // ============ ASIGNACIÓN DE REPARTIDORES ============
  
  // POST /api/v1/orders/delivery/assign/ - Asignar repartidor manualmente - HU-ASIG-002
  assignDeliveryManually(data) {
    return api.post('/orders/delivery/assign/', data)
  },

  // POST /api/v1/orders/delivery/auto-assign/ - Asignación automática - HU-ASIG-003
  assignDeliveryAutomatically(data) {
    return api.post('/orders/delivery/auto-assign/', data)
  },

  // ============ HISTORIAL DE ASIGNACIONES ============
  
  // GET /api/v1/orders/admin/assignments/ - Historial de asignaciones - HU-ASIG-005
  getAssignments(params = {}) {
    return api.get('/orders/admin/assignments/', { params })
  },

  // ============ ACCIONES DEL REPARTIDOR ============
  
  // POST /api/v1/orders/delivery/orders/{id}/accept/ - Aceptar pedido - HU-ASIG-008
  acceptDeliveryOrder(orderId, data) {
    return api.post(`/orders/delivery/orders/${orderId}/accept/`, data)
  },

  // POST /api/v1/orders/delivery/orders/{id}/reject/ - Rechazar pedido
  rejectDeliveryOrder(orderId, data) {
    return api.post(`/orders/delivery/orders/${orderId}/reject/`, data)
  },

  // POST /api/v1/orders/delivery/location/ - Actualizar ubicación - HU-ASIG-007
  updateDeliveryLocation(data) {
    return api.post('/orders/delivery/location/', data)
  },

  // GET /api/v1/orders/delivery/available/ - Pedidos disponibles para repartidores
  getAvailableOrders(params = {}) {
    return api.get('/orders/delivery/available/', { params })
  },
}