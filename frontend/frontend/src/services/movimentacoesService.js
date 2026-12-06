import api from './api.js';

export async function listar(params = {}) {
  const { data } = await api.get('/movimentacoes', { params });
  return data.dados;
}

export async function criar(payload) {
  const { data } = await api.post('/movimentacoes', payload);
  return data.dados;
}