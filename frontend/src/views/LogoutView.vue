<template>
  <div class="logout">
    <v-card class="logout-card pa-6 pa-sm-8 text-center" width="100%" max-width="400">
      <v-icon icon="mdi-logout" color="primary" size="56" class="mb-4" />
      <h1 class="text-h5 mb-2">Sair da conta</h1>
      <p class="text-medium-emphasis mb-6">
        {{ auth.usuario?.nome }}, deseja encerrar a sua sessão?
      </p>

      <v-btn color="primary" size="large" block class="mb-3" @click="sair">Sair</v-btn>
      <v-btn variant="outlined" size="large" block to="/">Cancelar</v-btn>
    </v-card>
  </div>
</template>

<script setup>
import { useRouter } from 'vue-router';
import { useAuthStore } from '../stores/authStore.js';
import { useUiStore } from '../stores/uiStore.js';

const auth = useAuthStore();
const ui = useUiStore();
const router = useRouter();

async function sair() {
  await auth.logout();
  ui.notificar('Você saiu da conta.');
  router.replace({ name: 'login' });
}
</script>

<style scoped>
.logout {
  min-height: 70vh;
  display: flex;
  align-items: center;
  justify-content: center;
}
.logout-card { border-top: 3px solid var(--gold) !important; }
</style>
