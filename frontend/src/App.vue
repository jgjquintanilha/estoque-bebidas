<template>
  <v-app>
    <v-navigation-drawer v-model="drawer" :rail="rail" permanent>
      <v-list-item
        prepend-icon="mdi-bottle-soda-classic"
        title="Estoque"
        subtitle="Bebidas"
      />
      <v-divider class="my-2" />
      <v-list density="compact" nav>
        <v-list-item prepend-icon="mdi-view-dashboard" title="Dashboard" to="/" />
        <v-list-item prepend-icon="mdi-bottle-soda" title="Produtos" to="/produtos" />
        <v-list-item prepend-icon="mdi-tag-multiple" title="Categorias" to="/categorias" />
        <v-list-item prepend-icon="mdi-swap-horizontal" title="Movimentações" to="/movimentacoes" />
      </v-list>
    </v-navigation-drawer>

    <v-app-bar color="primary" density="comfortable">
      <v-app-bar-nav-icon @click="rail = !rail" />
      <v-app-bar-title>🍺 Loja de Bebidas</v-app-bar-title>
      <v-spacer />
      <v-chip class="mr-2" variant="flat" color="white" size="small">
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
import { ref } from 'vue';
import { useUiStore } from './stores/uiStore.js';

const ui = useUiStore();
const drawer = ref(true);
const rail = ref(false);
</script>