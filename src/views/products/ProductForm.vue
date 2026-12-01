<template>
  <div>
    <div class="d-flex align-center mb-6">
      <v-btn icon variant="text" color="#6C3CE1" @click="$router.back()" class="mr-3">
        <v-icon icon="mdi-arrow-left" />
      </v-btn>
      <div>
        <h1 class="text-h4 font-weight-bold" style="color: #2d3748;">
          {{ isEditing ? 'Editar Producto' : 'Nuevo Producto' }}
        </h1>
        <p class="text-body-1 text-medium-emphasis">
          {{ isEditing ? 'Actualiza la información del producto' : 'Crea un nuevo producto' }}
        </p>
      </div>
    </div>

    <v-card rounded="lg">
      <v-card-text class="pa-6">
        <v-form ref="formRef" @submit.prevent="saveProduct">
          <v-row>
            <v-col cols="12" md="6">
              <v-text-field
                v-model="formData.name"
                label="Nombre del Producto *"
                :rules="[rules.required('El nombre es requerido')]"
                variant="outlined"
                density="comfortable"
              />
            </v-col>
            <v-col cols="12" md="6">
              <v-text-field
                v-model="formData.price"
                label="Precio *"
                type="number"
                step="0.01"
                prefix="$"
                :rules="[rules.required('El precio es requerido'), rules.minPrice]"
                variant="outlined"
                density="comfortable"
              />
            </v-col>
            <v-col cols="12">
              <v-textarea
                v-model="formData.description"
                label="Descripción *"
                rows="3"
                :rules="[rules.required('La descripción es requerida')]"
                variant="outlined"
                density="comfortable"
              />
            </v-col>
            <v-col cols="12" md="6">
              <v-select
                v-model="formData.global_category"
                label="Categoría Global"
                :items="categoryOptions"
                item-title="name"
                item-value="id"
                variant="outlined"
                density="comfortable"
                clearable
              />
            </v-col>
            <v-col cols="12" md="6">
              <v-select
                v-model="formData.category"
                label="Categoría del Restaurante"
                :items="restaurantCategoryOptions"
                item-title="name"
                item-value="id"
                variant="outlined"
                density="comfortable"
                clearable
              />
            </v-col>
            <v-col cols="12" md="4">
              <v-text-field
                v-model="formData.stock"
                label="Stock"
                type="number"
                :rules="[rules.minStock]"
                variant="outlined"
                density="comfortable"
              />
            </v-col>
            <v-col cols="12" md="4">
              <v-text-field
                v-model="formData.preparation_time"
                label="Tiempo de Preparación (min)"
                type="number"
                :rules="[rules.minTime]"
                variant="outlined"
                density="comfortable"
              />
            </v-col>
            <v-col cols="12" md="4">
              <v-text-field
                v-model="formData.discount_price"
                label="Precio de Descuento"
                type="number"
                step="0.01"
                prefix="$"
                :rules="[rules.discountPrice]"
                variant="outlined"
                density="comfortable"
              />
            </v-col>
            <v-col cols="12">
              <v-divider class="my-2" />
              <div class="d-flex flex-wrap gap-4">
                <v-switch v-model="formData.is_available" label="Disponible" color="success" />
                <v-switch v-model="formData.is_featured" label="Destacado" color="warning" />
                <v-switch v-model="formData.is_vegetarian" label="Vegetariano" color="success" />
                <v-switch v-model="formData.is_vegan" label="Vegano" color="success" />
                <v-switch v-model="formData.is_gluten_free" label="Sin Gluten" color="info" />
              </div>
            </v-col>
          </v-row>
        </v-form>
      </v-card-text>
      <v-card-actions class="pa-4">
        <v-spacer />
        <v-btn variant="text" @click="$router.back()">Cancelar</v-btn>
        <v-btn color="#6C3CE1" @click="saveProduct" :loading="saving">
          {{ isEditing ? 'Actualizar' : 'Crear' }}
        </v-btn>
      </v-card-actions>
    </v-card>
  </div>
</template>

<script setup>
import { ref, reactive, computed, onMounted } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { useProductsStore } from '@/stores/products'
import { useUsersStore } from '@/stores/users'
import { useToast } from 'vue-toastification'

const route = useRoute()
const router = useRouter()
const productsStore = useProductsStore()
const usersStore = useUsersStore()
const toast = useToast()

const formRef = ref(null)
const saving = ref(false)
const isEditing = computed(() => !!route.params.id)

