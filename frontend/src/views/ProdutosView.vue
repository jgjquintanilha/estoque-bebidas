<template>
  <div>
    <div class="d-flex align-center flex-wrap mb-4">
      <h1 class="text-h4">Produtos</h1>
      <v-spacer />
      <v-btn color="primary" prepend-icon="mdi-plus" to="/produtos/novo">
        Novo produto
      </v-btn>
    </div>

    <v-card variant="outlined" class="mb-4 pa-4">
      <v-row dense>
        <v-col cols="12" md="5">
          <v-text-field
            v-model="buscaLocal"
            label="Buscar por nome, marca ou código"
            prepend-inner-icon="mdi-magnify"
            variant="outlined"
            density="compact"
            clearable
            hide-details
            @update:model-value="aoBuscar"
          />
        </v-col>
        <v-col cols="12" md="4">
          <v-select
            v-model="categoriaId"
            :items="categorias"
            item-title="nome"
            item-value="id"
            label="Categoria"
            variant="outlined"
            density="compact"
            clearable
            hide-details
            @update:model-value="aoFiltrar"
          />
        </v-col>
        <v-col cols="12" md="3">
          <v-checkbox
            v-model="somenteBaixo"
            label="Só estoque baixo"
            hide-details
            density="compact"
            @update:model-value="aoFiltrar"
          />
          <v-switch
            v-model="mostrarInativos"
            label="Mostrar inativos"
            color="primary"
            hide-details
            density="compact"
            @update:model-value="aoFiltrar"
          />
        </v-col>
      </v-row>
    </v-card>

    <v-alert v-if="erro" type="error" variant="tonal" class="mb-4">{{ erro }}</v-alert>

    <v-progress-linear v-if="carregando" indeterminate color="primary" class="mb-2" />

    <EmptyState
      v-if="!carregando && !itens.length"
      titulo="Nenhum produto encontrado"
      mensagem="Ajuste os filtros ou cadastre um novo produto."
      icone="mdi-bottle-soda-outline"
    >
      <v-btn color="primary" to="/produtos/novo" prepend-icon="mdi-plus" class="mt-4">
        Cadastrar produto
      </v-btn>
    </EmptyState>

    <v-card v-else variant="outlined">
      <v-data-table
        :headers="cabecalhos"
        :items="itens"
        :items-per-page="-1"
        :mobile="xs"
        hide-default-footer
      >
        <template #item.quantidade_estoque="{ item }">
          <v-chip
            :color="Number(item.quantidade_estoque) < Number(item.estoque_minimo) ? 'error' : 'success'"
            size="small"
            variant="flat"
          >
            {{ item.quantidade_estoque }}
          </v-chip>
        </template>
        <template #item.preco_custo="{ item }">{{ formatarMoeda(item.preco_custo) }}</template>
        <template #item.preco_venda="{ item }">{{ formatarMoeda(item.preco_venda) }}</template>
        <template #item.data_validade="{ item }">{{ formatarDia(item.data_validade) }}</template>
        <template #item.ativo="{ item }">
          <v-chip size="small" :color="item.ativo ? 'success' : undefined">
            {{ item.ativo ? 'Sim' : 'Não' }}
          </v-chip>
        </template>
        <template #item.acoes="{ item }">
          <div style="white-space: nowrap">
            <v-btn icon="mdi-pencil" size="small" variant="text" :to="`/produtos/${item.id}/editar`" />
            <v-btn icon="mdi-delete" size="small" variant="text" color="error" @click="confirmarExclusao(item)" />
          </div>
        </template>
      </v-data-table>

      <div class="d-flex justify-center py-4">
        <v-pagination
          v-model="pagina"
          :length="totalPaginas"
          :total-visible="7"
          @update:model-value="aoPaginar"
        />
      </div>
    </v-card>

    <ConfirmDialog
      v-model="dialogAberto"
      titulo="Excluir produto"
      :mensagem="`Deseja desativar o produto '${produtoParaExcluir?.nome}'?`"
      label-confirmar="Desativar"
      :carregando="excluindo"
      @confirmar="efetivarExclusao"
    />
  </div>
</template>

<script setup>
import { computed, onMounted, ref, watch } from 'vue';
import { storeToRefs } from 'pinia';
import { useDisplay } from 'vuetify';
import { useProdutosStore } from '../stores/produtosStore.js';
import { useCategoriasStore } from '../stores/categoriasStore.js';
import { useUiStore } from '../stores/uiStore.js';
import EmptyState from '../components/EmptyState.vue';
import ConfirmDialog from '../components/ConfirmDialog.vue';
import { formatarMoeda, formatarDia } from '../utils/formatters.js';

const produtosStore = useProdutosStore();
const categoriasStore = useCategoriasStore();
const ui = useUiStore();

const { itens, total, carregando, erro } = storeToRefs(produtosStore);
const { itens: categorias } = storeToRefs(categoriasStore);

const buscaLocal = ref('');
const categoriaId = ref(null);
const somenteBaixo = ref(false);
const mostrarInativos = ref(false);
const pagina = ref(1);
const porPagina = 10;
const { xs } = useDisplay(); // em telas estreitas cada produto vira um cartão

const cabecalhos = [
  { title: 'Produto', key: 'nome', sortable: false },
  { title: 'Marca', key: 'marca', sortable: false },
  { title: 'Categoria', key: 'categoria_nome', sortable: false },
  { title: 'Estoque', key: 'quantidade_estoque', sortable: false },
  { title: 'Mínimo', key: 'estoque_minimo', sortable: false },
  { title: 'Custo', key: 'preco_custo', sortable: false },
  { title: 'Venda', key: 'preco_venda', sortable: false },
  { title: 'Validade', key: 'data_validade', sortable: false },
  { title: 'Ativo', key: 'ativo', sortable: false },
  { title: 'Ações', key: 'acoes', sortable: false },
];

const totalPaginas = computed(() => Math.max(1, Math.ceil(total.value / porPagina)));

let debounce;
function aoBuscar() {
  clearTimeout(debounce);
  debounce = setTimeout(() => {
    pagina.value = 1;
    carregar();
  }, 300);
}

function aoFiltrar() {
  pagina.value = 1;
  carregar();
}

function aoPaginar() {
  carregar();
}

async function carregar() {
  try {
    await produtosStore.carregar({
      busca: buscaLocal.value || undefined,
      categoria_id: categoriaId.value || undefined,
      estoque_baixo: somenteBaixo.value ? 'true' : undefined,
      incluir_inativos: mostrarInativos.value ? 'true' : undefined,
      pagina: pagina.value,
      por_pagina: porPagina,
    });
  } catch (e) {
    ui.notificarErro(e.message);
  }
}

// ----- exclusão -----
const dialogAberto = ref(false);
const excluindo = ref(false);
const produtoParaExcluir = ref(null);

function confirmarExclusao(produto) {
  produtoParaExcluir.value = produto;
  dialogAberto.value = true;
}

async function efetivarExclusao() {
  if (!produtoParaExcluir.value) return;
  excluindo.value = true;
  try {
    await produtosStore.excluir(produtoParaExcluir.value.id);
    ui.notificar('Produto desativado com sucesso.');
    dialogAberto.value = false;
    await carregar();
  } catch (e) {
    ui.notificarErro(e.message);
  } finally {
    excluindo.value = false;
  }
}

watch(() => ui.snackbar.visivel, () => {});

onMounted(async () => {
  try {
    await categoriasStore.carregar();
  } catch (e) {
    ui.notificarErro(e.message);
  }
  carregar();
});
</script>