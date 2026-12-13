<template>
  <div>
    <div class="d-flex align-center flex-wrap ga-2 mb-4">
      <h1 class="text-h4">Categorias</h1>
      <v-spacer />
      <v-btn color="primary" prepend-icon="mdi-plus" @click="abrirNovo">Nova categoria</v-btn>
    </div>

    <v-alert v-if="erro" type="error" variant="tonal" class="mb-4">{{ erro }}</v-alert>

    <v-progress-linear v-if="carregando" indeterminate color="primary" class="mb-2" />

    <EmptyState
      v-if="!carregando && !itens.length"
      titulo="Nenhuma categoria cadastrada"
      mensagem="Crie a primeira categoria para organizar os produtos."
    />

    <v-card v-else variant="outlined">
      <v-table>
        <thead>
          <tr>
            <th>Nome</th>
            <th class="d-none d-sm-table-cell">Descrição</th>
            <th class="text-right">Produtos</th>
            <th class="text-right">Ações</th>
          </tr>
        </thead>
        <tbody>
          <tr v-for="c in itens" :key="c.id">
            <td>{{ c.nome }}</td>
            <td class="d-none d-sm-table-cell">{{ c.descricao || '—' }}</td>
            <td class="text-right">{{ c.total_produtos }}</td>
            <td class="text-right" style="white-space: nowrap">
              <v-btn icon="mdi-pencil" size="small" variant="text" @click="abrirEdicao(c)" />
              <v-btn
                icon="mdi-delete"
                size="small"
                variant="text"
                color="error"
                @click="confirmarExclusao(c)"
              />
            </td>
          </tr>
        </tbody>
      </v-table>
    </v-card>

    <!-- Diálogo de criação/edição -->
    <v-dialog v-model="dialogForm" max-width="520">
      <v-card>
        <v-card-title>{{ editando ? 'Editar categoria' : 'Nova categoria' }}</v-card-title>
        <v-card-text>
          <v-form ref="formRef" v-model="formValido" @submit.prevent="salvar">
            <v-text-field
              v-model="form.nome"
              label="Nome *"
              :rules="[(v) => !!v || 'Campo obrigatório']"
              variant="outlined"
              class="mb-2"
            />
            <v-text-field
              v-model="form.descricao"
              label="Descrição"
              variant="outlined"
            />
          </v-form>
        </v-card-text>
        <v-card-actions>
          <v-spacer />
          <v-btn variant="text" @click="dialogForm = false">Cancelar</v-btn>
          <v-btn
            color="primary"
            variant="flat"
            :loading="salvando"
            :disabled="!formValido"
            @click="salvar"
          >
            Salvar
          </v-btn>
        </v-card-actions>
      </v-card>
    </v-dialog>

    <ConfirmDialog
      v-model="dialogExclusao"
      titulo="Excluir categoria"
      :mensagem="`Deseja excluir a categoria &quot;${categoriaParaExcluir?.nome}&quot;?`"
      :carregando="excluindo"
      @confirmar="efetivarExclusao"
    />
  </div>
</template>

<script setup>
import { onMounted, ref } from 'vue';
import { storeToRefs } from 'pinia';
import { useCategoriasStore } from '../stores/categoriasStore.js';
import { useUiStore } from '../stores/uiStore.js';
import EmptyState from '../components/EmptyState.vue';
import ConfirmDialog from '../components/ConfirmDialog.vue';

const categoriasStore = useCategoriasStore();
const ui = useUiStore();
const { itens, carregando, erro } = storeToRefs(categoriasStore);

const dialogForm = ref(false);
const dialogExclusao = ref(false);
const salvando = ref(false);
const excluindo = ref(false);
const formValido = ref(false);
const editando = ref(null);
const categoriaParaExcluir = ref(null);
const form = ref({ nome: '', descricao: '' });

function abrirNovo() {
  editando.value = null;
  form.value = { nome: '', descricao: '' };
  dialogForm.value = true;
}

function abrirEdicao(categoria) {
  editando.value = categoria;
  form.value = { nome: categoria.nome, descricao: categoria.descricao || '' };
  dialogForm.value = true;
}

async function salvar() {
  salvando.value = true;
  try {
    if (editando.value) {
      await categoriasStore.atualizar(editando.value.id, form.value);
      ui.notificar('Categoria atualizada.');
    } else {
      await categoriasStore.criar(form.value);
      ui.notificar('Categoria criada.');
    }
    dialogForm.value = false;
  } catch (e) {
    ui.notificarErro(e.message);
  } finally {
    salvando.value = false;
  }
}

function confirmarExclusao(categoria) {
  categoriaParaExcluir.value = categoria;
  dialogExclusao.value = true;
}

async function efetivarExclusao() {
  excluindo.value = true;
  try {
    await categoriasStore.excluir(categoriaParaExcluir.value.id);
    ui.notificar('Categoria excluída.');
    dialogExclusao.value = false;
  } catch (e) {
    ui.notificarErro(e.message);
  } finally {
    excluindo.value = false;
  }
}

onMounted(async () => {
  try {
    await categoriasStore.carregar();
  } catch (e) {
    ui.notificarErro(e.message);
  }
});
</script>