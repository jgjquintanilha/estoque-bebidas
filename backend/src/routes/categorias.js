import { Router } from 'express';
import { validar } from '../middlewares/validation.js';
import * as controller from '../controllers/categoriasController.js';

const router = Router();

const schemaCategoria = {
  nome: { obrigatorio: true, tipo: 'string' },
  descricao: { tipo: 'string' },
};

// TODO (futuro): documentar com Swagger/OpenAPI (JSDoc -> OpenAPI 3.0)

router.get('/', controller.listar);
router.get('/:id', controller.obter);
router.post('/', validar(schemaCategoria), controller.criar);
router.put('/:id', validar(schemaCategoria), controller.atualizar);
router.delete('/:id', controller.excluir);

export default router;