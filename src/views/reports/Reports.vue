<template>
  <div>
    <div class="d-flex align-center justify-space-between mb-6">
      <div>
        <h1 class="text-h4 font-weight-bold" style="color: #2d3748;">Reportes</h1>
        <p class="text-body-1 text-medium-emphasis">
          Genera y exporta reportes del sistema
        </p>
      </div>
    </div>

    <v-row>
      <v-col cols="12" md="6" lg="4" v-for="report in reports" :key="report.title">
        <v-card class="card-hover" rounded="lg">
          <v-card-text class="text-center pa-6">
            <v-icon :icon="report.icon" size="48" color="#6C3CE1" class="mb-4" />
            <h3 class="text-h6 font-weight-bold">{{ report.title }}</h3>
            <p class="text-body-2 text-medium-emphasis">{{ report.description }}</p>
            <v-btn
              color="#6C3CE1"
              variant="outlined"
              block
              class="mt-4"
              @click="generateReport(report.type)"
            >
              <v-icon start icon="mdi-download" />
              Generar Reporte
            </v-btn>
          </v-card-text>
        </v-card>
      </v-col>
    </v-row>
  </div>
</template>

<script setup>
import { ref } from 'vue'
import { useToast } from 'vue-toastification'

const toast = useToast()

const reports = ref([
  {
    title: 'Reporte de Usuarios',
    description: 'Lista completa de todos los usuarios del sistema',
    icon: 'mdi-account-multiple',
    type: 'users',
  },
  {
    title: 'Reporte de Pedidos',
    description: 'Historial de todos los pedidos realizados',
    icon: 'mdi-cart',
    type: 'orders',
  },
  {
    title: 'Reporte de Ingresos',
    description: 'Resumen de ingresos por período',
    icon: 'mdi-currency-usd',
    type: 'revenue',
  },
  {
    title: 'Reporte de Repartidores',
    description: 'Rendimiento y estadísticas de repartidores',
    icon: 'mdi-truck-delivery',
    type: 'deliveries',
  },
  {
    title: 'Reporte de Restaurantes',
    description: 'Lista y estadísticas de restaurantes',
    icon: 'mdi-store',
    type: 'restaurants',
  },
  {
    title: 'Reporte General',
    description: 'Resumen completo del sistema',
    icon: 'mdi-file-document',
    type: 'general',
  },
])

const generateReport = (type) => {
  toast.info(`Generando reporte de ${type}...`)
  // Simular generación de reporte
  setTimeout(() => {
    toast.success(`Reporte de ${type} generado correctamente`)
  }, 1500)
}
</script>

<style scoped>
.card-hover {
  transition: transform 0.2s, box-shadow 0.2s;
}
.card-hover:hover {
  transform: translateY(-4px);
  box-shadow: 0 8px 25px rgba(0,0,0,0.15) !important;
}
</style>