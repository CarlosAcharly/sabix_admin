<template>
  <div>
    <div class="d-flex align-center justify-space-between mb-6">
      <div>
        <h1 class="text-h4 font-weight-bold" style="color: #2d3748;">Categorías Globales</h1>
        <p class="text-body-1 text-medium-emphasis">
          Gestiona las categorías globales de productos
        </p>
      </div>
      <v-btn
        color="#6C3CE1"
        prepend-icon="mdi-plus"
        @click="openCreateDialog"
      >
        Nueva Categoría
      </v-btn>
    </div>

    <!-- Grid de Categorías -->
    <v-row>
      <v-col
        v-for="category in productsStore.globalCategories"
        :key="category.id"
        cols="12"
        sm="6"
        md="4"
        lg="3"
      >
        <v-card class="card-hover" rounded="lg">
          <v-card-text class="text-center pa-4">
            <div class="text-h1 mb-2">{{ category.icon || '📦' }}</div>
            <h3 class="text-h6 font-weight-bold">{{ category.name }}</h3>
            <p class="text-caption text-medium-emphasis">{{ category.description || 'Sin descripción' }}</p>
            <v-chip size="small" color="info" class="mt-2">
              {{ category.product_count || 0 }} productos
            </v-chip>
            <v-chip
              :color="category.is_active ? 'success' : 'error'"
              size="small"
              class="mt-2 ml-1"
            >
              {{ category.is_active ? 'Activa' : 'Inactiva' }}
            </v-chip>
          </v-card-text>
          <v-card-actions class="pa-4 pt-0">
            <v-btn
              variant="text"
              size="small"
              color="#6C3CE1"
              @click="editCategory(category)"
            >
              <v-icon icon="mdi-pencil" size="18" class="mr-1" />
              Editar
            </v-btn>
            <v-btn
              variant="text"
              size="small"
              color="error"
              @click="deleteCategory(category)"
            >
              <v-icon icon="mdi-delete" size="18" class="mr-1" />
              Eliminar
            </v-btn>
          </v-card-actions>
        </v-card>
      </v-col>
    </v-row>

    <div v-if="productsStore.loading" class="text-center pa-8">
      <v-progress-circular indeterminate color="#6C3CE1" />
    </div>
    <div v-else-if="productsStore.globalCategories.length === 0" class="text-center pa-8 text-medium-emphasis">
      <v-icon icon="mdi-folder-open" size="48" class="mb-2" />
      <p>No hay categorías globales registradas</p>
    </div>

    <!-- Diálogo de Creación/Edición -->
    <v-dialog v-model="dialog" max-width="500">
      <v-card rounded="lg">
        <v-card-title class="pa-4">
          <span class="text-h6">{{ editingCategory ? 'Editar Categoría' : 'Nueva Categoría' }}</span>
          <v-spacer />
          <v-btn icon variant="text" @click="closeDialog">
            <v-icon icon="mdi-close" />
          </v-btn>
        </v-card-title>
        <v-divider />
        <v-card-text class="pa-4">
          <v-form ref="formRef" @submit.prevent="saveCategory">
            <v-text-field
              v-model="form.name"
              label="Nombre *"
              :rules="[rules.required('El nombre es requerido')]"
            />
            <v-text-field
              v-model="form.description"
              label="Descripción"
            />
            <v-text-field
              v-model="form.icon"
              label="Icono (Emoji)"
              placeholder="📦"
              hint="Ejemplo: 🍕, 🥤, 🍔"
              persistent-hint
            />
            <v-switch
              v-model="form.is_active"
              label="Categoría Activa"
              color="primary"
            />
          </v-form>
        </v-card-text>
        <v-card-actions class="pa-4">
          <v-spacer />
          <v-btn variant="text" @click="closeDialog">Cancelar</v-btn>
          <v-btn color="#6C3CE1" @click="saveCategory" :loading="saving">
            {{ editingCategory ? 'Actualizar' : 'Crear' }}
          </v-btn>
        </v-card-actions>
      </v-card>
    </v-dialog>

    <!-- Diálogo de Confirmación -->
    <v-dialog v-model="confirmDialog" max-width="400">
      <v-card rounded="lg">
        <v-card-title class="pa-4">
          <v-icon icon="mdi-alert" color="warning" size="28" class="mr-2" />
          <span class="text-h6">Confirmar</span>
        </v-card-title>
        <v-divider />
        <v-card-text class="pa-4">
          <p>{{ confirmMessage }}</p>
        </v-card-text>
        <v-card-actions class="pa-4">
          <v-spacer />
          <v-btn variant="text" @click="confirmDialog = false">Cancelar</v-btn>
          <v-btn color="error" @click="confirmAction" :loading="confirmLoading">
            Confirmar
          </v-btn>
        </v-card-actions>
      </v-card>
    </v-dialog>
  </div>
</template>

<script setup>
import { ref, reactive, onMounted } from 'vue'
import { useProductsStore } from '@/stores/products'
import { useToast } from 'vue-toastification'

const productsStore = useProductsStore()
const toast = useToast()

const dialog = ref(false)
const saving = ref(false)
const editingCategory = ref(null)
const formRef = ref(null)
const confirmDialog = ref(false)
const confirmLoading = ref(false)
const confirmMessage = ref('')
const confirmActionFn = ref(null)

const form = reactive({
  name: '',
  description: '',
  icon: '',
  is_active: true,
})

const rules = {
  required: (message) => (v) => !!v || message,
}

const loadCategories = async () => {
  await productsStore.fetchGlobalCategories()
}

const openCreateDialog = () => {
  resetForm()
  dialog.value = true
}

const closeDialog = () => {
  dialog.value = false
  resetForm()
}

const saveCategory = async () => {
  const { valid } = await formRef.value.validate()
  if (!valid) return

  saving.value = true
  try {
    let result
    if (editingCategory.value) {
      result = await productsStore.updateGlobalCategory(editingCategory.value.id, form)
    } else {
      result = await productsStore.createGlobalCategory(form)
    }
    if (result.success) {
      closeDialog()
      loadCategories()
    }
  } finally {
    saving.value = false
  }
}

const editCategory = (category) => {
  editingCategory.value = category
  Object.assign(form, {
    name: category.name,
    description: category.description || '',
    icon: category.icon || '',
    is_active: category.is_active,
  })
  dialog.value = true
}

const deleteCategory = (category) => {
  confirmMessage.value = `¿Estás seguro de eliminar la categoría "${category.name}"?`
  confirmActionFn.value = async () => {
    const result = await productsStore.deleteGlobalCategory(category.id)
    if (result.success) {
      toast.success('Categoría eliminada correctamente')
      loadCategories()
    }
  }
  confirmDialog.value = true
}

const confirmAction = async () => {
  confirmLoading.value = true
  try {
    await confirmActionFn.value()
  } finally {
    confirmLoading.value = false
    confirmDialog.value = false
  }
}

const resetForm = () => {
  editingCategory.value = null
  Object.assign(form, {
    name: '',
    description: '',
    icon: '',
    is_active: true,
  })
}

onMounted(() => {
  loadCategories()
})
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
