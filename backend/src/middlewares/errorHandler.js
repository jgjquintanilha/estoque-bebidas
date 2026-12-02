export function errorHandler(err, req, res, _next) {
  console.error('[ERRO]', err);

  // Erros conhecidos do MySQL
  if (err.code === 'ER_DUP_ENTRY') {
    return res.status(409).json({
      sucesso: false,
      dados: null,
      mensagem: 'Registro duplicado (verifique o código de barras ou nome).',
    });
  }
  if (err.code === 'ER_ROW_IS_REFERENCED_2') {
    return res.status(409).json({
      sucesso: false,
      dados: null,
      mensagem: 'Registro referenciado por outros dados e não pode ser excluído.',
    });
  }

  const status = err.status || 500;
  return res.status(status).json({
    sucesso: false,
    dados: null,
    mensagem: err.publicMessage || 'Erro interno no servidor.',
  });
}