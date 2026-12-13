<template>
  <div>
    <div class="d-flex align-center mb-4">
      <v-btn icon="mdi-arrow-left" variant="text" @click="$router.push('/produtos')" />
      <h1 class="text-h4 ml-2">{{ modoEdicao ? 'Editar produto' : 'Novo produto' }}</h1>
    </div>

    <v-progress-linear v-if="carregando" indeterminate color="primary" />

    <v-alert v-if="erro" type="error" variant="tonal" class="my-4">{{ erro }}</v-alert>

    <v-card v-if="!carregando && modeloPronto" variant="outlined" class="pa-4">
      <ProdutoForm
        :modelo-inicial="modeloInicial"
        :categorias="categorias"
        :salvando="salvando"
        :modo-edicao="modoEdicao"
        @submit="salvar"
        @cancelar="$router.push('/produtos')"
      />
    </v-card>
  </div>
</template>

<script setup>
import { computed, onMounted, ref } from 'vue';
import { useRoute, useRouter } from 'vue-router';
import { useProdutosStore } from '../stores/produtosStore.js';
import { useCategoriasStore } from '../stores/categoriasStore.js';
import { useUiStore } from '../stores/uiStore.js';
import ProdutoForm from '../components/ProdutoForm.vue';

const route = useRoute();
const router = useRouter();
const produtosStore = useProdutosStore();
const categoriasStore = useCategoriasStore();
const ui = useUiStore();

const modeloVazio = {
  nome: '',
  marca: '',
  categoria_id: null,
  volume_ml: 0,
  teor_alcoolico: 0,
  preco_custo: 0,
  preco_venda: 0,
  quantidade_estoque: 0,
  estoque_minimo: 0,
  codigo_barras: '',
  ativo: true,
  data_validade: '',
};

const modeloInicial = ref({ ...modeloVazio });
const categorias = ref([]);
const carregando = ref(true);
const salvando = ref(false);
const erro = ref(null);
const modeloPronto = ref(false);

const modoEdicao = computed(() => Boolean(route.params.id));

onMounted(async () => {
  try {
    await categoriasStore.carregar();
    categorias.value = categoriasStore.itens;

    if (modoEdicao.value) {
      const p = await produtosStore.obter(route.params.id);
      modeloInicial.value = {
        nome: p.nome,
        marca: p.marca,
        categoria_id: p.categoria_id,
        volume_ml: Number(p.volume_ml),
        teor_alcoolico: Number(p.teor_alcoolico),
        preco_custo: Number(p.preco_custo),
        preco_venda: Number(p.preco_venda),
        quantidade_estoque: Number(p.quantidade_estoque),
        estoque_minimo: Number(p.estoque_minimo),
        codigo_barras: p.codigo_barras,
        ativo: Boolean(p.ativo),
        data_validade: p.data_validade?.slice(0, 10) || '',
      };
    }
    modeloPronto.value = true;
  } catch (e) {
    erro.value = e.message;
  } finally {
    carregando.value = false;
  }
});

async function salvar(payload) {
  salvando.value = true;
  try {
    if (modoEdicao.value) {
      await produtosStore.atualizar(route.params.id, payload);
      ui.notificar('Produto atualizado com sucesso.');
    } else {
      await produtosStore.criar(payload);
      ui.notificar('Produto criado com sucesso.');
    }
    router.push('/produtos');
  } catch (e) {
    ui.notificarErro(e.message);
  } finally {
    salvando.value = false;
  }
}
</script>