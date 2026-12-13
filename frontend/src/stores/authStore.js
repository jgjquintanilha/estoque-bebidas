import { defineStore } from 'pinia';
import { computed, ref } from 'vue';
import {
  GoogleAuthProvider,
  onIdTokenChanged,
  signInWithPopup,
  signOut,
} from 'firebase/auth';
import { firebaseAuth, firebaseConfigurado } from '../services/firebase.js';

const MENSAGENS_ERRO = {
  'auth/popup-closed-by-user': 'Login cancelado. Tente novamente.',
  'auth/cancelled-popup-request': 'Login cancelado. Tente novamente.',
  'auth/popup-blocked': 'O navegador bloqueou a janela de login. Libere pop-ups e tente de novo.',
  'auth/unauthorized-domain':
    'Domínio não autorizado no Firebase. Adicione "localhost" em Authentication > Settings > Authorized domains.',
  'auth/network-request-failed': 'Falha de rede ao entrar com o Google.',
  'auth/operation-not-allowed': 'O login com Google não está ativado no projeto Firebase.',
};

export const useAuthStore = defineStore('auth', () => {
  const usuario = ref(null);
  const token = ref(null);
  const autenticado = computed(() => !!usuario.value);
  let promessaInicio = null;

  async function aplicarUsuario(usuarioFirebase) {
    if (usuarioFirebase) {
      usuario.value = {
        uid: usuarioFirebase.uid,
        nome: usuarioFirebase.displayName,
        email: usuarioFirebase.email,
        foto: usuarioFirebase.photoURL,
      };
      token.value = await usuarioFirebase.getIdToken();
    } else {
      usuario.value = null;
      token.value = null;
    }
  }

  // Aguarda o Firebase restaurar a sessão salva (F5). O guard do router chama
  // esta função antes de decidir se a rota é permitida.
  function inicializar() {
    if (!promessaInicio) {
      promessaInicio = new Promise((resolve) => {
        if (!firebaseConfigurado) {
          resolve();
          return;
        }
        onIdTokenChanged(firebaseAuth, async (usuarioFirebase) => {
          try {
            await aplicarUsuario(usuarioFirebase);
          } catch {
            usuario.value = null;
            token.value = null;
          }
          resolve();
        });
      });
    }
    return promessaInicio;
  }

  async function login() {
    if (!firebaseConfigurado) {
      throw new Error('Firebase não configurado. Crie o arquivo frontend/.env (veja o README).');
    }
    try {
      const provedor = new GoogleAuthProvider();
      provedor.setCustomParameters({ prompt: 'select_account' });
      const resultado = await signInWithPopup(firebaseAuth, provedor);
      await aplicarUsuario(resultado.user);
    } catch (e) {
      throw new Error(MENSAGENS_ERRO[e.code] || 'Não foi possível entrar com o Google.');
    }
  }

  async function logout() {
    try {
      if (firebaseAuth) await signOut(firebaseAuth);
    } finally {
      usuario.value = null;
      token.value = null;
    }
  }

  return { usuario, token, autenticado, inicializar, login, logout };
});
