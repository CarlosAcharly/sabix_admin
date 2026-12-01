import api from './api'

// Servicio para probar la conexión a la API
export const testService = {
  // Probar conexión básica
  testConnection() {
    return api.get('/users/login/', {
      // Intentar con credenciales vacías solo para probar conexión
      params: { test: true }
    }).catch(() => {
      // Si falla, intentamos con una petición simple
      return api.get('/')
    })
  },

  // Verificar estado de la API
  checkApiStatus() {
    return api.get('/')
      .then(response => ({ status: 'online', data: response.data }))
      .catch(error => ({ status: 'offline', error: error.message }))
  }
}