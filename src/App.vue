<template>
  <v-app>
    <router-view />
  </v-app>
</template>

<script setup>
import { useTheme } from 'vuetify'
import { onMounted } from 'vue'

const theme = useTheme()

onMounted(() => {
  const savedTheme = localStorage.getItem('theme')
  if (savedTheme) {
    // Usar el nuevo método de Vuetify 3
    theme.global.name.value = savedTheme
  }
})

// Función para cambiar tema (para usar en otros componentes)
const changeTheme = (newTheme) => {
  theme.global.name.value = newTheme
  localStorage.setItem('theme', newTheme)
}

// Exponer para uso global
window.changeTheme = changeTheme
</script>

<style>
* {
  margin: 0;
  padding: 0;
  box-sizing: border-box;
}

html, body {
  height: 100%;
  margin: 0;
  padding: 0;
}

body {
  font-family: 'Inter', -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;
  background: #f8f9fa;
}

#app {
  height: 100%;
  min-height: 100vh;
}

.v-application {
  min-height: 100vh !important;
}

::-webkit-scrollbar {
  width: 6px;
  height: 6px;
}

::-webkit-scrollbar-track {
  background: #f1f1f1;
  border-radius: 10px;
}

::-webkit-scrollbar-thumb {
  background: #CBD5E0;
  border-radius: 10px;
}

::-webkit-scrollbar-thumb:hover {
  background: #A0AEC0;
}

.text-primary {
  color: #6C3CE1 !important;
}

.bg-primary {
  background: #6C3CE1 !important;
}

.bg-primary-light {
  background: #F0EBFF !important;
}
</style>