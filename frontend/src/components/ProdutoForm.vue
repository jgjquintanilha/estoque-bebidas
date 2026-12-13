<template>
  <v-form @submit.prevent="enviar" ref="formRef" v-model="formValido">
    <v-row>
      <v-col cols="12" md="8">
        <v-text-field
          v-model="modelo.nome"
          label="Nome do produto *"
          :rules="[obrigatorio]"
          variant="outlined"
        />
      </v-col>
      <v-col cols="12" md="4">
        <v-text-field
          v-model="modelo.marca"
          label="Marca *"
          :rules="[obrigatorio]"
          variant="outlined"
        />
      </v-col>

      <v-col cols="12" md="6">
        <v-select
          v-model="modelo.categoria_id"
          :items="categorias"
          item-title="nome"
          item-value="id"
          label="Categoria *"
          :rules="[obrigatorio]"
          variant="outlined"
        />
      </v-col>

      <v-col cols="12" md="3">
        <v-text-field
          v-model.number="modelo.volume_ml"
          label="Volume (ml) *"
          type="number"
          min="1"
          :rules="[obrigatorio, positivo]"
          variant="outlined"
        />
      </v-col>

      <v-col cols="12" md="3">
        <v-text-field
          v-model.number="modelo.teor_alcoolico"
          label="Teor alcoólico (%)"
          type="number"
          step="0.1"
          min="0"
          :rules="[naoNegativo]"
          variant="outlined"
        />
      </v-col>

      <v-col cols="12" md="3">
        <v-text-field
          v-model.number="modelo.preco_custo"
          label="Preço de custo (R$) *"
          type="number"
          step="0.01"
          min="0"
          :rules="[obrigatorio, naoNegativo]"
          variant="outlined"
        />
      </v-col>

      <v-col cols="12" md="3">
        <v-text-field
          v-model.number="modelo.preco_venda"
          label="Preço de venda (R$) *"
          type="number"
          step="0.01"
          min="0"
          :rules="[obrigatorio, naoNegativo]"
          variant="outlined"
        />
      </v-col>

      <v-col cols="12" md="3">
        <v-text-field
          v-model.number="modelo.quantidade_estoque"
          label="Estoque atual *"
          type="number"
          min="0"
          :rules="[obrigatorio, naoNegativo]"
          variant="outlined"
        />
      </v-col>

      <v-col cols="12" md="3">
        <v-text-field
          v-model.number="modelo.estoque_minimo"
          label="Estoque mínimo *"
          type="number"
          min="0"
          :rules="[obrigatorio, naoNegativo]"
          variant="outlined"
        />
      </v-col>

      <v-col cols="12" md="6">
        <v-text-field
          v-model="modelo.codigo_barras"
          label="Código de barras *"
          :rules="[obrigatorio]"
          variant="outlined"
        />
        <v-btn
          variant="tonal"
          color="primary"
          prepend-icon="mdi-barcode"
          :loading="buscando"
          :disabled="!modelo.codigo_barras"
          @click="buscarPorCodigo"
        >
          Buscar dados
        </v-btn>
      </v-col>

      <v-col cols="12" md="3">
        <v-text-field
          v-model="modelo.data_validade"
          label="Data de validade *"
          type="date"
          :rules="[obrigatorio]"
          variant="outlined"
        />
      </v-col>

      <v-col cols="12" md="3" class="d-flex align-center">
        <v-switch v-model="modelo.ativo" label="Produto ativo" color="primary" />
      </v-col>
    </v-row>

    <div class="d-flex justify-end mt-4">
      <v-btn variant="text" class="mr-2" :disabled="salvando" @click="$emit('cancelar')">
        Cancelar
      </v-btn>
      <v-btn
        color="primary"
        variant="flat"
        type="submit"
        :loading="salvando"
        :disabled="!formValido"
      >
        {{ modoEdicao ? 'Salvar alterações' : 'Criar produto' }}
      </v-btn>
    </div>
  </v-form>
</template>

<script setup>
import { reactive, ref, watch } from 'vue';
import { useUiStore } from '../stores/uiStore.js';
import { buscarProduto } from '../services/openFoodFacts.js';

const props = defineProps({
  modeloInicial: { type: Object, required: true },
  categorias: { type: Array, default: () => [] },
  salvando: { type: Boolean, default: false },
  modoEdicao: { type: Boolean, default: false },
});

const emit = defineEmits(['submit', 'cancelar']);

const ui = useUiStore();
const buscando = ref(false);

async function buscarPorCodigo() {
  buscando.value = true;
  try {
    const p = await buscarProduto(modelo.codigo_barras);
    if (!p) {
      ui.notificarErro('Código não encontrado na Open Food Facts. Preencha manualmente.');
      return;
    }
    if (p.nome) modelo.nome = p.nome;
    if (p.marca) modelo.marca = p.marca;
    if (p.volume_ml) modelo.volume_ml = p.volume_ml;
    ui.notificar('Dados encontrados. Confira antes de salvar.');
  } catch (e) {
    ui.notificarErro('Não foi possível consultar a Open Food Facts. Tente novamente.');
  } finally {
    buscando.value = false;
  }
}

const formRef = ref(null);
const formValido = ref(false);
const modelo = reactive({ ...props.modeloInicial });

watch(
  () => props.modeloInicial,
  (novo) => Object.assign(modelo, novo),
  { deep: true },
);

const obrigatorio = (v) =>
  (v !== null && v !== undefined && v !== '' && v !== 0) || 'Campo obrigatório';

const naoNegativo = (v) =>
  v === null || v === undefined || Number(v) >= 0 || 'Deve ser ≥ 0';

const positivo = (v) => Number(v) > 0 || 'Deve ser > 0';

function enviar() {
  if (!formValido.value) return;
  emit('submit', { ...modelo });
}
</script>