import { Router } from 'express';
import { validar, validarId } from '../middlewares/validation.js';
import * as controller from '../controllers/categoriasController.js';

const router = Router();

const schemaCategoria = {
  nome: { obrigatorio: true, tipo: 'string', maxLength: 100 },
  descricao: { tipo: 'string', maxLength: 255 },
};

// Todo :id da rota precisa ser um inteiro positivo
router.param('id', validarId);

/**
 * @openapi
 * /categorias:
 *   get:
 *     summary: Lista as categorias
 *     description: Retorna as categorias cadastradas e a quantidade de produtos ativos vinculados a cada uma.
 *     tags:
 *       - Categorias
 *     responses:
 *       200:
 *         description: Lista de categorias retornada com sucesso.
 *       500:
 *         description: Erro interno do servidor.
 */
router.get('/', controller.listar);

/**
 * @openapi
 * /categorias/{id}:
 *   get:
 *     summary: Consulta uma categoria pelo ID
 *     tags:
 *       - Categorias
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: integer
 *         description: Identificador da categoria.
 *     responses:
 *       200:
 *         description: Categoria encontrada.
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 sucesso:
 *                   type: boolean
 *                   example: true
 *                 dados:
 *                   $ref: '#/components/schemas/Categoria'
 *                 mensagem:
 *                   type: string
 *                   example: OK
 *       404:
 *         description: Categoria não encontrada.
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Erro'
 */
router.get('/:id', controller.obter);

/**
 * @openapi
 * /categorias:
 *   post:
 *     summary: Cadastra uma categoria
 *     tags:
 *       - Categorias
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             $ref: '#/components/schemas/CategoriaInput'
 *     responses:
 *       201:
 *         description: Categoria criada com sucesso.
 *       400:
 *         description: Dados enviados são inválidos.
 *       500:
 *         description: Erro interno do servidor.
 */
router.post('/', validar(schemaCategoria), controller.criar);

/**
 * @openapi
 * /categorias/{id}:
 *   put:
 *     summary: Atualiza uma categoria
 *     tags:
 *       - Categorias
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: integer
 *         description: Identificador da categoria.
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             $ref: '#/components/schemas/CategoriaInput'
 *     responses:
 *       200:
 *         description: Categoria atualizada com sucesso.
 *       400:
 *         description: Dados enviados são inválidos.
 *       404:
 *         description: Categoria não encontrada.
 */
router.put('/:id', validar(schemaCategoria), controller.atualizar);

/**
 * @openapi
 * /categorias/{id}:
 *   delete:
 *     summary: Exclui uma categoria
 *     description: A exclusão é impedida quando existem produtos vinculados à categoria, inclusive produtos inativos.
 *     tags:
 *       - Categorias
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: integer
 *         description: Identificador da categoria.
 *     responses:
 *       200:
 *         description: Categoria excluída com sucesso.
 *       404:
 *         description: Categoria não encontrada.
 *       409:
 *         description: Existem produtos vinculados à categoria.
 */
router.delete('/:id', controller.excluir);

export default router;