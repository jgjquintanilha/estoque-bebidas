import { pool } from '../config/db.js';

/**
 * GET /api/categorias
 * Lista todas as categorias com contagem de produtos vinculados.
 */
export async function listar(req, res, next) {
  try {
    const [rows] = await pool.query(
      `SELECT c.id, c.nome, c.descricao,
              COUNT(p.id) AS total_produtos
         FROM categorias c
         LEFT JOIN produtos p ON p.categoria_id = c.id AND p.ativo = TRUE
        GROUP BY c.id, c.nome, c.descricao
        ORDER BY c.nome ASC`,
    );
    res.json({ sucesso: true, dados: rows, mensagem: 'OK' });
  } catch (err) {
    next(err);
  }
}

/**
 * GET /api/categorias/:id
 */
export async function obter(req, res, next) {
  try {
    const [rows] = await pool.query(
      'SELECT id, nome, descricao FROM categorias WHERE id = ?',
      [req.params.id],
    );
    if (!rows.length) {
      return res.status(404).json({
        sucesso: false, dados: null, mensagem: 'Categoria não encontrada.',
      });
    }
    res.json({ sucesso: true, dados: rows[0], mensagem: 'OK' });
  } catch (err) {
    next(err);
  }
}

/**
 * POST /api/categorias
 */
export async function criar(req, res, next) {
  try {
    const { nome, descricao } = req.body;
    const [result] = await pool.query(
      'INSERT INTO categorias (nome, descricao) VALUES (?, ?)',
      [nome, descricao || null],
    );
    const [rows] = await pool.query(
      'SELECT id, nome, descricao FROM categorias WHERE id = ?',
      [result.insertId],
    );
    res.status(201).json({ sucesso: true, dados: rows[0], mensagem: 'Categoria criada.' });
  } catch (err) {
    next(err);
  }
}

/**
 * PUT /api/categorias/:id
 */
export async function atualizar(req, res, next) {
  try {
    const { nome, descricao } = req.body;
    const [result] = await pool.query(
      'UPDATE categorias SET nome = ?, descricao = ? WHERE id = ?',
      [nome, descricao || null, req.params.id],
    );
    if (result.affectedRows === 0) {
      return res.status(404).json({
        sucesso: false, dados: null, mensagem: 'Categoria não encontrada.',
      });
    }
    const [rows] = await pool.query(
      'SELECT id, nome, descricao FROM categorias WHERE id = ?',
      [req.params.id],
    );
    res.json({ sucesso: true, dados: rows[0], mensagem: 'Categoria atualizada.' });
  } catch (err) {
    next(err);
  }
}

/**
 * DELETE /api/categorias/:id
 * Impede excluir categoria com produtos vinculados (ativos ou não).
 */
export async function excluir(req, res, next) {
  try {
    const [produtos] = await pool.query(
      'SELECT COUNT(*) AS total FROM produtos WHERE categoria_id = ?',
      [req.params.id],
    );
    if (produtos[0].total > 0) {
      return res.status(409).json({
        sucesso: false,
        dados: null,
        mensagem: 'Não é possível excluir: existem produtos vinculados a esta categoria.',
      });
    }
    const [result] = await pool.query(
      'DELETE FROM categorias WHERE id = ?',
      [req.params.id],
    );
    if (result.affectedRows === 0) {
      return res.status(404).json({
        sucesso: false, dados: null, mensagem: 'Categoria não encontrada.',
      });
    }
    res.json({ sucesso: true, dados: null, mensagem: 'Categoria excluída.' });
  } catch (err) {
    next(err);
  }
}