// Formateadores
export const formatCurrency = (amount, currency = 'MXN') => {
  return new Intl.NumberFormat('es-MX', {
    style: 'currency',
    currency: currency,
  }).format(amount)
}

export const formatDate = (date, format = 'short') => {
  if (!date) return '-'
  const d = new Date(date)
  if (format === 'short') {
    return d.toLocaleDateString('es-ES', {
      day: '2-digit',
      month: '2-digit',
      year: 'numeric',
    })
  }
  return d.toLocaleDateString('es-ES', {
    day: '2-digit',
    month: 'long',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  })
}

export const formatTimeAgo = (date) => {
  if (!date) return '-'
  const now = new Date()
  const d = new Date(date)
  const diff = Math.floor((now - d) / 1000)
  
  if (diff < 60) return 'Hace un momento'
  if (diff < 3600) return `Hace ${Math.floor(diff / 60)} min`
  if (diff < 86400) return `Hace ${Math.floor(diff / 3600)} h`
  if (diff < 604800) return `Hace ${Math.floor(diff / 86400)} d`
  if (diff < 2592000) return `Hace ${Math.floor(diff / 604800)} sem`
  if (diff < 31536000) return `Hace ${Math.floor(diff / 2592000)} mes`
  return `Hace ${Math.floor(diff / 31536000)} año`
}

// Validadores
export const validators = {
  required: (value) => !!value || 'Este campo es requerido',
  email: (value) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value) || 'Email inválido',
  phone: (value) => /^[0-9]{10,15}$/.test(value) || 'Teléfono inválido',
  minLength: (min) => (value) => value?.length >= min || `Mínimo ${min} caracteres`,
  maxLength: (max) => (value) => value?.length <= max || `Máximo ${max} caracteres`,
}

// Generadores
export const generateId = () => {
  return Math.random().toString(36).substring(2, 15) + Math.random().toString(36).substring(2, 15)
}

export const getInitials = (name) => {
  if (!name) return ''
  return name.split(' ').map(n => n.charAt(0)).join('').toUpperCase().slice(0, 2)
}

// Colores y estilos
export const getStatusColor = (status) => {
  const colors = {
    pending: 'warning',
    preparing: 'info',
    in_transit: 'primary',
    delivered: 'success',
    cancelled: 'error',
    active: 'success',
    inactive: 'error',
    verified: 'success',
    unverified: 'warning',
  }
  return colors[status] || 'grey'
}

export const getStatusLabel = (status) => {
  const labels = {
    pending: 'Pendiente',
    preparing: 'Preparando',
    in_transit: 'En Camino',
    delivered: 'Entregado',
    cancelled: 'Cancelado',
    active: 'Activo',
    inactive: 'Inactivo',
    verified: 'Verificado',
    unverified: 'No Verificado',
  }
  return labels[status] || status
}

// Manejo de errores
export const getErrorMessage = (error) => {
  if (error.response) {
    const data = error.response.data
    if (data.message) return data.message
    if (data.detail) return data.detail
    if (data.error) return data.error
    if (typeof data === 'string') return data
    return 'Error en el servidor'
  }
  if (error.request) {
    return 'No se pudo conectar con el servidor'
  }
  return error.message || 'Error desconocido'
}

// Exportar a CSV
export const exportToCSV = (data, filename = 'export.csv') => {
  if (!data || data.length === 0) return
  
  const headers = Object.keys(data[0])
  const csv = [
    headers.join(','),
    ...data.map(row => headers.map(header => JSON.stringify(row[header] || '')).join(','))
  ].join('\n')
  
  const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' })
  const link = document.createElement('a')
  link.href = URL.createObjectURL(blob)
  link.download = filename
  link.click()
  URL.revokeObjectURL(link.href)
}

// Descargar archivo
export const downloadFile = (url, filename) => {
  const link = document.createElement('a')
  link.href = url
  link.download = filename
  document.body.appendChild(link)
  link.click()
  document.body.removeChild(link)
}

// Copiar al portapapeles
export const copyToClipboard = async (text) => {
  try {
    await navigator.clipboard.writeText(text)
    return { success: true }
  } catch (error) {
    console.error('Error al copiar:', error)
    return { success: false, error }
  }
}