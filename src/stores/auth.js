import { defineStore } from 'pinia'
import { authService } from '@/services/auth.service'
import { handleApiError } from '@/services/api'
import { useToast } from 'vue-toastification'

const toast = useToast()

export const useAuthStore = defineStore('auth', {
  state: () => ({
    user: null,
    accessToken: localStorage.getItem('access_token') || null,
    refreshToken: localStorage.getItem('refresh_token') || null,
    isAuthenticated: !!localStorage.getItem('access_token'),
    loading: false,
  }),

  getters: {
    isAdmin: (state) => state.user?.user_type === 'admin',
    fullName: (state) => {
      if (!state.user) return ''
      return state.user.full_name || 
             `${state.user.first_name || ''} ${state.user.last_name || ''}`.trim() || 
             state.user.username
    },
  },

  actions: {
    // ============ LOGIN PARA PANEL ADMIN ============
    async loginAdmin(credentials) {
      this.loading = true
      try {
        // Usar el endpoint específico para admin
        const response = await authService.loginAdmin(credentials)
        const { user, access, refresh } = response.data

        // Guardar usuario en localStorage para recuperación
        localStorage.setItem('username', user.username)
        localStorage.setItem('email', user.email)
        localStorage.setItem('user_type', user.user_type)
        localStorage.setItem('full_name', user.full_name || user.username)

        this.user = user
        this.accessToken = access
        this.refreshToken = refresh
        this.isAuthenticated = true

        localStorage.setItem('access_token', access)
        localStorage.setItem('refresh_token', refresh)

        toast.success(`¡Bienvenido, ${this.fullName}!`)
        return { success: true, user }
      } catch (error) {
        const errorData = handleApiError(error)
        console.error('Error en login admin:', errorData)
        
        // Mensajes de error específicos
        if (errorData.status === 401) {
          toast.error('Credenciales inválidas o usuario no es administrador')
        } else if (errorData.status === 403) {
          toast.error('No tienes permisos para acceder al panel de administración')
        } else {
          toast.error(errorData.message || 'Error al iniciar sesión')
        }
        
        return { success: false, error: errorData }
      } finally {
        this.loading = false
      }
    },

    // ============ LOGIN GENÉRICO (Legacy) ============
    async login(credentials) {
      this.loading = true
      try {
        const response = await authService.login(credentials)
        const { user, access, refresh } = response.data

        localStorage.setItem('username', user.username)
        localStorage.setItem('email', user.email)
        localStorage.setItem('user_type', user.user_type)
        localStorage.setItem('full_name', user.full_name || user.username)

        this.user = user
        this.accessToken = access
        this.refreshToken = refresh
        this.isAuthenticated = true

        localStorage.setItem('access_token', access)
        localStorage.setItem('refresh_token', refresh)

        toast.success(`¡Bienvenido, ${this.fullName}!`)
        return { success: true, user }
      } catch (error) {
        const errorData = handleApiError(error)
        console.error('Error en login:', errorData)
        toast.error(errorData.message || 'Error al iniciar sesión')
        return { success: false, error: errorData }
      } finally {
        this.loading = false
      }
    },

    // ============ LOGOUT ============
    async logout() {
      try {
        await authService.logout()
      } catch (error) {
        console.error('Error al cerrar sesión:', error.response?.status || error.message)
      } finally {
        this.user = null
        this.accessToken = null
        this.refreshToken = null
        this.isAuthenticated = false
        
        localStorage.removeItem('access_token')
        localStorage.removeItem('refresh_token')
        localStorage.removeItem('username')
        localStorage.removeItem('email')
        localStorage.removeItem('user_type')
        localStorage.removeItem('full_name')
        
        toast.info('Sesión cerrada')
      }
    },

    // ============ REFRESH TOKEN ============
    async refreshToken() {
      if (!this.refreshToken) {
        throw new Error('No hay refresh token disponible')
      }

      try {
        const response = await authService.refreshToken(this.refreshToken)
        this.accessToken = response.data.access
        localStorage.setItem('access_token', response.data.access)
        return response.data.access
      } catch (error) {
        console.error('Error al refrescar token:', error.response?.status || error.message)
        this.logout()
        throw error
      }
    },

    // ============ CARGAR PERFIL ============
    async loadProfile() {
      if (!this.accessToken) return

      try {
        const response = await authService.getProfile()
        this.user = response.data
        
        if (this.user) {
          localStorage.setItem('username', this.user.username)
          localStorage.setItem('email', this.user.email)
          localStorage.setItem('user_type', this.user.user_type)
          localStorage.setItem('full_name', this.user.full_name || this.user.username)
        }
        return { success: true, user: this.user }
      } catch (error) {
        console.error('Error al cargar perfil:', error.response?.status || error.message)
        
        // Recuperar del localStorage
        const storedUsername = localStorage.getItem('username')
        const storedEmail = localStorage.getItem('email')
        const storedUserType = localStorage.getItem('user_type')
        const storedFullName = localStorage.getItem('full_name')
        
        if (storedUsername) {
          this.user = {
            id: 1,
            username: storedUsername,
            email: storedEmail || '',
            user_type: storedUserType || 'admin',
            full_name: storedFullName || storedUsername,
            is_active: true,
          }
          return { success: true, user: this.user }
        }
        
        if (error.response?.status === 401) {
          this.logout()
        }
        return { success: false, error }
      }
    },

    // ============ VERIFICAR AUTENTICACIÓN ============
    checkAuth() {
      const token = localStorage.getItem('access_token')
      if (token) {
        this.accessToken = token
        this.isAuthenticated = true
        this.loadProfile()
        return true
      }
      return false
    },

    // ============ ACTUALIZAR PERFIL ============
    async updateProfile(data) {
      try {
        const response = await authService.updateProfile(data)
        this.user = response.data
        toast.success('Perfil actualizado correctamente')
        return { success: true, user: response.data }
      } catch (error) {
        const errorData = handleApiError(error)
        toast.error(errorData.message || 'Error al actualizar perfil')
        return { success: false, error: errorData }
      }
    },
  },
})