import { Router } from 'express';
import { verifyToken } from '../middlewares/auth.js';
import auth from './auth.js';
import health from './health.js';
import produtos from './produtos.js';
import categorias from './categorias.js';
import movimentacoes from './movimentacoes.js';

const router = Router();

// Rotas públicas
router.use('/auth', auth);
router.use('/health', health);

// Rotas protegidas: exigem token do Firebase (Authorization: Bearer <token>)
router.use('/produtos', verifyToken, produtos);
router.use('/categorias', verifyToken, categorias);
router.use('/movimentacoes', verifyToken, movimentacoes);

export default router;