import { pool } from '../config/db.js';

/**
 * GET /api/produtos
 * Filtros suportados (query string):
 *   - busca: texto livre (nome, marca, código de barras)
 *   - categoria_id: número
 *   - estoque_baixo=true: apenas quantidade_estoque < estoque_minimo
 *   - incluir_inativos=true: inclui produtos com ativo = FALSE
 *   - pagina (padrão 1) e por_pagina (padrão 10, máx 100)
 */
export async function listar(req, res, next) {
  try {
    const {
      busca,
      categoria_id,
      estoque_baixo,
      incluir_inativos,
      pagina = 1,
      por_pagina = 10,
    } = req.query;

    const paginaNum = Math.max(1, Number(pagina) || 1);
    const porPagina = Math.min(100, Math.max(1, Number(por_pagina) || 10));
    const offset = (paginaNum - 1) * porPagina;

    const filtros = [];
    const params = [];

    if (incluir_inativos !== 'true') {
      filtros.push('p.ativo = TRUE');
    }
    if (busca) {
      filtros.push('(p.nome LIKE ? OR p.marca LIKE ? OR p.codigo_barras LIKE ?)');
      const like = `%${busca}%`;
      params.push(like, like, like);
    }
    if (categoria_id) {
      filtros.push('p.categoria_id = ?');
      params.push(Number(categoria_id));
    }
    if (estoque_baixo === 'true') {
      filtros.push('p.quantidade_estoque < p.estoque_minimo');
    }

    const where = filtros.length ? `WHERE ${filtros.join(' AND ')}` : '';

    const [countRows] = await pool.query(
      `SELECT COUNT(*) AS total FROM produtos p ${where}`,
      params,
    );
    const total = countRows[0].total;

    const [rows] = await pool.query(
      `SELECT p.*, c.nome AS categoria_nome
         FROM produtos p
         JOIN categorias c ON c.id = p.categoria_id
         ${where}
         ORDER BY p.nome ASC
         LIMIT ? OFFSET ?`,
      [...params, porPagina, offset],
    );

    res.json({
      sucesso: true,
      dados: { itens: rows, total, pagina: paginaNum, por_pagina: porPagina },
      mensagem: 'OK',
    });
  } catch (err) {
    next(err);
  }
}

/**
 * GET /api/produtos/:id
 */
export async function obter(req, res, next) {
  try {
    const [rows] = await pool.query(
      `SELECT p.*, c.nome AS categoria_nome
         FROM produtos p
         JOIN categorias c ON c.id = p.categoria_id
        WHERE p.id = ?`,
      [req.params.id],
    );
    if (!rows.length) {
      return res.status(404).json({
        sucesso: false, dados: null, mensagem: 'Produto não encontrado.',
      });
    }
    res.json({ sucesso: true, dados: rows[0], mensagem: 'OK' });
  } catch (err) {
    next(err);
  }
}

/**
 * POST /api/produtos
 */
export async function criar(req, res, next) {
  try {
    const {
      nome, marca, categoria_id, volume_ml, teor_alcoolico,
      preco_custo, preco_venda, quantidade_estoque, estoque_minimo,
      codigo_barras, ativo, data_validade,
    } = req.body;

    const [result] = await pool.query(
      `INSERT INTO produtos
        (nome, marca, categoria_id, volume_ml, teor_alcoolico,
         preco_custo, preco_venda, quantidade_estoque, estoque_minimo,
         codigo_barras, ativo, data_validade)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [
        nome, marca, categoria_id, volume_ml, teor_alcoolico,
        preco_custo, preco_venda, quantidade_estoque, estoque_minimo,
        codigo_barras, ativo === undefined ? true : Boolean(ativo), data_validade,
      ],
    );

    const [rows] = await pool.query(
      'SELECT * FROM produtos WHERE id = ?',
      [result.insertId],
    );
    res.status(201).json({ sucesso: true, dados: rows[0], mensagem: 'Produto criado.' });
  } catch (err) {
    next(err);
  }
}

/**
 * PUT /api/produtos/:id
 */
export async function atualizar(req, res, next) {
  try {
    const {
      nome, marca, categoria_id, volume_ml, teor_alcoolico,
      preco_custo, preco_venda, quantidade_estoque, estoque_minimo,
      codigo_barras, ativo, data_validade,
    } = req.body;

    const [result] = await pool.query(
      `UPDATE produtos
          SET nome = ?, marca = ?, categoria_id = ?, volume_ml = ?,
              teor_alcoolico = ?, preco_custo = ?, preco_venda = ?,
              quantidade_estoque = ?, estoque_minimo = ?, codigo_barras = ?,
              ativo = ?, data_validade = ?
        WHERE id = ?`,
      [
        nome, marca, categoria_id, volume_ml, teor_alcoolico,
        preco_custo, preco_venda, quantidade_estoque, estoque_minimo,
        codigo_barras, ativo === undefined ? true : Boolean(ativo), data_validade,
        req.params.id,
      ],
    );

    if (result.affectedRows === 0) {
      return res.status(404).json({
        sucesso: false, dados: null, mensagem: 'Produto não encontrado.',
      });
    }

    const [rows] = await pool.query('SELECT * FROM produtos WHERE id = ?', [req.params.id]);
    res.json({ sucesso: true, dados: rows[0], mensagem: 'Produto atualizado.' });
  } catch (err) {
    next(err);
  }
}

/**
 * DELETE /api/produtos/:id
 * Exclusão LÓGICA: marca ativo = FALSE.
 */
export async function excluir(req, res, next) {
  try {
    const [result] = await pool.query(
      'UPDATE produtos SET ativo = FALSE WHERE id = ?',
      [req.params.id],
    );
    if (result.affectedRows === 0) {
      return res.status(404).json({
        sucesso: false, dados: null, mensagem: 'Produto não encontrado.',
      });
    }
    res.json({ sucesso: true, dados: null, mensagem: 'Produto desativado.' });
  } catch (err) {
    next(err);
  }
}