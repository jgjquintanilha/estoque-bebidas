// API pública Open Food Facts. Usa fetch puro para NÃO enviar o token do login a terceiros.
const BASE = 'https://world.openfoodfacts.org/api/v2/product';

function paraMl(quantidade = '') {
  const achado = quantidade.toLowerCase().match(/([\d.,]+)\s*(ml|cl|l)\b/);
  if (!achado) return null;
  const fator = { ml: 1, cl: 10, l: 1000 }[achado[2]];
  return Math.round(Number(achado[1].replace(',', '.')) * fator) || null;
}

export async function buscarProduto(codigo) {
  const url = `${BASE}/${encodeURIComponent(codigo.trim())}.json?fields=product_name,product_name_pt,brands,quantity`;
  const resposta = await fetch(url, { signal: AbortSignal.timeout(10000) });
  if (resposta.status === 404) return null;
  if (!resposta.ok) throw new Error(`Erro ${resposta.status}`);

  const dados = await resposta.json();
  if (dados.status !== 1) return null;

  const p = dados.product;
  return {
    nome: p.product_name_pt || p.product_name || '',
    marca: p.brands?.split(',')[0].trim() || '',
    volume_ml: paraMl(p.quantity),
  };
}