const formData = reactive({
  name: '',
  description: '',
  price: '',
  discount_price: '',
  stock: '',
  preparation_time: '',
  category: '',
  global_category: '',
  is_available: true,
  is_featured: false,
  is_vegetarian: false,
  is_vegan: false,
  is_gluten_free: false,
})

const rules = {
  required: (message) => (v) => !!v && v.trim() !== '' || message,
  minPrice: (v) => {
    if (v === '' || v === null || v === undefined) return true
    return parseFloat(v) >= 0 || 'El precio debe ser mayor o igual a 0'
  },
  minStock: (v) => {
    if (v === '' || v === null || v === undefined) return true
    return parseInt(v) >= 0 || 'El stock debe ser mayor o igual a 0'
  },
  minTime: (v) => {
    if (v === '' || v === null || v === undefined) return true
    return parseInt(v) >= 1 || 'El tiempo debe ser mayor a 0'
  },
  discountPrice: (v) => {
    if (v === '' || v === null || v === undefined) return true
    const price = parseFloat(formData.price)
    const discount = parseFloat(v)
    if (isNaN(price) || isNaN(discount)) return true
    return discount < price || 'El precio con descuento debe ser menor al precio normal'
  },
}

const categoryOptions = computed(() => {
  return productsStore.globalCategories.map(c => ({
    name: `${c.icon || '📦'} ${c.name}`,
    id: c.id,
  }))
})

const restaurantCategoryOptions = computed(() => {
  return productsStore.restaurantCategories.map(c => ({
    name: c.name,
    id: c.id,
  }))
})

const loadProduct = async () => {
  if (!isEditing.value) return
  const result = await productsStore.fetchProduct(route.params.id)
  if (result.success) {
    const p = result.data
    Object.assign(formData, {
      name: p.name || '',
      description: p.description || '',
      price: p.price || '',
      discount_price: p.discount_price || '',
      stock: p.stock || '',
      preparation_time: p.preparation_time || '',
      category: p.category || '',
      global_category: p.global_category || '',
      is_available: p.is_available !== undefined ? p.is_available : true,
      is_featured: p.is_featured || false,
      is_vegetarian: p.is_vegetarian || false,
      is_vegan: p.is_vegan || false,
      is_gluten_free: p.is_gluten_free || false,
    })
  }
}

const saveProduct = async () => {
  // Validaciones manuales antes de enviar
  if (!formData.name || formData.name.trim() === '') {
    toast.error('El nombre del producto es requerido')
    return
  }
  if (!formData.description || formData.description.trim() === '') {
    toast.error('La descripción del producto es requerida')
    return
  }
  if (!formData.price || parseFloat(formData.price) <= 0) {
    toast.error('El precio del producto es requerido y debe ser mayor a 0')
    return
  }

  const { valid } = await formRef.value.validate()
  if (!valid) return

  saving.value = true
  try {
    // Preparar datos EXACTAMENTE como funciona en Postman
    // IMPORTANTE: price debe enviarse como string
    const data = {
      name: formData.name.trim(),
      description: formData.description.trim(),
      price: formData.price.toString(), // Enviar como string
      discount_price: formData.discount_price ? formData.discount_price.toString() : null,
      category: formData.category || null,
      global_category: formData.global_category || null,
      image: null,
      image_alt: null,
      is_available: formData.is_available,
      is_featured: formData.is_featured,
      stock: formData.stock ? parseInt(formData.stock) : 0,
      preparation_time: formData.preparation_time ? parseInt(formData.preparation_time) : 15,
      is_vegetarian: formData.is_vegetarian,
      is_vegan: formData.is_vegan,
      is_gluten_free: formData.is_gluten_free,
      order: 0
    }


    let result
    if (isEditing.value) {
      result = await productsStore.updateProduct(route.params.id, data)
    } else {
      result = await productsStore.createProduct(data)
    }
    
    if (result.success) {
      toast.success(isEditing.value ? 'Producto actualizado' : 'Producto creado')
      router.push('/products')
    } else {
      console.error('Error del backend:', result.error)
      toast.error(result.error?.message || 'Error al guardar el producto')
    }
  } catch (error) {
    console.error('Error en saveProduct:', error)
    toast.error('Error al guardar el producto')
  } finally {
    saving.value = false
  }
}

onMounted(async () => {
  try {
    await Promise.all([
      productsStore.fetchGlobalCategories(),
      productsStore.fetchRestaurantCategories()
    ])
    await loadProduct()
  } catch (error) {
    console.error('Error al cargar datos:', error)
  }
})
</script>