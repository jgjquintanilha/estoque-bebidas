<template>
  <v-form @submit.prevent="enviar" ref="formRef" v-model="formValido">
    <v-row>
      <v-col cols="12" md="5">
        <v-select
          v-model="modelo.produto_id"
          :items="produtos"
          item-title="rotulo"
          item-value="id"
          label="Produto *"
          :rules="[obrigatorio]"
          variant="outlined"
          @update:model-value="atualizarSelecionado"
        />
      </v-col>

      <v-col cols="12" md="3">
        <v-select
          v-model="modelo.tipo"
          :items="['ENTRADA', 'SAIDA']"
          label="Tipo *"
          :rules="[obrigatorio]"
          variant="outlined"
        />
      </v-col>

      <v-col cols="12" md="2">
        <v-text-field
          v-model.number="modelo.quantidade"
          label="Qtd *"
          type="number"
          min="1"
          :rules="[obrigatorio, positivo]"
          variant="outlined"
        />
      </v-col>

      <v-col cols="12" md="2" class="d-flex align-center">
        <v-chip v-if="produtoSelecionado" color="info" variant="flat">
          Estoque: {{ produtoSelecionado.quantidade_estoque }}
        </v-chip>
      </v-col>

      <v-col cols="12">
        <v-text-field
          v-model="modelo.motivo"
          label="Motivo (opcional)"
          variant="outlined"
        />
      </v-col>
    </v-row>

    <div class="d-flex justify-end">
      <v-btn
        color="primary"
        variant="flat"
        type="submit"
        :loading="salvando"
        :disabled="!formValido"
      >
        Registrar movimentação
      </v-btn>
    </div>
  </v-form>
</template>

<script setup>
import { reactive, ref } from 'vue';

const props = defineProps({
  produtos: { type: Array, default: () => [] },
  salvando: { type: Boolean, default: false },
});

const emit = defineEmits(['submit']);

const formRef = ref(null);
const formValido = ref(false);
const produtoSelecionado = ref(null);

const modelo = reactive({
  produto_id: null,
  tipo: 'ENTRADA',
  quantidade: 1,
  motivo: '',
});

function atualizarSelecionado(id) {
  produtoSelecionado.value = props.produtos.find((p) => p.id === id) || null;
}

const obrigatorio = (v) =>
  (v !== null && v !== undefined && v !== '') || 'Campo obrigatório';
const positivo = (v) => Number(v) > 0 || 'Deve ser > 0';

function enviar() {
  if (!formValido.value) return;
  emit('submit', { ...modelo });
}
</script>