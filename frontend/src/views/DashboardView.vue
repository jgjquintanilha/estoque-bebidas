<template>
  <div>
    <h1 class="text-h4 mb-4">Dashboard</h1>

    <v-alert v-if="erro" type="error" variant="tonal" class="mb-4">{{ erro }}</v-alert>

    <v-row>
      <v-col cols="12" md="4">
        <v-card class="stat-card stat-gold">
          <div class="text-overline">Total de produtos ativos</div>
          <div class="text-h4">{{ totalProdutos }}</div>
        </v-card>
      </v-col>
      <v-col cols="12" md="4">
        <v-card class="stat-card stat-green">
          <div class="text-overline">Valor total em estoque (custo)</div>
          <div class="text-h4">{{ formatarMoeda(valorEstoque) }}</div>
        </v-card>
      </v-col>
      <v-col cols="12" md="4">
        <v-card class="stat-card" :class="produtosBaixos.length ? 'stat-red' : 'stat-gold'">
          <div class="text-overline">Produtos com estoque baixo</div>
          <div class="text-h4">{{ produtosBaixos.length }}</div>
        </v-card>
      </v-col>
    </v-row>

    <v-card class="mt-6" variant="outlined">
      <v-card-title class="pt-4 px-6"><v-icon color="secondary" class="mr-2">mdi-alert-circle-outline</v-icon>Produtos abaixo do estoque mínimo</v-card-title>
      <v-card-text>
        <v-progress-linear v-if="carregando" indeterminate color="primary" />
        <div v-else-if="!produtosBaixos.length" class="text-medium-emphasis">
          Nenhum produto em alerta. Estoque saudável!
        </div>
        <v-table v-else>
          <thead>
            <tr>
              <th>Produto</th>
              <th class="d-none d-sm-table-cell">Categoria</th>
              <th class="text-right">Estoque</th>
              <th class="text-right">Mínimo</th>
            </tr>
          </thead>
          <tbody>
            <tr v-for="p in produtosBaixos" :key="p.id">
              <td>{{ p.nome }}</td>
              <td class="d-none d-sm-table-cell">{{ p.categoria_nome }}</td>
              <td class="text-right">
                <v-chip color="error" size="small" variant="flat">{{ p.quantidade_estoque }}</v-chip>
              </td>
              <td class="text-right">{{ p.estoque_minimo }}</td>
            </tr>
          </tbody>
        </v-table>
      </v-card-text>
    </v-card>
  </div>
</template>

<script setup>
import { computed, onMounted, ref } from 'vue';
import * as produtosService from '../services/produtosService.js';
import { formatarMoeda } from '../utils/formatters.js';

const produtos = ref([]);
const carregando = ref(false);
const erro = ref(null);

const totalProdutos = computed(() => produtos.value.length);
const valorEstoque = computed(() =>
  produtos.value.reduce(
    (s, p) => s + Number(p.preco_custo) * Number(p.quantidade_estoque),
    0,
  ),
);
const produtosBaixos = computed(() =>
  produtos.value.filter((p) => Number(p.quantidade_estoque) < Number(p.estoque_minimo)),
);

onMounted(async () => {
  carregando.value = true;
  try {
    const dados = await produtosService.listar({ por_pagina: 100 });
    produtos.value = dados.itens;
  } catch (e) {
    erro.value = e.message;
  } finally {
    carregando.value = false;
  }
});
</script>