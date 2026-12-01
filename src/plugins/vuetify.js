import '@mdi/font/css/materialdesignicons.css'
import 'vuetify/styles'
import { createVuetify } from 'vuetify'
import * as components from 'vuetify/components'
import * as directives from 'vuetify/directives'

const darkTheme = {
  dark: true,
  colors: {
    background: '#15172A',
    surface: '#20233B',
    primary: '#6C3CE1',
    secondary: '#4388F5',
    error: '#FF5252',
    info: '#4388F5',
    success: '#4CAF50',
    warning: '#FFC107',
  },
}

const lightTheme = {
  dark: false,
  colors: {
    background: '#F4F6FB',
    surface: '#FFFFFF',
    primary: '#6C3CE1',
    secondary: '#4388F5',
    error: '#FF5252',
    info: '#4388F5',
    success: '#4CAF50',
    warning: '#FFC107',
  },
}

export default createVuetify({
  components,
  directives,
  theme: {
    defaultTheme: 'light',
    themes: {
      light: lightTheme,
      dark: darkTheme,
    },
  },
  defaults: {
    VBtn: {
      variant: 'flat',
      rounded: 'md',
    },
    VCard: {
      elevation: 0,
      rounded: 'lg',
    },
    VTextField: {
      variant: 'outlined',
      density: 'comfortable',
    },
    VSelect: {
      variant: 'outlined',
      density: 'comfortable',
    },
  },
})