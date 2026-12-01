<template>
  <div>
    <div class="mb-6">
      <h1 class="text-h4 font-weight-bold">Configuración</h1>
      <p class="text-body-1 text-medium-emphasis">Ajusta el tema y tus preferencias de notificación</p>
    </div>

    <v-card rounded="lg" class="mb-4">
      <v-card-title>Apariencia</v-card-title>
      <v-divider />
      <v-card-text>
        <v-select v-model="selectedTheme" :items="themeOptions" label="Tema" @update:model-value="saveTheme" />
      </v-card-text>
    </v-card>

    <v-card rounded="lg" class="mb-4">
      <v-card-title class="d-flex align-center">
        <v-icon icon="mdi-cash-multiple" class="mr-2" />
        Tarifas y comisiones
      </v-card-title>
      <v-divider />
      <v-card-text>
        <p class="text-body-2 text-medium-emphasis mb-4">
          Define la comisión de la plataforma y el pago fijo del repartidor. Estos valores se usan al procesar cada pago.
        </p>
        <v-progress-linear v-if="paymentSettingsLoading" indeterminate color="primary" class="mb-4" />
        <v-alert v-if="paymentSettingsError" type="error" variant="tonal" class="mb-4">
          {{ paymentSettingsError }}
          <v-btn v-if="!paymentSettingsLoaded" variant="text" size="small" @click="loadPaymentSettings">
            Reintentar
          </v-btn>
        </v-alert>
        <v-form ref="paymentForm" @submit.prevent="savePaymentSettings">
          <v-row>
            <v-col cols="12" md="6">
              <v-text-field
                v-model="paymentSettings.platform_fee_percentage"
                label="Comisión de la plataforma"
                suffix="%"
                type="number"
                min="0"
                max="100"
                step="0.01"
                variant="outlined"
                :rules="platformFeeRules"
                :disabled="!paymentSettingsLoaded || paymentSettingsLoading"
                hint="Porcentaje configurado por pedido (de 0 a 100)."
                persistent-hint
              />
            </v-col>
            <v-col cols="12" md="6">
              <v-text-field
                v-model="paymentSettings.delivery_fee_fixed"
                label="Pago fijo al repartidor"
                prefix="$"
                suffix="MXN"
                type="number"
                min="0"
                step="0.01"
                variant="outlined"
                :rules="deliveryFeeRules"
                :disabled="!paymentSettingsLoaded || paymentSettingsLoading"
                hint="Monto fijo por entrega."
                persistent-hint
              />
            </v-col>
          </v-row>
          <div class="d-flex align-center justify-space-between flex-wrap ga-2 mt-2">
            <span v-if="paymentSettingsUpdatedAt" class="text-caption text-medium-emphasis">
              Última actualización: {{ formatSettingsDate(paymentSettingsUpdatedAt) }}
            </span>
            <v-spacer />
            <v-btn
              color="primary"
              type="submit"
              prepend-icon="mdi-content-save"
              :loading="paymentSettingsSaving"
              :disabled="!paymentSettingsLoaded || paymentSettingsLoading"
            >
              Guardar tarifas
            </v-btn>
          </div>
        </v-form>
        <v-alert type="info" variant="tonal" density="compact" class="mt-4">
          Los pagos del sistema son simulados; esta configuración no realiza cargos reales.
        </v-alert>
      </v-card-text>
    </v-card>

    <v-card rounded="lg">
      <v-card-title>Notificaciones</v-card-title>
      <v-divider />
      <v-card-text>
        <v-progress-linear v-if="loading" indeterminate color="primary" class="mb-4" />
        <v-alert v-if="error" type="error" variant="tonal" class="mb-4">{{ error }}</v-alert>
        <v-list>
          <v-list-item title="Notificaciones push">
            <template #append><v-switch v-model="preferences.push_enabled" color="primary" hide-details /></template>
          </v-list-item>
          <v-list-item title="Notificaciones por correo">
            <template #append><v-switch v-model="preferences.email_enabled" color="primary" hide-details /></template>
          </v-list-item>
          <v-list-item title="Notificaciones SMS">
            <template #append><v-switch v-model="preferences.sms_enabled" color="primary" hide-details /></template>
          </v-list-item>
          <v-list-item title="Notificaciones en la aplicación">
            <template #append><v-switch v-model="preferences.in_app_enabled" color="primary" hide-details /></template>
          </v-list-item>
          <v-list-item title="Actualizaciones de pedidos">
            <template #append><v-switch v-model="preferences.order_notifications" color="primary" hide-details /></template>
          </v-list-item>
          <v-list-item title="Promociones">
            <template #append><v-switch v-model="preferences.promotion_notifications" color="primary" hide-details /></template>
          </v-list-item>
          <v-list-item title="Avisos del sistema">
            <template #append><v-switch v-model="preferences.system_notifications" color="primary" hide-details /></template>
          </v-list-item>
        </v-list>
        <div class="d-flex justify-end mt-4">
          <v-btn color="primary" :loading="saving" @click="savePreferences">Guardar preferencias</v-btn>
        </div>
      </v-card-text>
    </v-card>
  </div>
