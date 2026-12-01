import api from './api'

export const paymentsService = {
  getSettings() {
    return api.get('/payments/settings/')
  },

  updateSettings(data) {
    return api.put('/payments/settings/', data)
  },
}
