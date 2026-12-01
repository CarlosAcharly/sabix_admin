import api from './api'

export const productsService = {
  // ============ CATEGORÍAS GLOBALES (Admin) ============
  
  getGlobalCategories(params = {}) {
    return api.get('/products/admin/categories/', { params })
  },

  createGlobalCategory(data) {
    const payload = {
      name: data.name,
      description: data.description || '',
      icon: data.icon || '📦',
      is_active: data.is_active !== undefined ? data.is_active : true
    }
    return api.post('/products/admin/categories/', payload)
  },

  updateGlobalCategory(id, data) {
    const payload = {
      name: data.name,
      description: data.description || '',
      icon: data.icon || '📦',
      is_active: data.is_active !== undefined ? data.is_active : true
    }
    return api.put(`/products/admin/categories/${id}/`, payload)
  },

  deleteGlobalCategory(id) {
    return api.delete(`/products/admin/categories/${id}/`)
  },

  getGlobalCategory(id) {
    return api.get(`/products/admin/categories/${id}/`)
  },

  // ============ CATEGORÍAS DE RESTAURANTES ============
  
  getRestaurantCategories(params = {}) {
    return api.get('/products/restaurant-categories/', { params })
  },

  createRestaurantCategory(data) {
    return api.post('/products/restaurant-categories/', data)
  },

  getRestaurantCategory(id) {
    return api.get(`/products/restaurant-categories/${id}/`)
  },

  updateRestaurantCategory(id, data) {
    return api.put(`/products/restaurant-categories/${id}/`, data)
  },

  deleteRestaurantCategory(id) {
    return api.delete(`/products/restaurant-categories/${id}/`)
  },

  // ============ PRODUCTOS ============
  
  getProducts(params = {}) {
    return api.get('/products/products/', { params })
  },

  /**
   * CREAR PRODUCTO
   * IMPORTANTE: 
   * - NO enviar 'restaurant' - el backend lo asigna del usuario autenticado
   * - price debe enviarse como string
   * - Los campos null son aceptados
   */
  createProduct(data) {
    // Validar campos requeridos
    if (!data.name || data.name.trim() === '') {
      return Promise.reject({ message: 'El nombre del producto es requerido' })
    }
    if (!data.description || data.description.trim() === '') {
      return Promise.reject({ message: 'La descripción del producto es requerida' })
    }
    if (!data.price || parseFloat(data.price) <= 0) {
      return Promise.reject({ message: 'El precio debe ser mayor a 0' })
    }

    // Construir payload EXACTAMENTE como en el ejemplo que funciona
    const payload = {
      name: data.name.trim(),
      description: data.description.trim(),
      price: data.price.toString(), // Enviar como string
      discount_price: data.discount_price ? data.discount_price.toString() : null,
      category: data.category || null,
      global_category: data.global_category || null,
      image: null,
      image_alt: null,
      is_available: data.is_available !== undefined ? data.is_available : true,
      is_featured: data.is_featured || false,
      stock: data.stock ? parseInt(data.stock) : 0,
      preparation_time: data.preparation_time ? parseInt(data.preparation_time) : 15,
      is_vegetarian: data.is_vegetarian || false,
      is_vegan: data.is_vegan || false,
      is_gluten_free: data.is_gluten_free || false,
      order: data.order || 0
    }

    return api.post('/products/products/', payload)
  },

  getProduct(id) {
    return api.get(`/products/products/${id}/`)
  },

  updateProduct(id, data) {
    const payload = {
      name: data.name.trim(),
      description: data.description.trim(),
      price: data.price.toString(),
      discount_price: data.discount_price ? data.discount_price.toString() : null,
      category: data.category || null,
      global_category: data.global_category || null,
      image: null,
      image_alt: null,
      is_available: data.is_available !== undefined ? data.is_available : true,
      is_featured: data.is_featured || false,
      stock: data.stock ? parseInt(data.stock) : 0,
      preparation_time: data.preparation_time ? parseInt(data.preparation_time) : 15,
      is_vegetarian: data.is_vegetarian || false,
      is_vegan: data.is_vegan || false,
      is_gluten_free: data.is_gluten_free || false,
      order: data.order || 0
    }

    return api.put(`/products/products/${id}/`, payload)
  },

  deleteProduct(id) {
    return api.delete(`/products/products/${id}/`)
  },

  // ============ ENDPOINTS PÚBLICOS ============
  
  getRestaurantProducts(restaurantId, params = {}) {
    return api.get(`/products/restaurants/${restaurantId}/products/`, { params })
  },

  searchProducts(query) {
    return api.get('/products/search/', { params: { q: query } })
  },

  // ============ OPCIONES DE PRODUCTOS ============
  
  getProductOptions(productId) {
    return api.get(`/products/products/${productId}/options/`)
  },

  createProductOption(productId, data) {
    return api.post(`/products/products/${productId}/options/`, data)
  },

  createOptionChoice(optionId, data) {
    return api.post(`/products/options/${optionId}/choices/`, data)
  },
}