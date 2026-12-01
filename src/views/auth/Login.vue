<template>
  <v-container fluid class="login-container fill-height">
    <v-row no-gutters class="fill-height">
      <!-- Columna izquierda - Branding -->
      <v-col
        cols="12"
        md="6"
        class="d-flex align-center justify-center"
        style="background: #5142bb;"
      >
        <div class="text-center pa-8" style="color: white;">
          <v-icon size="80" color="white" icon="mdi-cube-outline" />
          <h1 class="text-h3 font-weight-bold mt-4">Delivery Admin</h1>
          <p class="text-subtitle-1 mt-4">
            Panel de control para gestionar todo el ecosistema de delivery
          </p>
          <div class="mt-8 d-flex justify-center gap-4 flex-wrap">
            <v-chip color="white" variant="outlined" class="text-white">
              <v-icon start icon="mdi-account-multiple" />
              Usuarios
            </v-chip>
            <v-chip color="white" variant="outlined" class="text-white">
              <v-icon start icon="mdi-store" />
              Restaurantes
            </v-chip>
            <v-chip color="white" variant="outlined" class="text-white">
              <v-icon start icon="mdi-truck-delivery" />
              Repartidores
            </v-chip>
          </div>
          <div class="mt-4">
            <v-chip color="white" variant="tonal" size="small" class="text-white">
              <v-icon start icon="mdi-cloud-check" size="16" />
              API: {{ apiStatus }}
            </v-chip>
          </div>
        </div>
      </v-col>

      <!-- Columna derecha - Login Form -->
      <v-col cols="12" md="6" class="d-flex align-center justify-center">
        <v-card
          class="login-card pa-8"
          max-width="420"
          width="100%"
          elevation="0"
          rounded="xl"
        >
          <div class="text-center mb-6">
            <h2 class="text-h4 font-weight-bold">Iniciar Sesión</h2>
            <p class="text-body-2 text-medium-emphasis mt-2">
              Ingresa tus credenciales de administrador
            </p>
            <v-chip color="warning" size="small" class="mt-2">
              <v-icon start icon="mdi-shield-account" size="14" />
              Solo Administradores
            </v-chip>
          </div>

          <!-- Credenciales de prueba -->
          <v-alert
            v-if="showTestCredentials"
            type="info"
            variant="tonal"
            class="mb-4"
            density="compact"
          >
            <div class="text-caption">
              <strong>Credenciales de prueba:</strong><br />
              Usuario: <code>admin_user</code><br />
              Contraseña: <code>admin123</code>
              <v-divider class="my-2" />
              <span class="text-caption text-medium-emphasis">
                ⚠️ Solo usuarios con tipo <strong>admin</strong> pueden acceder
              </span>
            </div>
          </v-alert>

          <v-form ref="form" @submit.prevent="handleLogin">
            <v-text-field
              v-model="formData.username"
              label="Usuario o Email"
              variant="outlined"
              prepend-inner-icon="mdi-account"
              :rules="[rules.required('El usuario es requerido')]"
              density="comfortable"
              class="mb-4"
              autocomplete="username"
            />

            <v-text-field
              v-model="formData.password"
              label="Contraseña"
              variant="outlined"
              prepend-inner-icon="mdi-lock"
              :type="showPassword ? 'text' : 'password'"
              :append-inner-icon="showPassword ? 'mdi-eye-off' : 'mdi-eye'"
              @click:append-inner="showPassword = !showPassword"
              :rules="[rules.required('La contraseña es requerida')]"
              density="comfortable"
              class="mb-2"
              autocomplete="current-password"
            />

            <div class="d-flex align-center justify-space-between mb-4">
              <v-checkbox
                v-model="remember"
                label="Recordarme"
                density="compact"
                hide-details
              />
              <v-btn
                variant="text"
                color="primary"
                class="text-caption"
                @click="forgotPassword"
              >
                ¿Olvidaste tu contraseña?
              </v-btn>
            </div>

            <v-btn
              type="submit"
              color="primary"
              block
              size="large"
              rounded="lg"
              :loading="authStore.loading"
              class="mt-2"
            >
              Iniciar Sesión
            </v-btn>
          </v-form>

          <v-divider class="my-6" />

          <div class="text-center">
            <span class="text-caption text-medium-emphasis">
              ¿Eres restaurante? 
              <v-btn variant="text" color="primary" size="small" @click="goToRestaurantLogin">
                Accede al panel de restaurante
              </v-btn>
            </span>
          </div>

          <div class="text-center mt-4">
            <v-btn
              variant="text"
              size="small"
              color="primary"
              @click="showTestCredentials = !showTestCredentials"
            >
              <v-icon start icon="mdi-information" size="16" />
              Mostrar credenciales de prueba
            </v-btn>
          </div>
        </v-card>
      </v-col>
    </v-row>
  </v-container>
</template>

<script setup>
import { ref, reactive, computed, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import { useAuthStore } from '@/stores/auth'
import { useToast } from 'vue-toastification'

const router = useRouter()
const authStore = useAuthStore()
const toast = useToast()
const form = ref(null)
const showPassword = ref(false)
const remember = ref(false)
const showTestCredentials = ref(false)

const formData = reactive({
  username: '',
  password: '',
})

const rules = {
  required: (message) => (v) => !!v || message,
}

const apiStatus = computed(() => {
  const apiUrl = import.meta.env.VITE_API_URL || 'https://sabi-x-delivery.duckdns.org/api/v1'
  return apiUrl.includes('localhost') ? 'Local' : 'Producción'
})

const handleLogin = async () => {
  const { valid } = await form.value.validate()
  if (!valid) return

  // Usar el endpoint específico para admin
  const result = await authStore.loginAdmin(formData)
  
  if (result.success) {
    toast.success(`¡Bienvenido, ${authStore.fullName}!`)
    router.push('/dashboard')
  } else {
    const message = result.error?.message || 'Error al iniciar sesión'
    toast.error(message)
    
    if (result.error?.status === 401) {
      toast.warning('Credenciales inválidas. Asegúrate de ser un administrador.')
    } else if (result.error?.status === 403) {
      toast.warning('No tienes permisos de administrador para acceder a este panel.')
    }
  }
}

const forgotPassword = () => {
  toast.info('Función de recuperación de contraseña en desarrollo')
}

const goToRestaurantLogin = () => {
  toast.info('Redirigiendo al panel de restaurante...')
  // router.push('/restaurant-login')
}

onMounted(() => {
  const savedUsername = localStorage.getItem('saved_username')
  if (savedUsername) {
    formData.username = savedUsername
    remember.value = true
  }
})
</script>

<style scoped>
.login-container {
  background: #f5f5f5;
  min-height: 100vh;
}

.login-card {
  background: white;
}

.gap-4 {
  gap: 12px;
}

code {
  background: rgba(0,0,0,0.05);
  padding: 2px 8px;
  border-radius: 4px;
  font-size: 12px;
}

@media (max-width: 960px) {
  .login-card {
    margin: 20px;
  }
}
</style>