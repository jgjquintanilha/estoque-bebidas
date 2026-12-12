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

      <v-form @submit.prevent="entrar">
        <v-text-field
          v-model.trim="email"
          label="E-mail"
          type="email"
          autocomplete="username"
          prepend-inner-icon="mdi-email-outline"
          :rules="regrasEmail"
        />
        <v-text-field
          v-model="senha"
          label="Senha"
          :type="mostrarSenha ? 'text' : 'password'"
          autocomplete="current-password"
          prepend-inner-icon="mdi-lock-outline"
          :append-inner-icon="mostrarSenha ? 'mdi-eye-off' : 'mdi-eye'"
          :rules="regrasSenha"
          @click:append-inner="mostrarSenha = !mostrarSenha"
        />
        <v-btn type="submit" color="primary" size="large" block :loading="carregando">
          Entrar
        </v-btn>
      </v-form>
    </v-card>
  </div>
</template>

<script setup>
import { ref } from 'vue';
import { useRoute, useRouter } from 'vue-router';
import { useAuthStore } from '../stores/authStore.js';
import logo from '../assets/logo.png';

const auth = useAuthStore();
const route = useRoute();
const router = useRouter();

const email = ref('');
const senha = ref('');
const mostrarSenha = ref(false);
const carregando = ref(false);
const erro = ref('');

const regrasEmail = [
  (v) => !!v || 'Informe o e-mail.',
  (v) => /^\S+@\S+\.\S+$/.test(v) || 'Digite um e-mail válido.',
];
const regrasSenha = [(v) => !!v || 'Informe a senha.'];

async function entrar(evento) {
  const { valid } = await evento;
  if (!valid) return;

  erro.value = '';
  carregando.value = true;
  try {
    await auth.login(email.value, senha.value);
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
