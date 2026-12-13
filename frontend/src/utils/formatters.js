export function formatarMoeda(valor) {
  return new Intl.NumberFormat('pt-BR', {
    style: 'currency',
    currency: 'BRL',
  }).format(Number(valor || 0));
}

export function formatarData(valor) {
  if (!valor) return '';
  const d = typeof valor === 'string' ? new Date(valor) : valor;
  return Number.isNaN(d.getTime()) ? '' : d.toLocaleString('pt-BR');
}

// data sem hora (AAAA-MM-DD): não usa new Date para o fuso não mudar o dia
export function formatarDia(valor) {
  return valor ? String(valor).slice(0, 10).split('-').reverse().join('/') : '';
}

export function formatarDataCurta(valor) {
  if (!valor) return '';
  const d = typeof valor === 'string' ? new Date(valor) : valor;
  return Number.isNaN(d.getTime()) ? '' : d.toLocaleDateString('pt-BR');
}