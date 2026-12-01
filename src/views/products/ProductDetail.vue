<template>
  <div>
    <div class="d-flex align-center mb-6">
      <v-btn icon variant="text" color="#6C3CE1" @click="$router.back()" class="mr-3">
        <v-icon icon="mdi-arrow-left" />
      </v-btn>
      <div>
        <h1 class="text-h4 font-weight-bold" style="color: #2d3748;">Detalle de Producto</h1>
        <p class="text-body-1 text-medium-emphasis">Información completa del producto</p>
      </div>
    </div>

    <v-row v-if="loading">
      <v-col cols="12" class="text-center pa-8">
        <v-progress-circular indeterminate color="#6C3CE1" size="64" />
      </v-col>
    </v-row>

    <v-row v-else-if="product">
      <v-col cols="12" lg="4">
        <v-card rounded="lg">
          <v-card-text class="text-center pa-6">
            <v-img
              v-if="product.image"
              :src="product.image"
              height="200"
              cover
              rounded
              class="mb-4"
            />
            <v-avatar v-else size="120" color="#6C3CE1" style="opacity: 0.1;" class="mb-4">
              <v-icon icon="mdi-food" size="64" color="#6C3CE1" />
            </v-avatar>
            <h2 class="text-h5 font-weight-bold">{{ product.name }}</h2>
            <p class="text-caption text-medium-emphasis">{{ product.restaurant_name }}</p>
            <div class="d-flex justify-center gap-2 mt-2">
              <v-chip :color="product.is_available ? 'success' : 'error'">
                {{ product.is_available ? 'Disponible' : 'No disponible' }}
              </v-chip>
              <v-chip :color="product.is_featured ? 'warning' : 'grey'">
                {{ product.is_featured ? '⭐ Destacado' : 'Normal' }}
              </v-chip>
            </div>
          </v-card-text>
        </v-card>
      </v-col>
      <v-col cols="12" lg="8">
        <v-card rounded="lg" class="mb-4">
          <v-card-title>Información del Producto</v-card-title>
          <v-divider />
          <v-card-text>
            <v-row>
              <v-col cols="12" sm="6">
                <div class="text-caption text-medium-emphasis">Precio</div>
                <div class="text-h6 font-weight-bold">{{ formatPrice(product.final_price || product.price) }}</div>
              </v-col>
              <v-col cols="12" sm="6">
                <div class="text-caption text-medium-emphasis">Categoría</div>
                <div>{{ product.global_category_name || product.category_name }}</div>
              </v-col>
              <v-col cols="12">
                <div class="text-caption text-medium-emphasis">Descripción</div>
                <div>{{ product.description || 'Sin descripción' }}</div>
              </v-col>
              <v-col cols="12" sm="6">
                <div class="text-caption text-medium-emphasis">Stock</div>
                <div>{{ product.stock || 'Sin stock' }}</div>
              </v-col>
              <v-col cols="12" sm="6">
                <div class="text-caption text-medium-emphasis">Tiempo de Preparación</div>
                <div>{{ product.preparation_time || 'No especificado' }} min</div>
              </v-col>
            </v-row>
          </v-card-text>
        </v-card>

        <v-card rounded="lg">
          <v-card-title>Etiquetas</v-card-title>
          <v-divider />
          <v-card-text>
            <div class="d-flex flex-wrap gap-2">
              <v-chip v-if="product.is_vegetarian" color="success">🌱 Vegetariano</v-chip>
              <v-chip v-if="product.is_vegan" color="success">🌿 Vegano</v-chip>
              <v-chip v-if="product.is_gluten_free" color="info">🚫 Sin Gluten</v-chip>
              <v-chip v-if="!product.is_vegetarian && !product.is_vegan && !product.is_gluten_free">
                Sin etiquetas especiales
              </v-chip>
            </div>
          </v-card-text>
        </v-card>
      </v-col>
    </v-row>
  </div>
</template>

<script setup>
import { ref, onMounted } from 'vue'
import { useRoute } from 'vue-router'
import { useProductsStore } from '@/stores/products'

const route = useRoute()
const productsStore = useProductsStore()

const product = ref(null)
const loading = ref(true)

const formatPrice = (price) => {
  return new Intl.NumberFormat('es-MX', {
    style: 'currency',
    currency: 'MXN',
  }).format(price || 0)
}

onMounted(async () => {
  const id = route.params.id
  const result = await productsStore.fetchProduct(id)
  if (result.success) {
    product.value = result.data
  }
  loading.value = false
})
</script>