import { Router } from 'express';
import { validar } from '../middlewares/validation.js';
import * as controller from '../controllers/movimentacoesController.js';

const router = Router();

const schemaMovimentacao = {
  produto_id: { obrigatorio: true, tipo: 'number', min: 1 },
  tipo:       { obrigatorio: true, tipo: 'string', enum: ['ENTRADA', 'SAIDA'] },
  quantidade: { obrigatorio: true, tipo: 'number', min: 1 },
  motivo:     { tipo: 'string' },
};

router.post('/', validar(schemaMovimentacao), controller.criar);
router.get('/', controller.listar);

export default router;