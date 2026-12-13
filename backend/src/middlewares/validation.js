const INT_MAX = 2147483647;
const NUMERO = /^-?\d+(\.\d+)?$/;

function vazio(valor) {
  return (
    valor === undefined ||
    valor === null ||
    (typeof valor === 'string' && valor.trim() === '')
  );
}

function resposta400(res, erros) {
  return res.status(400).json({
    sucesso: false,
    dados: null,
    mensagem: erros.join(' '),
  });
}

/**
 * Valida o corpo (req.body) da requisição.
 * Regras por campo: obrigatorio, tipo ('string' | 'number' | 'boolean' | 'date'),
 * min, max, inteiro, maxLength e enum.
 * Textos são aparados (trim) antes de seguir para o controller.
 */
export function validar(schema) {
  return (req, res, next) => {
    const erros = [];
    const body = req.body && typeof req.body === 'object' && !Array.isArray(req.body)
      ? req.body
      : {};

    for (const [nome, regra] of Object.entries(schema)) {
      let valor = body[nome];

      if (vazio(valor)) {
        if (regra.obrigatorio) erros.push(`"${nome}" é obrigatório.`);
        continue;
      }

      if (regra.tipo === 'string') {
        if (typeof valor !== 'string') {
          erros.push(`"${nome}" deve ser texto.`);
          continue;
        }
        valor = valor.trim();
        body[nome] = valor;
        if (regra.maxLength && Array.from(valor).length > regra.maxLength) {
          erros.push(`"${nome}" deve ter no máximo ${regra.maxLength} caracteres.`);
        }
      }

      if (regra.tipo === 'number') {
        const textoValido = typeof valor === 'string' && NUMERO.test(valor.trim());
        if (typeof valor !== 'number' && !textoValido) {
          erros.push(`"${nome}" deve ser numérico.`);
          continue;
        }
        const n = Number(valor);
        if (!Number.isFinite(n)) {
          erros.push(`"${nome}" deve ser numérico.`);
          continue;
        }
        if (regra.inteiro && !Number.isInteger(n)) {
          erros.push(`"${nome}" deve ser um número inteiro.`);
          continue;
        }
        if (regra.min !== undefined && n < regra.min) {
          erros.push(`"${nome}" deve ser maior ou igual a ${regra.min}.`);
        }
        if (regra.max !== undefined && n > regra.max) {
          erros.push(`"${nome}" deve ser menor ou igual a ${regra.max}.`);
        }
      }

      if (regra.tipo === 'boolean' && typeof valor !== 'boolean') {
        erros.push(`"${nome}" deve ser booleano.`);
      }

      // data no formato AAAA-MM-DD, e que exista no calendário
      if (regra.tipo === 'date') {
        const d = typeof valor === 'string' ? new Date(`${valor}T00:00:00Z`) : null;
        if (
          !d ||
          !/^\d{4}-\d{2}-\d{2}$/.test(valor) ||
          Number.isNaN(d.getTime()) ||
          d.toISOString().slice(0, 10) !== valor
        ) {
          erros.push(`"${nome}" deve ser uma data válida.`);
        }
      }

      if (regra.enum && !regra.enum.includes(valor)) {
        erros.push(`"${nome}" deve ser um dos valores: ${regra.enum.join(', ')}.`);
      }
    }

    if (erros.length) return resposta400(res, erros);
    next();
  };
}

/**
 * Valida o parâmetro de rota :id (use com router.param('id', validarId)).
 * Aceita só inteiros positivos; "1abc" ou "1 OR 1=1" viram 400.
 */
export function validarId(req, res, next, valor) {
  if (!/^\d{1,10}$/.test(valor) || Number(valor) < 1 || Number(valor) > INT_MAX) {
    return resposta400(res, ['"id" deve ser um número inteiro positivo.']);
  }
  next();
}

/**
 * Valida filtros da query string (GET).
 * Regras por filtro: tipo ('inteiro' | 'texto'), enum e maxLength.
 */
export function validarQuery(schema) {
  return (req, res, next) => {
    const erros = [];

    for (const [nome, regra] of Object.entries(schema)) {
      const valor = req.query[nome];
      if (valor === undefined || valor === '') continue;

      if (typeof valor !== 'string') {
        erros.push(`O filtro "${nome}" é inválido.`);
        continue;
      }
      if (regra.tipo === 'inteiro' && (!/^\d{1,10}$/.test(valor) || Number(valor) > INT_MAX)) {
        erros.push(`O filtro "${nome}" deve ser um número inteiro.`);
      }
      if (regra.enum && !regra.enum.includes(valor)) {
        erros.push(`O filtro "${nome}" deve ser um dos valores: ${regra.enum.join(', ')}.`);
      }
      if (regra.maxLength && Array.from(valor).length > regra.maxLength) {
        erros.push(`O filtro "${nome}" deve ter no máximo ${regra.maxLength} caracteres.`);
      }
    }

    if (erros.length) return resposta400(res, erros);
    next();
  };
}
