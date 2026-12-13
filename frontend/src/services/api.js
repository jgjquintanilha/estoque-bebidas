import axios from 'axios';
import router from '../router/index.js';
import { firebaseAuth } from './firebase.js';
import { useAuthStore } from '../stores/authStore.js';
import { useUiStore } from '../stores/uiStore.js';

// Instância única do Axios.
const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL || 'http://localhost:3000/api',
  timeout: 15000,
});

// Envia o token do Firebase em toda requisição (renovado automaticamente quando expira).
api.interceptors.request.use(async (config) => {
  const usuarioFirebase = firebaseAuth?.currentUser;
  if (usuarioFirebase) {
    const token = await usuarioFirebase.getIdToken();
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

let encerrando = false;

// Token recusado pela API (401/403): encerra a sessão e volta ao login.
async function encerrarSessao() {
  if (encerrando) return;
  encerrando = true;
  try {
    await useAuthStore().logout();
    useUiStore().notificarErro('Sessão inválida ou expirada. Entre novamente.');
    if (router.currentRoute.value.name !== 'login') {
      await router.replace({ name: 'login' });
    }
  } finally {
    encerrando = false;
  }
}

api.interceptors.response.use(
  (resp) => resp,
  async (error) => {
    const status = error.response?.status;
    if (status === 401 || status === 403) {
      await encerrarSessao();
    }
    const mensagem =
      error.response?.data?.mensagem ||
      error.message ||
      'Erro de comunicação com o servidor.';
    return Promise.reject(new Error(mensagem));
  },
);

export default api;
