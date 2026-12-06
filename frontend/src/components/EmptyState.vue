<template>
  <v-card variant="outlined" class="pa-8 text-center">
    <v-icon size="64" color="grey">{{ icone }}</v-icon>
    <h3 class="mt-4">{{ titulo }}</h3>
    <p class="text-medium-emphasis">{{ mensagem }}</p>
    <slot />
  </v-card>
</template>

<script setup>
defineProps({
  icone: { type: String, default: 'mdi-inbox-outline' },
  titulo: { type: String, default: 'Nada por aqui' },
  mensagem: { type: String, default: 'Nenhum registro encontrado.' },
});
</script>