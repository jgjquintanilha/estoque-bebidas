import { defineStore } from 'pinia';
import { ref } from 'vue';
import * as movimentacoesService from '../services/movimentacoesService.js';

export const useMovimentacoesStore = defineStore('movimentacoes', () => {
  const itens = ref([]);
  const total = ref(0);
  const carregando = ref(false);
  const erro = ref(null);

  async function carregar(filtros = {}) {
    carregando.value = true;
    erro.value = null;
    try {
      const dados = await movimentacoesService.listar(filtros);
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

  async function registrar(payload) {
    const nova = await movimentacoesService.criar(payload);
    return nova;
  }

  return { itens, total, carregando, erro, carregar, registrar };
});