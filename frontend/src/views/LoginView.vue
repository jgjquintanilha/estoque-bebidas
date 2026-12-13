<template>
  <div class="login">
    <v-card class="login-card pa-6 pa-sm-8" width="100%" max-width="400">
      <div class="text-center mb-6">
        <img :src="logo" alt="" class="login-logo mb-3" />
        <h1 class="text-h5">Adega 24</h1>
        <p class="text-medium-emphasis">Entre para controlar o estoque</p>
      </div>

      <v-alert v-if="erro" type="error" variant="tonal" density="compact" class="mb-4">
        {{ erro }}
      </v-alert>

      <v-alert
        v-if="!firebaseConfigurado"
        type="warning"
        variant="tonal"
        density="compact"
        class="mb-4"
      >
        Firebase não configurado. Crie o arquivo <code>frontend/.env</code> (veja o README).
      </v-alert>

      <v-btn
        color="primary"
        size="large"
        block
        prepend-icon="mdi-google"
        :loading="carregando"
        :disabled="!firebaseConfigurado"
        @click="entrar"
      >
        Entrar com Google
      </v-btn>
    </v-card>
  </div>
</template>

<script setup>
import { ref } from 'vue';
import { useRoute, useRouter } from 'vue-router';
import { useAuthStore } from '../stores/authStore.js';
import { firebaseConfigurado } from '../services/firebase.js';
import logo from '../assets/logo.png';

const auth = useAuthStore();
const route = useRoute();
const router = useRouter();

const carregando = ref(false);
const erro = ref('');

async function entrar() {
  erro.value = '';
  carregando.value = true;
  try {
    await auth.login();
    router.push(route.query.redirect || '/');
  } catch (e) {
    erro.value = e.message;
  } finally {
    carregando.value = false;
  }
}
</script>

<style scoped>
.login {
  min-height: calc(100dvh - 32px);
  display: flex;
  align-items: center;
  justify-content: center;
}
.login-card { border-top: 3px solid var(--gold) !important; }
.login-logo { width: 96px; height: 96px; border-radius: 50%; }
</style>
