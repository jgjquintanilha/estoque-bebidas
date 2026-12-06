<template>
  <v-dialog
    :model-value="modelValue"
    max-width="460"
    @update:model-value="$emit('update:modelValue', $event)"
  >
    <v-card>
      <v-card-title>{{ titulo }}</v-card-title>
      <v-card-text>{{ mensagem }}</v-card-text>
      <v-card-actions>
        <v-spacer />
        <v-btn variant="text" @click="$emit('update:modelValue', false)">Cancelar</v-btn>
        <v-btn
          :color="corConfirmar"
          variant="flat"
          :loading="carregando"
          @click="$emit('confirmar')"
        >
          {{ labelConfirmar }}
        </v-btn>
      </v-card-actions>
    </v-card>
  </v-dialog>
</template>

<script setup>
defineProps({
  modelValue: { type: Boolean, required: true },
  titulo: { type: String, default: 'Confirmar ação' },
  mensagem: { type: String, default: 'Deseja realmente prosseguir?' },
  labelConfirmar: { type: String, default: 'Confirmar' },
  corConfirmar: { type: String, default: 'error' },
  carregando: { type: Boolean, default: false },
});
defineEmits(['update:modelValue', 'confirmar']);
</script>