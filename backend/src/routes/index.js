import { Router } from 'express';
import auth from './auth.js';
import health from './health.js';
import produtos from './produtos.js';
import categorias from './categorias.js';
import movimentacoes from './movimentacoes.js';

const router = Router();

router.use('/auth', auth);
router.use('/health', health);
router.use('/produtos', produtos);
router.use('/categorias', categorias);
router.use('/movimentacoes', movimentacoes);

export default router;