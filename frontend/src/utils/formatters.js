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

export function formatarDataCurta(valor) {
  if (!valor) return '';
  const d = typeof valor === 'string' ? new Date(valor) : valor;
  return Number.isNaN(d.getTime()) ? '' : d.toLocaleDateString('pt-BR');
}