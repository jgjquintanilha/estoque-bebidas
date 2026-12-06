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
      <v-table>
        <thead>
          <tr>
            <th>Produto</th>
            <th>Marca</th>
            <th>Categoria</th>
            <th class="text-right">Estoque</th>
            <th class="text-right">Mínimo</th>
            <th class="text-right">Custo</th>
            <th class="text-right">Venda</th>
            <th class="text-right">Ações</th>
          </tr>
        </thead>
        <tbody>
          <tr v-for="p in itens" :key="p.id">
            <td>{{ p.nome }}</td>
            <td>{{ p.marca }}</td>
            <td>{{ p.categoria_nome }}</td>
            <td class="text-right">
              <v-chip
                :color="Number(p.quantidade_estoque) < Number(p.estoque_minimo) ? 'error' : 'success'"
                size="small"
                variant="flat"
              >
                {{ p.quantidade_estoque }}
              </v-chip>
            </td>
            <td class="text-right">{{ p.estoque_minimo }}</td>
            <td class="text-right">{{ formatarMoeda(p.preco_custo) }}</td>
            <td class="text-right">{{ formatarMoeda(p.preco_venda) }}</td>
            <td class="text-right" style="white-space: nowrap">
              <v-btn
                icon="mdi-pencil"
                size="small"
                variant="text"
                :to="`/produtos/${p.id}/editar`"
              />
              <v-btn
                icon="mdi-delete"
                size="small"
                variant="text"
                color="error"
                @click="confirmarExclusao(p)"
              />
            </td>
          </tr>
        </tbody>
      </v-table>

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
import { useProdutosStore } from '../stores/produtosStore.js';
import { useCategoriasStore } from '../stores/categoriasStore.js';
import { useUiStore } from '../stores/uiStore.js';
import EmptyState from '../components/EmptyState.vue';
import ConfirmDialog from '../components/ConfirmDialog.vue';
import { formatarMoeda } from '../utils/formatters.js';

const produtosStore = useProdutosStore();
const categoriasStore = useCategoriasStore();
const ui = useUiStore();

const { itens, total, carregando, erro } = storeToRefs(produtosStore);
const { itens: categorias } = storeToRefs(categoriasStore);

const buscaLocal = ref('');
const categoriaId = ref(null);
const somenteBaixo = ref(false);
const pagina = ref(1);
const porPagina = 10;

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