</template>

<script setup>
import { onMounted, reactive, ref } from 'vue'
import { useTheme } from 'vuetify'
import { useNotificationsStore } from '@/stores/notifications'
import { paymentsService } from '@/services/payments.service'
import { handleApiError } from '@/services/api'
import { useToast } from 'vue-toastification'

const theme = useTheme()
const notificationsStore = useNotificationsStore()
const toast = useToast()
const selectedTheme = ref(theme.global.name.value)
const loading = ref(false)
const saving = ref(false)
const error = ref('')
const preferences = reactive({ ...notificationsStore.preferences })
const paymentForm = ref(null)
const paymentSettings = reactive({
  platform_fee_percentage: '',
  delivery_fee_fixed: '',
})
const paymentSettingsLoading = ref(false)
const paymentSettingsSaving = ref(false)
const paymentSettingsLoaded = ref(false)
const paymentSettingsError = ref('')
const paymentSettingsUpdatedAt = ref('')
const themeOptions = [
  { title: 'Claro', value: 'light' },
  { title: 'Oscuro', value: 'dark' },
]
const platformFeeRules = [
  value => value !== '' && Number.isFinite(Number(value)) || 'Ingresa un porcentaje válido.',
  value => Number(value) >= 0 && Number(value) <= 100 || 'El porcentaje debe estar entre 0 y 100.',
]
const deliveryFeeRules = [
  value => value !== '' && Number.isFinite(Number(value)) || 'Ingresa un monto válido.',
  value => Number(value) >= 0 || 'El monto no puede ser negativo.',
]

const saveTheme = value => {
  theme.global.name.value = value
  localStorage.setItem('theme', value)
}

const loadPreferences = async () => {
  loading.value = true
  error.value = ''
  try {
    const result = await notificationsStore.fetchPreferences()
    if (!result.success) {
      error.value = result.error?.message || 'No se pudieron cargar las preferencias.'
      return
    }
    Object.assign(preferences, result.preferences)
  } catch (loadError) {
    error.value = loadError.message || 'No se pudieron cargar las preferencias.'
  } finally {
    loading.value = false
  }
}

const savePreferences = async () => {
  saving.value = true
  try {
    const result = await notificationsStore.updatePreferences({ ...preferences })
    if (!result.success) {
      toast.error(result.error?.message || 'No se pudieron guardar las preferencias.')
    }
  } catch (saveError) {
    toast.error(saveError.message || 'No se pudieron guardar las preferencias.')
  } finally {
    saving.value = false
  }
}

const loadPaymentSettings = async () => {
  paymentSettingsLoading.value = true
  paymentSettingsError.value = ''
  try {
    const { data } = await paymentsService.getSettings()
    paymentSettings.platform_fee_percentage = String(data.platform_fee_percentage ?? '')
    paymentSettings.delivery_fee_fixed = String(data.delivery_fee_fixed ?? '')
    paymentSettingsUpdatedAt.value = data.updated_at || ''
    paymentSettingsLoaded.value = true
  } catch (loadError) {
    paymentSettingsError.value = handleApiError(loadError).message
  } finally {
    paymentSettingsLoading.value = false
  }
}

const savePaymentSettings = async () => {
  const { valid } = await paymentForm.value.validate()
  if (!valid) return

  paymentSettingsSaving.value = true
  paymentSettingsError.value = ''
  try {
    const { data } = await paymentsService.updateSettings({
      platform_fee_percentage: String(paymentSettings.platform_fee_percentage),
      delivery_fee_fixed: String(paymentSettings.delivery_fee_fixed),
    })
    paymentSettings.platform_fee_percentage = String(data.platform_fee_percentage)
    paymentSettings.delivery_fee_fixed = String(data.delivery_fee_fixed)
    paymentSettingsUpdatedAt.value = data.updated_at || ''
    toast.success('Tarifas actualizadas correctamente.')
  } catch (saveError) {
    paymentSettingsError.value = handleApiError(saveError).message
  } finally {
    paymentSettingsSaving.value = false
  }
}

const formatSettingsDate = date => new Date(date).toLocaleString('es-MX')

onMounted(() => {
  loadPreferences()
  loadPaymentSettings()
})
</script>
