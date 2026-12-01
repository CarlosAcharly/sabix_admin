import api from './api'

export const ordersService = {
  // ============ ADMIN ENDPOINTS ============
  
  // GET /api/v1/orders/admin/orders/ - Listar todos los pedidos (admin)
  getAdminOrders(params = {}) {
    return api.get('/orders/admin/orders/', { params })
  },

  // GET /api/v1/orders/admin/orders/{id}/ - Ver detalle de pedido (admin)
  getAdminOrder(id) {
    return api.get(`/orders/admin/orders/${id}/`)
  },

  // PUT /api/v1/orders/admin/orders/{id}/ - Actualizar pedido (admin)
  updateAdminOrder(id, data) {
    return api.put(`/orders/admin/orders/${id}/`, data)
  },

  // GET /api/v1/orders/admin/stats/ - Estadísticas de pedidos (admin)
  getAdminStats(params = {}) {
    return api.get('/orders/admin/stats/', { params })
  },

  // ============ CLIENTE ENDPOINTS ============
  
  // GET /api/v1/orders/client/orders/ - Listar mis pedidos
  getClientOrders(params = {}) {
    return api.get('/orders/client/orders/', { params })
  },

  // POST /api/v1/orders/client/orders/ - Crear pedido
  createClientOrder(data) {
    return api.post('/orders/client/orders/', data)
  },

  // GET /api/v1/orders/client/orders/{id}/ - Ver detalle de pedido
  getClientOrder(id) {
    return api.get(`/orders/client/orders/${id}/`)
  },

  // POST /api/v1/orders/client/orders/{id}/cancel/ - Cancelar pedido
  cancelClientOrder(id) {
    return api.post(`/orders/client/orders/${id}/cancel/`)
  },

  // ============ RESTAURANTE ENDPOINTS ============
  
  // GET /api/v1/orders/restaurant/orders/ - Listar pedidos del restaurante
  getRestaurantOrders(params = {}) {
    return api.get('/orders/restaurant/orders/', { params })
  },

  // GET /api/v1/orders/restaurant/orders/{id}/ - Ver detalle de pedido
  getRestaurantOrder(id) {
    return api.get(`/orders/restaurant/orders/${id}/`)
  },

  // PUT /api/v1/orders/restaurant/orders/{id}/ - Actualizar estado
  updateRestaurantOrder(id, data) {
    return api.put(`/orders/restaurant/orders/${id}/`, data)
  },

  // ============ REPARTIDOR ENDPOINTS ============
  
  // GET /api/v1/orders/delivery/available/ - Pedidos disponibles
  getAvailableOrders(params = {}) {
    return api.get('/orders/delivery/available/', { params })
  },

  // GET /api/v1/orders/delivery/orders/{id}/ - Ver detalle de pedido asignado
  getDeliveryOrder(id) {
    return api.get(`/orders/delivery/orders/${id}/`)
  },

  // POST /api/v1/orders/delivery/orders/{id}/accept/ - Aceptar entrega
  acceptDeliveryOrder(id) {
    return api.post(`/orders/delivery/orders/${id}/accept/`)
  },

  // POST /api/v1/orders/delivery/location/ - Actualizar ubicación
  updateDeliveryLocation(data) {
    return api.post('/orders/delivery/location/', data)
  },

  // POST /api/v1/orders/delivery/orders/{id}/deliver/ - Marcar como entregado
  deliverOrder(id, data = {}) {
    return api.post(`/orders/delivery/orders/${id}/deliver/`, data)
  },
}