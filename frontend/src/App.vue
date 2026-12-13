<template>
  <v-app>
    <v-navigation-drawer v-if="mostrarMenu" v-model="drawer" :rail="rail && !mobile"
      :permanent="!mobile"
      :temporary="mobile"
    >
      <div class="brand">
        <img :src="logo" alt="Adega 24" />
        <div v-if="!rail || mobile">
          <div class="brand-title">Adega 24</div>
          <div class="brand-sub">Bebidas Especiais</div>
        </div>
      </div>
      <v-divider class="my-2" style="opacity: 0.3" />
      <v-list density="compact" nav>
        <v-list-item prepend-icon="mdi-view-dashboard" title="Dashboard" to="/" />
        <v-list-item prepend-icon="mdi-bottle-soda" title="Produtos" to="/produtos" />
        <v-list-item prepend-icon="mdi-tag-multiple" title="Categorias" to="/categorias" />
        <v-list-item prepend-icon="mdi-swap-horizontal" title="Movimentações" to="/movimentacoes" />
        <v-list-item v-if="auth.autenticado" prepend-icon="mdi-logout" title="Sair" to="/logout" />
      </v-list>
    </v-navigation-drawer>

    <v-app-bar v-if="mostrarMenu" class="app-bar" density="comfortable" flat>
      <v-app-bar-nav-icon @click="alternarMenu" />
      <v-app-bar-title>{{ mobile ? 'Adega 24' : 'Adega 24 · Controle de Estoque' }}</v-app-bar-title>
      <v-spacer />
      <v-btn
        v-if="auth.autenticado && !mobile"
        class="mr-2"
        variant="outlined"
        color="primary"
        size="small"
        prepend-icon="mdi-logout"
        to="/logout"
      >
        Sair
      </v-btn>
      <v-chip v-if="!mobile" class="mr-2" variant="outlined" color="primary" size="small">
        v1.0
      </v-chip>
    </v-app-bar>

    <v-main>
      <v-container fluid class="pa-4">
        <router-view />
      </v-container>
    </v-main>

    <v-snackbar
      v-model="ui.snackbar.visivel"
      :color="ui.snackbar.cor"
      :timeout="3500"
      location="bottom right"
    >
      {{ ui.snackbar.mensagem }}
      <template #actions>
        <v-btn variant="text" @click="ui.snackbar.visivel = false">Fechar</v-btn>
      </template>
    </v-snackbar>
  </v-app>
</template>

<script setup>
import { computed, ref, watch } from 'vue';
import { useDisplay } from 'vuetify';
import { useRoute } from 'vue-router';
import { useAuthStore } from './stores/authStore.js';
import { useUiStore } from './stores/uiStore.js';
import logo from './assets/logo.png';

const ui = useUiStore();
const auth = useAuthStore();
const route = useRoute();
// esconde menu e barra na tela de login
const mostrarMenu = computed(() => !!route.name && !route.meta.publica);
const { mobile } = useDisplay();
// no celular o menu começa fechado; no computador, aberto
const drawer = ref(!mobile.value);
const rail = ref(false);
watch(mobile, (celular) => (drawer.value = !celular));

function alternarMenu() {
  if (mobile.value) drawer.value = !drawer.value;
  else rail.value = !rail.value;
}
</script>