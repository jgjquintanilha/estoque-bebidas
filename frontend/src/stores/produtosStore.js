import { defineStore } from 'pinia';
import { ref, computed } from 'vue';
import * as produtosService from '../services/produtosService.js';

export const useProdutosStore = defineStore('produtos', () => {
  const itens = ref([]);
  const total = ref(0);
  const carregando = ref(false);
  const erro = ref(null);

  const produtosComEstoqueBaixo = computed(() =>
    itens.value.filter((p) => Number(p.quantidade_estoque) < Number(p.estoque_minimo)),
  );

  const valorTotalEstoque = computed(() =>
    itens.value.reduce(
      (soma, p) => soma + Number(p.preco_custo) * Number(p.quantidade_estoque),
      0,
    ),
  );

  async function carregar(filtros = {}) {
    carregando.value = true;
    erro.value = null;
    try {
      const dados = await produtosService.listar(filtros);
      itens.value = dados.itens;
      total.value = dados.total;
      return dados;
    } catch (e) {
      erro.value = e.message;
      throw e;
    } finally {
      carregando.value = false;
    }
  }

  async function obter(id) {
    return produtosService.obter(id);
  }

  async function criar(payload) {
    return produtosService.criar(payload);
  }

  async function atualizar(id, payload) {
    return produtosService.atualizar(id, payload);
  }

  async function excluir(id) {
    await produtosService.excluir(id);
  }

  return {
    itens,
    total,
    carregando,
    erro,
    produtosComEstoqueBaixo,
    valorTotalEstoque,
    carregar,
    obter,
    criar,
    atualizar,
    excluir,
  };
});