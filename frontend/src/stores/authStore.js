import { defineStore } from 'pinia';
import { computed, ref } from 'vue';
import api from '../services/api.js';

function lerUsuario() {
  try {
    return JSON.parse(localStorage.getItem('usuario'));
  } catch {
    return null;
  }
}

export const useAuthStore = defineStore('auth', () => {
  const usuario = ref(lerUsuario());
  const autenticado = computed(() => !!usuario.value);

  async function login(email, senha) {
    const { data } = await api.post('/auth/login', { email, senha });
    usuario.value = data.dados.usuario;
    localStorage.setItem('usuario', JSON.stringify(usuario.value));
  }

  function logout() {
    usuario.value = null;
    localStorage.removeItem('usuario');
  }

  return { usuario, autenticado, login, logout };
});
