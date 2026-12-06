import { defineStore } from 'pinia';
import { ref } from 'vue';

// Store global para feedback (snackbar) e estados de UI compartilhados.
export const useUiStore = defineStore('ui', () => {
  const snackbar = ref({ visivel: false, mensagem: '', cor: 'success' });

  function notificar(mensagem, cor = 'success') {
    snackbar.value = { visivel: true, mensagem, cor };
  }
  function notificarErro(mensagem) {
    notificar(mensagem, 'error');
  }

  return { snackbar, notificar, notificarErro };
});