import axios from 'axios'

// Obtener la URL base de las variables de entorno
const API_URL = import.meta.env.VITE_API_URL || 'https://sabi-x-delivery.duckdns.org/api/v1'

const api = axios.create({
  baseURL: API_URL,
  headers: {
    'Content-Type': 'application/json',
    'Accept': 'application/json',
  },
  // Importante para CORS y dominios externos
  withCredentials: false,
})

// Interceptor para JWT
api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('access_token')
    if (token) {
      config.headers.Authorization = `Bearer ${token}`
    }
    // Log para debugging
    if (import.meta.env.VITE_ENVIRONMENT === 'development') {
      console.log(`[API Request] ${config.method.toUpperCase()} ${config.url}`)
    }
    return config
  },
  (error) => {
    return Promise.reject(error)
  }
)

// Interceptor para refresh token
api.interceptors.response.use(
  (response) => {
    // Log para debugging
    if (import.meta.env.VITE_ENVIRONMENT === 'development') {
      console.log(`[API Response] ${response.status} ${response.config.url}`)
    }
    return response
  },
  async (error) => {
    const originalRequest = error.config
    
    // Si el error es 401 y no hemos intentado refresh aún
    if (error.response?.status === 401 && !originalRequest._retry) {
      originalRequest._retry = true
      
      try {
        const refreshToken = localStorage.getItem('refresh_token')
        if (!refreshToken) {
          throw new Error('No refresh token available')
        }
        
        // Intentar refrescar el token
        const response = await axios.post(
          `${API_URL}/users/token/refresh/`,
          { refresh: refreshToken }
        )
        
        // Si el refresh fue exitoso
        if (response.data.access) {
          localStorage.setItem('access_token', response.data.access)
          originalRequest.headers.Authorization = `Bearer ${response.data.access}`
          return api(originalRequest)
        }
      } catch (refreshError) {
        // Si falla el refresh, limpiar tokens y redirigir a login
        console.error('Error al refrescar token:', refreshError.response?.status || refreshError.message)
        localStorage.removeItem('access_token')
        localStorage.removeItem('refresh_token')
        
        // Redirigir a login solo si no estamos ya en login
        if (!window.location.pathname.includes('/login')) {
          window.location.href = '/login'
        }
        return Promise.reject(refreshError)
      }
    }
    
    // Si es un error 404, log para debugging
    if (error.response?.status === 404) {
      console.warn(`[API 404] Endpoint no encontrado: ${error.config?.url}`)
    }
    
    return Promise.reject(error)
  }
)

// Manejador de errores mejorado
export const handleApiError = (error) => {
  if (error.response) {
    // El servidor respondió con un código de error
    const status = error.response.status
    const data = error.response.data
    
    let message = 'Error en el servidor'
    
    // Mensajes de error específicos por código
    switch (status) {
      case 400:
        message = data?.message || data?.detail || 'Solicitud incorrecta'
        break
      case 401:
        message = 'No autorizado. Por favor, inicia sesión nuevamente.'
        break
      case 403:
        message = 'No tienes permiso para realizar esta acción'
        break
      case 404:
        message = 'El recurso solicitado no fue encontrado'
        break
      case 500:
        message = 'Error interno del servidor'
        break
      default:
        message = data?.message || data?.detail || data?.error || 'Error en el servidor'
    }
    
    return {
      status,
      message,
      data,
      isAuthError: status === 401
    }
  } else if (error.request) {
    // La solicitud se hizo pero no hubo respuesta
    return {
      status: 0,
      message: 'No se pudo conectar con el servidor. Verifica tu conexión a internet.',
      isNetworkError: true
    }
  } else {
    // Algo sucedió al configurar la solicitud
    return {
      status: 0,
      message: error.message || 'Error desconocido',
      isNetworkError: true
    }
  }
}

export default api