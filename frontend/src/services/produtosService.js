import api from './api.js';

export async function listar(params = {}) {
  const { data } = await api.get('/produtos', { params });
  return data.dados;
}

export async function obter(id) {
  const { data } = await api.get(`/produtos/${id}`);
  return data.dados;
}

export async function criar(payload) {
  const { data } = await api.post('/produtos', payload);
  return data.dados;
}

export async function atualizar(id, payload) {
  const { data } = await api.put(`/produtos/${id}`, payload);
  return data.dados;
}

export async function excluir(id) {
  await api.delete(`/produtos/${id}`);
}