import { defineStore } from 'pinia'
import { productsService } from '@/services/products.service'
import { handleApiError } from '@/services/api'
import { useToast } from 'vue-toastification'

const toast = useToast()

export const useProductsStore = defineStore('products', {
  state: () => ({
    products: [],
    currentProduct: null,
    globalCategories: [],
    currentGlobalCategory: null,
    restaurantCategories: [],
    currentRestaurantCategory: null,
    loading: false,
    error: null,
    pagination: {
      currentPage: 1,
      totalPages: 1,
      totalItems: 0,
      itemsPerPage: 10,
    },
    filters: {
      restaurant: '',
      category: '',
      global_category: '',
      is_available: null,
      is_featured: null,
      search: '',
    },
    stats: {
      total_products: 0,
      total_categories: 0,
      total_restaurants: 0,
      featured_products: 0,
      available_products: 0,
    },
  }),

  getters: {
    availableProducts: (state) => state.products.filter(p => p.is_available),
    featuredProducts: (state) => state.products.filter(p => p.is_featured),
    productsByRestaurant: (state) => (restaurantId) => {
      return state.products.filter(p => p.restaurant === restaurantId)
    },
    productsByCategory: (state) => (categoryId) => {
      return state.products.filter(p => p.category === categoryId)
    },
    activeGlobalCategories: (state) => state.globalCategories.filter(c => c.is_active),
    activeRestaurantCategories: (state) => state.restaurantCategories.filter(c => c.is_active),
  },

  actions: {
    // ============ CATEGORÍAS GLOBALES ============
    
    async fetchGlobalCategories(params = {}) {
      this.loading = true
      this.error = null
      try {
        const response = await productsService.getGlobalCategories(params)
        this.globalCategories = response.data.results || response.data
        return { success: true, data: response.data }
      } catch (error) {
        this.error = handleApiError(error)
        if (import.meta.env.VITE_ENVIRONMENT === 'development') {
          this.globalCategories = [
            { id: 1, name: 'Pizzas', description: 'Deliciosas pizzas', icon: '🍕', is_active: true },
            { id: 2, name: 'Bebidas', description: 'Refrescos y jugos', icon: '🥤', is_active: true },
            { id: 3, name: 'Postres', description: 'Dulces tentaciones', icon: '🍰', is_active: true },
          ]
          return { success: true, data: this.globalCategories }
        }
        toast.error('Error al cargar categorías globales')
        return { success: false, error: this.error }
      } finally {
        this.loading = false
      }
    },

    async createGlobalCategory(data) {
      this.loading = true
      this.error = null
      try {
        const response = await productsService.createGlobalCategory(data)
        this.globalCategories.unshift(response.data)
        toast.success('Categoría creada correctamente')
        return { success: true, data: response.data }
      } catch (error) {
        this.error = handleApiError(error)
        toast.error(this.error.message || 'Error al crear categoría')
        return { success: false, error: this.error }
      } finally {
        this.loading = false
      }
    },

    async updateGlobalCategory(id, data) {
      this.loading = true
      this.error = null
      try {
        const response = await productsService.updateGlobalCategory(id, data)
        const index = this.globalCategories.findIndex(c => c.id === id)
        if (index !== -1) {
          this.globalCategories[index] = response.data
        }
        toast.success('Categoría actualizada correctamente')
        return { success: true, data: response.data }
      } catch (error) {
        this.error = handleApiError(error)
        toast.error(this.error.message || 'Error al actualizar categoría')
        return { success: false, error: this.error }
      } finally {
        this.loading = false
      }
    },

    async deleteGlobalCategory(id) {
      this.loading = true
      this.error = null
      try {
        await productsService.deleteGlobalCategory(id)
        this.globalCategories = this.globalCategories.filter(c => c.id !== id)
        toast.success('Categoría eliminada correctamente')
        return { success: true }
      } catch (error) {
        this.error = handleApiError(error)
        toast.error(this.error.message || 'Error al eliminar categoría')
        return { success: false, error: this.error }
      } finally {
        this.loading = false
      }
    },

    // ============ CATEGORÍAS DE RESTAURANTES ============
    
    async fetchRestaurantCategories(params = {}) {
      this.loading = true
      this.error = null
      try {
        const response = await productsService.getRestaurantCategories(params)
        this.restaurantCategories = response.data.results || response.data
        return { success: true, data: response.data }
      } catch (error) {
        this.error = handleApiError(error)
        if (import.meta.env.VITE_ENVIRONMENT === 'development') {
          this.restaurantCategories = [
            { id: 1, name: 'Pizzas Especiales', is_active: true },
            { id: 2, name: 'Pastas', is_active: true },
            { id: 3, name: 'Ensaladas', is_active: true },
          ]
          return { success: true, data: this.restaurantCategories }
        }
        return { success: false, error: this.error }
      } finally {
        this.loading = false
      }
    },

    // ============ PRODUCTOS ============
    
    async fetchProducts(page = 1) {
      this.loading = true
      this.error = null
      try {
        const params = {
          page,
          page_size: this.pagination.itemsPerPage,
          ...this.filters,
        }
        Object.keys(params).forEach(key => {
          if (params[key] === '' || params[key] === null || params[key] === undefined) {
            delete params[key]
          }
        })

        const response = await productsService.getProducts(params)
        this.products = response.data.results || response.data
        this.pagination = {
          currentPage: page,
          totalPages: Math.ceil(response.data.count / this.pagination.itemsPerPage) || 1,
          totalItems: response.data.count || response.data.length,
          itemsPerPage: this.pagination.itemsPerPage,
        }
        return { success: true, data: response.data }
      } catch (error) {
        this.error = handleApiError(error)
        toast.error(this.error.message || 'Error al cargar productos')
        return { success: false, error: this.error }
      } finally {
        this.loading = false
      }
    },

    async fetchProduct(id) {
      this.loading = true
      this.error = null
      try {
        const response = await productsService.getProduct(id)
        this.currentProduct = response.data
        return { success: true, data: response.data }
      } catch (error) {
        this.error = handleApiError(error)
        toast.error(this.error.message || 'Error al cargar producto')
        return { success: false, error: this.error }
      } finally {
        this.loading = false
      }
    },

    async createProduct(data) {
      this.loading = true
      this.error = null
      try {
        const response = await productsService.createProduct(data)
        this.products.unshift(response.data)
        toast.success('Producto creado correctamente')
        return { success: true, data: response.data }
      } catch (error) {
        this.error = handleApiError(error)
        console.error('Error al crear producto:', error)
        toast.error(this.error.message || 'Error al crear producto')
        return { success: false, error: this.error }
      } finally {
        this.loading = false
      }
    },

    async updateProduct(id, data) {
      this.loading = true
      this.error = null
      try {
        const response = await productsService.updateProduct(id, data)
        const index = this.products.findIndex(p => p.id === id)
        if (index !== -1) {
          this.products[index] = response.data
        }
        if (this.currentProduct?.id === id) {
          this.currentProduct = response.data
        }
        toast.success('Producto actualizado correctamente')
        return { success: true, data: response.data }
      } catch (error) {
        this.error = handleApiError(error)
        toast.error(this.error.message || 'Error al actualizar producto')
        return { success: false, error: this.error }
      } finally {
        this.loading = false
      }
    },

    async deleteProduct(id) {
      this.loading = true
      this.error = null
      try {
        await productsService.deleteProduct(id)
        this.products = this.products.filter(p => p.id !== id)
        if (this.currentProduct?.id === id) {
          this.currentProduct = null
        }
        toast.success('Producto eliminado correctamente')
        return { success: true }
      } catch (error) {
        this.error = handleApiError(error)
        toast.error(this.error.message || 'Error al eliminar producto')
        return { success: false, error: this.error }
      } finally {
        this.loading = false
      }
    },

    // ============ FILTROS ============
    
    setFilters(filters) {
      this.filters = { ...this.filters, ...filters }
    },

    clearFilters() {
      this.filters = {
        restaurant: '',
        category: '',
        global_category: '',
        is_available: null,
        is_featured: null,
        search: '',
      }
    },

    // ============ ESTADÍSTICAS ============
    
    async fetchStats() {
      this.loading = true
      this.error = null
      try {
        this.stats = {
          total_products: this.products.length,
          total_categories: this.globalCategories.length,
          total_restaurants: [...new Set(this.products.map(p => p.restaurant))].length,
          featured_products: this.products.filter(p => p.is_featured).length,
          available_products: this.products.filter(p => p.is_available).length,
        }
        return { success: true, stats: this.stats }
      } catch (error) {
        this.error = handleApiError(error)
        return { success: false, error: this.error }
      } finally {
        this.loading = false
      }
    },

    // ============ RESET ============
    
    resetState() {
      this.products = []
      this.currentProduct = null
      this.globalCategories = []
      this.currentGlobalCategory = null
      this.restaurantCategories = []
      this.currentRestaurantCategory = null
      this.loading = false
      this.error = null
      this.pagination = {
        currentPage: 1,
        totalPages: 1,
        totalItems: 0,
        itemsPerPage: 10,
      }
      this.filters = {
        restaurant: '',
        category: '',
        global_category: '',
        is_available: null,
        is_featured: null,
        search: '',
      }
      this.stats = {
        total_products: 0,
        total_categories: 0,
        total_restaurants: 0,
        featured_products: 0,
        available_products: 0,
      }
    },
  },
})