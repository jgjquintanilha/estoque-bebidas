import 'vuetify/styles';
import '@mdi/font/css/materialdesignicons.css';
import { createVuetify } from 'vuetify';
import * as components from 'vuetify/components';
import * as directives from 'vuetify/directives';

// Paleta Adega 24: preto, vermelho vinho e dourado
export default createVuetify({
  components,
  directives,
  theme: {
    defaultTheme: 'adega',
    themes: {
      adega: {
        dark: true,
        colors: {
          background: '#0A0A0C',
          surface: '#141417',
          'surface-bright': '#1C1C21',
          'surface-light': '#1C1C21',
          'surface-variant': '#2A2A31',
          'on-surface-variant': '#C9C2B0',
          primary: '#D4AF37', // dourado
          'on-primary': '#0A0A0C',
          secondary: '#B3202E', // vermelho vinho
          'on-secondary': '#FFFFFF',
          error: '#E5484D',
          success: '#3FB27F',
          warning: '#E0A030',
          info: '#D4AF37',
        },
      },
    },
  },
  defaults: {
    VBtn: { rounded: 'lg', style: 'letter-spacing: .08em; font-weight: 600;' },
    VCard: { rounded: 'xl' },
    VTextField: { variant: 'outlined', density: 'comfortable', color: 'primary' },
    VSelect: { variant: 'outlined', density: 'comfortable', color: 'primary' },
    VAutocomplete: { variant: 'outlined', density: 'comfortable', color: 'primary' },
    VTextarea: { variant: 'outlined', density: 'comfortable', color: 'primary' },
  },
});
