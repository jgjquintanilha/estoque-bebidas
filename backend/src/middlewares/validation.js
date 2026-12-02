export function validar(schema) {
  return (req, res, next) => {
    const erros = [];
    const body = req.body || {};

    for (const [nome, regra] of Object.entries(schema)) {
      const valor = body[nome];

      const vazio = valor === undefined || valor === null || valor === '';

      if (regra.obrigatorio && vazio) {
        erros.push(`"${nome}" é obrigatório.`);
        continue;
      }
      if (vazio) continue;

      if (regra.tipo === 'number') {
        const n = Number(valor);
        if (Number.isNaN(n)) {
          erros.push(`"${nome}" deve ser numérico.`);
          continue;
        }
        if (regra.min !== undefined && n < regra.min) {
          erros.push(`"${nome}" deve ser maior ou igual a ${regra.min}.`);
        }
      }

      if (regra.tipo === 'string' && typeof valor !== 'string') {
        erros.push(`"${nome}" deve ser texto.`);
      }

      if (regra.tipo === 'boolean' && typeof valor !== 'boolean') {
        erros.push(`"${nome}" deve ser booleano.`);
      }

      if (regra.enum && !regra.enum.includes(valor)) {
        erros.push(`"${nome}" deve ser um dos valores: ${regra.enum.join(', ')}.`);
      }
    }

    if (erros.length) {
      return res.status(400).json({
        sucesso: false,
        dados: null,
        mensagem: erros.join(' '),
      });
    }
    next();
  };
}