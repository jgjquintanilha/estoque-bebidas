import { defineStore } from 'pinia';
import { ref } from 'vue';
import * as categoriasService from '../services/categoriasService.js';

export const useCategoriasStore = defineStore('categorias', () => {
  const itens = ref([]);
  const carregando = ref(false);
  const erro = ref(null);

  async function carregar() {
    carregando.value = true;
    erro.value = null;
    try {
      itens.value = await categoriasService.listar();
    } catch (e) {
      erro.value = e.message;
      throw e;
    } finally {
      carregando.value = false;
    }
  }

  async function criar(payload) {
    const nova = await categoriasService.criar(payload);
    await carregar();
    return nova;
  }

  async function atualizar(id, payload) {
    const atualizada = await categoriasService.atualizar(id, payload);
    await carregar();
    return atualizada;
  }

  async function excluir(id) {
    await categoriasService.excluir(id);
    await carregar();
  }

  return { itens, carregando, erro, carregar, criar, atualizar, excluir };
});