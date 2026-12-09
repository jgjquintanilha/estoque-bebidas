import { Router } from 'express';
import { pool } from '../config/db.js';

const router = Router();

/**
 * @openapi
 * /health:
 *   get:
 *     summary: Verifica o funcionamento da API
 *     description: Executa uma consulta simples ao banco de dados para verificar a conectividade.
 *     tags:
 *       - Saúde da API
 *     responses:
 *       200:
 *         description: API operacional e banco de dados acessível.
 *         content:
 *           application/json:
 *             example:
 *               sucesso: true
 *               dados:
 *                 banco: conectado
 *               mensagem: API operacional.
 *       500:
 *         description: Falha na comunicação com o banco de dados.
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