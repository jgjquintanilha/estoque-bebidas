import { pool } from '../config/db.js';

/**
 * POST /api/movimentacoes
 * Registra uma ENTRADA ou SAIDA em transação, atualizando o estoque.
 * Impede SAIDA maior que o estoque atual.
 */
export async function criar(req, res, next) {
  const { produto_id, tipo, quantidade, motivo } = req.body;
  const conn = await pool.getConnection();

  try {
    await conn.beginTransaction();

    // Trava a linha do produto para evitar concorrência
    const [prodRows] = await conn.query(
      'SELECT id, quantidade_estoque FROM produtos WHERE id = ? FOR UPDATE',
      [produto_id],
    );

    if (!prodRows.length) {
      await conn.rollback();
      return res.status(404).json({
        sucesso: false, dados: null, mensagem: 'Produto não encontrado.',
      });
    }

    const produto = prodRows[0];

    if (tipo === 'SAIDA' && produto.quantidade_estoque < quantidade) {
      await conn.rollback();
      return res.status(400).json({
        sucesso: false,
        dados: null,
        mensagem: `Estoque insuficiente. Disponível: ${produto.quantidade_estoque}.`,
      });
    }

    const delta = tipo === 'ENTRADA' ? quantidade : -quantidade;

    await conn.query(
      'UPDATE produtos SET quantidade_estoque = quantidade_estoque + ? WHERE id = ?',
      [delta, produto_id],
    );

    // firebase_uid preenchido apenas se houver autenticação (futuro)
    const firebaseUid = req.user?.uid ?? null;

    const [ins] = await conn.query(
      `INSERT INTO movimentacoes_estoque
         (produto_id, tipo, quantidade, motivo, firebase_uid)
       VALUES (?, ?, ?, ?, ?)`,
      [produto_id, tipo, quantidade, motivo || null, firebaseUid],
    );

    await conn.commit();

    const [novas] = await conn.query(
      'SELECT * FROM movimentacoes_estoque WHERE id = ?',
      [ins.insertId],
    );

    res.status(201).json({
      sucesso: true,
      dados: novas[0],
      mensagem: 'Movimentação registrada com sucesso.',
    });
  } catch (err) {
    await conn.rollback();
    next(err);
  } finally {
    conn.release();
  }
}

/**
 * GET /api/movimentacoes
 * Filtros:
 *   - produto_id
 *   - tipo (ENTRADA/SAIDA)
 *   - pagina, por_pagina
 */
export async function listar(req, res, next) {
  try {
    const { produto_id, tipo, pagina = 1, por_pagina = 20 } = req.query;
    const paginaNum = Math.max(1, Number(pagina) || 1);
    const porPagina = Math.min(100, Math.max(1, Number(por_pagina) || 20));
    const offset = (paginaNum - 1) * porPagina;

    const filtros = [];
    const params = [];

    if (produto_id) {
      filtros.push('m.produto_id = ?');
      params.push(Number(produto_id));
    }
    if (tipo) {
      filtros.push('m.tipo = ?');
      params.push(tipo);
    }
    const where = filtros.length ? `WHERE ${filtros.join(' AND ')}` : '';

    const [countRows] = await pool.query(
      `SELECT COUNT(*) AS total FROM movimentacoes_estoque m ${where}`,
      params,
    );
    const total = countRows[0].total;

    const [rows] = await pool.query(
      `SELECT m.*, p.nome AS produto_nome, p.marca AS produto_marca
         FROM movimentacoes_estoque m
         JOIN produtos p ON p.id = m.produto_id
         ${where}
         ORDER BY m.criado_em DESC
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