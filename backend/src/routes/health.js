import { Router } from 'express';
import { pool } from '../config/db.js';

const router = Router();

/**
 * GET /api/health
 * Verifica a conectividade com o banco de dados.
 */
router.get('/', async (_req, res, next) => {
  try {
    const [rows] = await pool.query('SELECT 1 AS ok');
    res.json({
      sucesso: true,
      dados: { banco: rows[0].ok === 1 ? 'conectado' : 'desconhecido' },
      mensagem: 'API operacional.',
    });
  } catch (err) {
    next(err);
  }
});

export default router;