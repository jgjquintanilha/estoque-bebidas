<template>
  <div>
    <h1 class="text-h4 mb-4">Movimentações de estoque</h1>

    <v-card variant="outlined" class="pa-4 mb-6">
      <v-card-title class="px-0">Registrar entrada/saída</v-card-title>
      <MovimentacaoForm
        :produtos="produtosParaSelect"
        :salvando="salvando"
        @submit="registrar"
      />
    </v-card>

    <v-card variant="outlined">
      <v-card-title class="d-flex align-center">
        Histórico
        <v-spacer />
        <v-select
          v-model="filtroTipo"
          :items="['ENTRADA', 'SAIDA']"
          label="Tipo"
          variant="outlined"
          density="compact"
          clearable
          hide-details
          style="max-width: 180px"
          @update:model-value="carregarHistorico"
        />
      </v-card-title>
      <v-card-text>
        <v-alert v-if="erro" type="error" variant="tonal" class="mb-4">{{ erro }}</v-alert>
        <v-progress-linear v-if="carregando" indeterminate color="primary" />

        <EmptyState
          v-if="!carregando && !itens.length"
          titulo="Sem movimentações"
          mensagem="Registre a primeira entrada ou saída."
          icone="mdi-swap-horizontal"
        />

        <v-table v-else>
          <thead>
            <tr>
              <th>Data</th>
              <th>Produto</th>
              <th>Tipo</th>
              <th class="text-right">Qtd</th>
              <th class="d-none d-sm-table-cell">Motivo</th>
            </tr>
          </thead>
          <tbody>
            <tr v-for="m in itens" :key="m.id">
              <td>{{ formatarData(m.criado_em) }}</td>
              <td>{{ m.produto_nome }} <small>({{ m.produto_marca }})</small></td>
              <td>
                <v-chip
                  :color="m.tipo === 'ENTRADA' ? 'success' : 'error'"
                  size="small"
                  variant="flat"
                >
                  {{ m.tipo }}
                </v-chip>
              </td>
              <td class="text-right">{{ m.quantidade }}</td>
              <td class="d-none d-sm-table-cell">{{ m.motivo || '—' }}</td>
            </tr>
          </tbody>
        </v-table>

        <div class="d-flex justify-center py-4">
          <v-pagination
            v-model="pagina"
            :length="totalPaginas"
            :total-visible="7"
            @update:model-value="carregarHistorico"
          />
        </div>
      </v-card-text>
    </v-card>
  </div>
</template>

<script setup>
import { computed, onMounted, ref } from 'vue';
import { storeToRefs } from 'pinia';
import { useMovimentacoesStore } from '../stores/movimentacoesStore.js';
import { useProdutosStore } from '../stores/produtosStore.js';
import { useUiStore } from '../stores/uiStore.js';
import MovimentacaoForm from '../components/MovimentacaoForm.vue';
import EmptyState from '../components/EmptyState.vue';
import { formatarData } from '../utils/formatters.js';

const movStore = useMovimentacoesStore();
const produtosStore = useProdutosStore();
const ui = useUiStore();

const { itens, total, carregando, erro } = storeToRefs(movStore);

const produtos = ref([]);
const salvando = ref(false);
const filtroTipo = ref(null);
const pagina = ref(1);
const porPagina = 20;

const produtosParaSelect = computed(() =>
  produtos.value.map((p) => ({ ...p, rotulo: `${p.nome} (${p.marca})` })),
);
const totalPaginas = computed(() => Math.max(1, Math.ceil(total.value / porPagina)));

async function carregarProdutos() {
  try {
    const dados = await produtosStore.carregar({ por_pagina: 100 });
    produtos.value = dados.itens;
  } catch (e) {
    ui.notificarErro(e.message);
  }
}

async function carregarHistorico() {
  try {
    await movStore.carregar({
      tipo: filtroTipo.value || undefined,
      pagina: pagina.value,
      por_pagina: porPagina,
    });
  } catch (e) {
    ui.notificarErro(e.message);
  }
}

async function registrar(payload) {
  salvando.value = true;
  try {
    await movStore.registrar(payload);
    ui.notificar('Movimentação registrada.');
    await Promise.all([carregarProdutos(), carregarHistorico()]);
  } catch (e) {
    ui.notificarErro(e.message);
  } finally {
    salvando.value = false;
  }
}

onMounted(async () => {
  await carregarProdutos();
  await carregarHistorico();
});
</script>