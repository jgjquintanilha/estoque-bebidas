import { Router } from 'express';
import { validar } from '../middlewares/validation.js';
import * as controller from '../controllers/produtosController.js';

const router = Router();

const schemaProduto = {
  nome:              { obrigatorio: true, tipo: 'string' },
  marca:             { obrigatorio: true, tipo: 'string' },
  categoria_id:      { obrigatorio: true, tipo: 'number', min: 1 },
  volume_ml:         { obrigatorio: true, tipo: 'number', min: 1 },
  teor_alcoolico:    { obrigatorio: true, tipo: 'number', min: 0 },
  preco_custo:       { obrigatorio: true, tipo: 'number', min: 0 },
  preco_venda:       { obrigatorio: true, tipo: 'number', min: 0 },
  quantidade_estoque:{ obrigatorio: true, tipo: 'number', min: 0 },
  estoque_minimo:    { obrigatorio: true, tipo: 'number', min: 0 },
  codigo_barras:     { obrigatorio: true, tipo: 'string' },
  ativo:             { tipo: 'boolean' },
};

router.get('/', controller.listar);
router.get('/:id', controller.obter);
router.post('/', validar(schemaProduto), controller.criar);
router.put('/:id', validar(schemaProduto), controller.atualizar);
router.delete('/:id', controller.excluir);

export default router;