<template>
  <div>
    <!-- Header -->
    <div class="d-flex align-center justify-space-between mb-6">
      <div>
        <h1 class="text-h4 font-weight-bold" style="color: #2d3748;">Productos</h1>
        <p class="text-body-1 text-medium-emphasis">
          Gestiona todos los productos del ecosistema
        </p>
      </div>
      <div class="d-flex gap-2">
        <v-btn
          color="#6C3CE1"
          variant="outlined"
          prepend-icon="mdi-refresh"
          @click="loadProducts"
          :loading="productsStore.loading"
        >
          Actualizar
        </v-btn>
        <v-btn
          color="#6C3CE1"
          prepend-icon="mdi-plus"
          @click="createProduct"
        >
          Nuevo Producto
        </v-btn>
      </div>
    </div>

    <!-- Filtros -->
    <v-card rounded="lg" class="mb-6">
      <v-card-text>
        <v-row>
          <v-col cols="12" sm="6" md="4" lg="3">
            <v-text-field
              v-model="filters.search"
              label="Buscar producto"
              prepend-inner-icon="mdi-magnify"
              variant="outlined"
              density="compact"
              clearable
              placeholder="Nombre, descripción..."
              @update:model-value="applyFilters"
            />
          </v-col>
          <v-col cols="12" sm="6" md="4" lg="3">
            <v-select
              v-model="filters.global_category"
              label="Categoría Global"
              :items="categoryOptions"
              item-title="name"
              item-value="id"
              variant="outlined"
              density="compact"
              clearable
              @update:model-value="applyFilters"
            />
          </v-col>
          <v-col cols="12" sm="6" md="4" lg="2">
            <v-select
              v-model="filters.is_available"
              label="Disponibilidad"
              :items="availabilityOptions"
              variant="outlined"
              density="compact"
              clearable
              @update:model-value="applyFilters"
            />
          </v-col>
          <v-col cols="12" sm="6" md="4" lg="2">
            <v-select
              v-model="filters.is_featured"
              label="Destacado"
              :items="featuredOptions"
              variant="outlined"
              density="compact"
              clearable
              @update:model-value="applyFilters"
            />
          </v-col>
          <v-col cols="12" sm="12" md="12" lg="2" class="d-flex align-center justify-end">
            <v-btn
              variant="text"
              color="#6C3CE1"
              @click="clearFilters"
              prepend-icon="mdi-close-circle"
            >
              Limpiar
            </v-btn>
          </v-col>
        </v-row>
      </v-card-text>
    </v-card>

    <!-- Tabla de Productos -->
    <v-card rounded="lg">
      <v-card-text class="pa-0">
        <v-table class="products-table">
          <thead>
            <tr>
              <th>Producto</th>
              <th>Restaurante</th>
              <th>Categoría</th>
              <th>Precio</th>
              <th>Estado</th>
              <th>Destacado</th>
              <th class="text-center">Acciones</th>
            </tr>
          </thead>
          <tbody>
            <tr v-if="productsStore.loading">
              <td colspan="7" class="text-center pa-8">
                <v-progress-circular indeterminate color="#6C3CE1" />
                <p class="mt-2 text-caption text-medium-emphasis">Cargando productos...</p>
              </td>
            </tr>
            <tr v-else-if="productsStore.products.length === 0">
              <td colspan="7" class="text-center pa-8">
                <v-icon icon="mdi-food-off" size="48" color="grey-lighten-1" />
                <p class="mt-2 text-medium-emphasis">No se encontraron productos</p>
                <v-btn color="#6C3CE1" variant="text" @click="loadProducts">Recargar</v-btn>
              </td>
            </tr>
            <tr v-for="product in productsStore.products" :key="product.id">
              <td>
                <div class="d-flex align-center">
                  <v-avatar size="48" rounded="lg" class="mr-3">
                    <v-img
                      v-if="product.image"
                      :src="product.image"
                      alt="product"
                      cover
                    />
                    <v-icon v-else icon="mdi-food" color="grey" size="24" />
                  </v-avatar>
                  <div>
                    <div class="font-weight-medium">{{ product.name }}</div>
                    <div class="text-caption text-medium-emphasis">{{ product.description || 'Sin descripción' }}</div>
                  </div>
                </div>
              </td>
              <td>
                <div class="font-weight-medium">{{ product.restaurant_name || 'Sin restaurante' }}</div>
              </td>
              <td>
                <v-chip size="small" color="info" class="status-badge">
                  {{ product.global_category_name || product.category_name || 'Sin categoría' }}
                </v-chip>
              </td>
              <td>
                <div class="font-weight-bold" style="color: #2d3748;">
                  {{ formatPrice(product.final_price || product.price) }}
                </div>
                <div v-if="product.has_discount" class="text-caption text-medium-emphasis">
                  <s>{{ formatPrice(product.price) }}</s>
                </div>
              </td>
              <td>
                <v-chip
                  :color="product.is_available ? 'success' : 'error'"
                  size="small"
                  class="status-badge"
                >
                  {{ product.is_available ? 'Disponible' : 'No disponible' }}
                </v-chip>
              </td>
              <td>
                <v-chip
                  :color="product.is_featured ? 'warning' : 'grey'"
                  size="small"
                  class="status-badge"
                >
                  {{ product.is_featured ? '⭐ Destacado' : 'Normal' }}
                </v-chip>
              </td>
              <td>
                <div class="d-flex justify-center gap-1">
                  <v-btn
                    icon
                    variant="text"
                    size="small"
                    color="#6C3CE1"
                    @click="viewProduct(product.id)"
                    title="Ver detalle"
                  >
                    <v-icon icon="mdi-eye" size="20" />
                  </v-btn>
                  <v-btn
                    icon
                    variant="text"
                    size="small"
                    color="#6C3CE1"
                    @click="editProduct(product)"
                    title="Editar"
                  >
                    <v-icon icon="mdi-pencil" size="20" />
                  </v-btn>
                  <v-btn
                    icon
                    variant="text"
                    size="small"
                    :color="product.is_available ? 'warning' : 'success'"
                    @click="toggleAvailability(product)"
                    :title="product.is_available ? 'Desactivar' : 'Activar'"
                  >
                    <v-icon
                      :icon="product.is_available ? 'mdi-close-circle' : 'mdi-check-circle'"
                      size="20"
                    />
                  </v-btn>
                  <v-btn
                    icon
                    variant="text"
                    size="small"
                    color="error"
                    @click="deleteProduct(product)"
                    title="Eliminar"
                  >
                    <v-icon icon="mdi-delete" size="20" />
                  </v-btn>
                </div>
              </td>
            </tr>
          </tbody>
        </v-table>
      </v-card-text>

      <!-- Paginación -->
      <v-divider />
      <v-card-text class="d-flex align-center justify-space-between flex-wrap gap-2">
        <span class="text-caption text-medium-emphasis">
          Mostrando {{ productsStore.products.length }} de {{ productsStore.pagination.totalItems }} productos
        </span>
        <v-pagination
          v-model="currentPage"
          :length="productsStore.pagination.totalPages"
          :total-visible="7"
          @update:model-value="changePage"
          color="#6C3CE1"
        />
      </v-card-text>
    </v-card>
  </div>
