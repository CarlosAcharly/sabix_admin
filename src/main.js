import { createApp } from 'vue'
import { createPinia } from 'pinia'
import App from './App.vue'
import router from './router'
import vuetify from './plugins/vuetify'
import Toast from 'vue-toastification'
import 'vue-toastification/dist/index.css'
import './admin-theme.css'

// Configuración de Toast
const toastOptions = {
  position: 'top-right',
  timeout: 5000,
  closeOnClick: true,
  pauseOnFocusLoss: true,
  pauseOnHover: true,
  draggable: true,
  draggablePercent: 0.6,
  showCloseButtonOnHover: false,
  hideProgressBar: false,
  closeButton: 'button',
  icon: true,
  rtl: false,
}

const app = createApp(App)

app.use(createPinia())
app.use(router)
app.use(vuetify)
app.use(Toast, toastOptions)

// Configuración de entorno
const env = import.meta.env.VITE_ENVIRONMENT || 'development'
console.log(`🚀 Delivery Admin Platform - ${env.toUpperCase()} MODE`)
console.log(`📡 API URL: ${import.meta.env.VITE_API_URL || 'https://sabi-x-delivery.duckdns.org/api/v1'}`)

app.mount('#app')