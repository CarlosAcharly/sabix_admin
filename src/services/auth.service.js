import api from './api'

export const authService = {
  // ============ LOGIN ESPECÍFICOS POR APP ============
  
  // Login para Panel Administrativo (Solo Admins)
  loginAdmin(credentials) {
    return api.post('/users/login/admin/', credentials)
  },

  // Login para App Cliente (Solo Clientes)
  loginClient(credentials) {
    return api.post('/users/login/client/', credentials)
  },

  // Login para App Repartidor (Solo Repartidores)
  loginDelivery(credentials) {
    return api.post('/users/login/delivery/', credentials)
  },

  // Login para App Restaurante (Restaurantes y Admins)
  loginRestaurant(credentials) {
    return api.post('/users/login/restaurant/', credentials)
  },

  // Login para Panel Web Restaurante (Restaurantes y Admins)
  loginRestaurantWeb(credentials) {
    return api.post('/users/login/restaurant-web/', credentials)
  },

  // Login Genérico (con app_type)
  login(credentials) {
    return api.post('/users/login/', credentials)
  },

  // ============ REGISTRO ============
  
  register(userData) {
    return api.post('/users/register/', userData)
  },

  // ============ TOKENS ============
  
  refreshToken(refresh) {
    return api.post('/users/token/refresh/', { refresh })
  },

  // ============ PERFIL ============
  
  getProfile() {
    return api.get('/users/profile/')
  },

  updateProfile(data) {
    return api.put('/users/profile/', data)
  },

  // ============ AUTENTICACIÓN ============
  
  logout() {
    return api.post('/users/logout/')
  },

  changePassword(data) {
    return api.post('/users/change-password/', data)
  },

  // ============ VALIDACIONES ============
  
  checkUsername(username) {
    return api.get('/users/check-username/', { params: { username } })
  },

  checkEmail(email) {
    return api.get('/users/check-email/', { params: { email } })
  },
}