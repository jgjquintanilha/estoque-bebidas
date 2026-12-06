import api from './api.js';

export async function listar() {
  const { data } = await api.get('/categorias');
  return data.dados;
}

export async function criar(payload) {
  const { data } = await api.post('/categorias', payload);
  return data.dados;
}

export async function atualizar(id, payload) {
  const { data } = await api.put(`/categorias/${id}`, payload);
  return data.dados;
}

export async function excluir(id) {
  await api.delete(`/categorias/${id}`);
}