// Erros do MySQL causados por dados enviados pelo cliente -> 400 (e não 500).
const ERROS_DE_DADOS = {
  ER_NO_REFERENCED_ROW_2: 'Registro relacionado não encontrado (ex.: a categoria informada não existe).',
  ER_DATA_TOO_LONG: 'Um dos textos enviados é maior do que o permitido.',
  ER_WARN_DATA_OUT_OF_RANGE: 'Um dos números enviados está fora do limite permitido.',
  ER_DATA_OUT_OF_RANGE: 'Um dos números enviados está fora do limite permitido.',
  ER_TRUNCATED_WRONG_VALUE: 'Um dos valores enviados é inválido.',
  ER_TRUNCATED_WRONG_VALUE_FOR_FIELD: 'Um dos valores enviados é inválido.',
  ER_BAD_NULL_ERROR: 'Um campo obrigatório não foi informado.',
};

function responder(res, status, mensagem) {
  return res.status(status).json({ sucesso: false, dados: null, mensagem });
}

export function errorHandler(err, req, res, _next) {
  // JSON quebrado ou grande demais (vem do express.json())
  if (err.type === 'entity.parse.failed') {
    return responder(res, 400, 'JSON inválido no corpo da requisição.');
  }
  if (err.type === 'entity.too.large') {
    return responder(res, 413, 'Corpo da requisição grande demais.');
  }

  // Erros conhecidos do MySQL
  if (err.code === 'ER_DUP_ENTRY') {
    return responder(res, 409, 'Registro duplicado (verifique o código de barras ou nome).');
  }
  if (err.code === 'ER_ROW_IS_REFERENCED_2') {
    return responder(res, 409, 'Registro referenciado por outros dados e não pode ser excluído.');
  }
  if (ERROS_DE_DADOS[err.code]) {
    return responder(res, 400, ERROS_DE_DADOS[err.code]);
  }

  const status = err.status || 500;
  if (status >= 400 && status < 500) {
    return responder(res, status, err.publicMessage || 'Requisição inválida.');
  }

  console.error('[ERRO]', err);
  return responder(res, 500, err.publicMessage || 'Erro interno no servidor.');
}
