import api from './api'

export const usersService = {
  // ============ ADMIN ENDPOINTS ============
  
  // GET /api/v1/users/admin/users/ - Listar todos los usuarios
  getAdminUsers(params = {}) {
    return api.get('/users/admin/users/', { params })
  },

  // GET /api/v1/users/admin/users/filter/ - Filtrar usuarios
  filterAdminUsers(filters = {}) {
    return api.get('/users/admin/users/filter/', { params: filters })
  },

  // GET /api/v1/users/admin/users/{id}/ - Obtener detalle de usuario
  getAdminUser(id) {
    return api.get(`/users/admin/users/${id}/`)
  },

  // PUT /api/v1/users/admin/users/{id}/ - Actualizar usuario
  updateAdminUser(id, data) {
    return api.put(`/users/admin/users/${id}/`, data)
  },

  // DELETE /api/v1/users/admin/users/{id}/ - Eliminar usuario
  deleteAdminUser(id) {
    return api.delete(`/users/admin/users/${id}/`)
  },

  // POST /api/v1/users/admin/users/{id}/toggle-active/ - Activar/Desactivar
  toggleUserActive(id) {
    return api.post(`/users/admin/users/${id}/toggle-active/`)
  },

  // POST /api/v1/users/admin/users/{id}/toggle-verify/ - Verificar/Desverificar restaurante
  toggleUserVerify(id) {
    return api.post(`/users/admin/users/${id}/toggle-verify/`)
  },

  // GET /api/v1/users/admin/stats/ - Estadísticas del sistema
  getAdminStats() {
    return api.get('/users/admin/stats/')
  },

  // ============ ENDPOINTS PÚBLICOS (existentes) ============
  
  // GET /api/v1/users/ - Listar usuarios (público)
  getUsers(params = {}) {
    return api.get('/users/', { params })
  },

  // GET /api/v1/users/{id}/ - Obtener usuario (público)
  getUser(id) {
    return api.get(`/users/${id}/`)
  },

  // Actualizar usuario (público)
  updateUser(id, data) {
    return api.put(`/users/${id}/`, data)
  },

  // Activar/desactivar usuario (público)
  toggleUserStatus(id) {
    return api.patch(`/users/${id}/toggle-status/`)
  },

  // Verificar/desverificar restaurante (público)
  toggleRestaurantVerification(id) {
    return api.patch(`/users/${id}/verify-restaurant/`)
  },

  // Obtener estadísticas de usuarios (público)
  getStats() {
    return api.get('/users/stats/')
  },

  // Obtener historial de actividad del usuario
  getUserActivity(id) {
    return api.get(`/users/${id}/activity/`)
  },
}