</template>

<script setup>
import { ref, reactive, onMounted, computed } from 'vue'
import { useRouter } from 'vue-router'
import { useProductsStore } from '@/stores/products'
import { useToast } from 'vue-toastification'

const router = useRouter()
const productsStore = useProductsStore()
const toast = useToast()

const currentPage = ref(1)

const filters = reactive({
  search: '',
  global_category: '',
  is_available: null,
  is_featured: null,
})

const availabilityOptions = [
  { title: 'Todos', value: null },
  { title: 'Disponible', value: true },
  { title: 'No disponible', value: false },
]

const featuredOptions = [
  { title: 'Todos', value: null },
  { title: 'Destacados', value: true },
  { title: 'Normales', value: false },
]

const categoryOptions = computed(() => {
  return productsStore.globalCategories.map(c => ({
    name: `${c.icon || '📦'} ${c.name}`,
    id: c.id,
  }))
})

const formatPrice = (price) => {
  return new Intl.NumberFormat('es-MX', {
    style: 'currency',
    currency: 'MXN',
  }).format(price || 0)
}

const loadProducts = async () => {
  await productsStore.fetchProducts(currentPage.value)
}

const loadCategories = async () => {
  await productsStore.fetchGlobalCategories()
}

const applyFilters = () => {
  productsStore.setFilters(filters)
  currentPage.value = 1
  loadProducts()
}

const clearFilters = () => {
  productsStore.clearFilters()
  filters.search = ''
  filters.global_category = ''
  filters.is_available = null
  filters.is_featured = null
  currentPage.value = 1
  loadProducts()
}

const changePage = (page) => {
  currentPage.value = page
  loadProducts()
}

const viewProduct = (id) => {
  router.push(`/products/${id}`)
}

const editProduct = (product) => {
  router.push(`/products/${product.id}/edit`)
}

const createProduct = () => {
  router.push('/products/create')
}

const toggleAvailability = async (product) => {
  const action = product.is_available ? 'desactivar' : 'activar'
  if (confirm(`¿Estás seguro de ${action} el producto "${product.name}"?`)) {
    const updated = { ...product, is_available: !product.is_available }
    const result = await productsStore.updateProduct(product.id, updated)
    if (result.success) {
      toast.success(`Producto ${action}do correctamente`)
      loadProducts()
    }
  }
}

const deleteProduct = async (product) => {
  if (confirm(`¿Estás seguro de eliminar el producto "${product.name}"?`)) {
    const result = await productsStore.deleteProduct(product.id)
    if (result.success) {
      toast.success('Producto eliminado correctamente')
      loadProducts()
    }
  }
}

onMounted(() => {
  loadCategories()
  loadProducts()
})
</script>

<style scoped>
.products-table {
  width: 100%;
}

.products-table th {
  background: #f8f9fa;
  color: #4a5568;
  font-weight: 600;
  font-size: 0.75rem;
  text-transform: uppercase;
  letter-spacing: 0.5px;
  padding: 12px 16px !important;
}

.products-table td {
  padding: 12px 16px !important;
}

.gap-1 {
  gap: 4px;
}
.gap-2 {
  gap: 8px;
}

.status-badge {
  font-weight: 500;
  letter-spacing: 0.3px;
}
</style>