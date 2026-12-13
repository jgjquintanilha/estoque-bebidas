import { Router } from 'express';
import { validar, validarId, validarQuery } from '../middlewares/validation.js';
import * as controller from '../controllers/produtosController.js';

const router = Router();

const schemaProduto = {
  nome:               { obrigatorio: true, tipo: 'string', maxLength: 150 },
  marca:              { obrigatorio: true, tipo: 'string', maxLength: 100 },
  categoria_id:       { obrigatorio: true, tipo: 'number', inteiro: true, min: 1, max: 2147483647 },
  volume_ml:          { obrigatorio: true, tipo: 'number', inteiro: true, min: 1, max: 100000 },
  teor_alcoolico:     { obrigatorio: true, tipo: 'number', min: 0, max: 100 },
  preco_custo:        { obrigatorio: true, tipo: 'number', min: 0, max: 99999999.99 },
  preco_venda:        { obrigatorio: true, tipo: 'number', min: 0, max: 99999999.99 },
  quantidade_estoque: { obrigatorio: true, tipo: 'number', inteiro: true, min: 0, max: 2147483647 },
  estoque_minimo:     { obrigatorio: true, tipo: 'number', inteiro: true, min: 0, max: 2147483647 },
  codigo_barras:      { obrigatorio: true, tipo: 'string', maxLength: 50 },
  ativo:              { tipo: 'boolean' },
  data_validade:      { obrigatorio: true, tipo: 'date' },
};

// Filtros aceitos na listagem (GET /produtos)
const filtrosProduto = {
  busca:            { tipo: 'texto', maxLength: 100 },
  categoria_id:     { tipo: 'inteiro' },
  estoque_baixo:    { enum: ['true', 'false'] },
  incluir_inativos: { enum: ['true', 'false'] },
};

// Todo :id da rota precisa ser um inteiro positivo
router.param('id', validarId);

/**
 * @openapi
 * /produtos:
 *   get:
 *     summary: Lista os produtos
 *     tags:
 *       - Produtos
 *     parameters:
 *       - in: query
 *         name: busca
 *         schema:
 *           type: string
 *         description: Pesquisa por nome, marca ou código de barras.
 *       - in: query
 *         name: categoria_id
 *         schema:
 *           type: integer
 *         description: Filtra produtos por categoria.
 *       - in: query
 *         name: estoque_baixo
 *         schema:
 *           type: boolean
 *         description: Quando true, retorna somente produtos abaixo do estoque mínimo.
 *       - in: query
 *         name: incluir_inativos
 *         schema:
 *           type: boolean
 *         description: Quando true, inclui produtos inativos.
 *       - in: query
 *         name: pagina
 *         schema:
 *           type: integer
 *           default: 1
 *         description: Número da página.
 *       - in: query
 *         name: por_pagina
 *         schema:
 *           type: integer
 *           minimum: 1
 *           maximum: 100
 *           default: 10
 *         description: Quantidade de registros por página.
 *     responses:
 *       200:
 *         description: Lista de produtos retornada com sucesso.
 *       500:
 *         description: Erro interno do servidor.
 */
router.get('/', validarQuery(filtrosProduto), controller.listar);

/**
 * @openapi
 * /produtos/{id}:
 *   get:
 *     summary: Consulta um produto pelo ID
 *     tags:
 *       - Produtos
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: integer
 *         description: Identificador do produto.
 *     responses:
 *       200:
 *         description: Produto encontrado.
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 sucesso:
 *                   type: boolean
 *                   example: true
 *                 dados:
 *                   $ref: '#/components/schemas/Produto'
 *                 mensagem:
 *                   type: string
 *                   example: OK
 *       404:
 *         description: Produto não encontrado.
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Erro'
 */
router.get('/:id', controller.obter);

/**
 * @openapi
 * /produtos:
 *   post:
 *     summary: Cadastra um produto
 *     tags:
 *       - Produtos
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             $ref: '#/components/schemas/ProdutoInput'
 *     responses:
 *       201:
 *         description: Produto criado com sucesso.
 *       400:
 *         description: Dados enviados são inválidos.
 *       500:
 *         description: Erro interno do servidor.
 */
router.post('/', validar(schemaProduto), controller.criar);

/**
 * @openapi
 * /produtos/{id}:
 *   put:
 *     summary: Atualiza um produto
 *     tags:
 *       - Produtos
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: integer
 *         description: Identificador do produto.
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             $ref: '#/components/schemas/ProdutoInput'
 *     responses:
 *       200:
 *         description: Produto atualizado com sucesso.
 *       400:
 *         description: Dados enviados são inválidos.
 *       404:
 *         description: Produto não encontrado.
 */
router.put('/:id', validar(schemaProduto), controller.atualizar);

/**
 * @openapi
 * /produtos/{id}:
 *   delete:
 *     summary: Desativa um produto
 *     description: Realiza exclusão lógica, alterando o campo ativo para false.
 *     tags:
 *       - Produtos
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: integer
 *         description: Identificador do produto.
 *     responses:
 *       200:
 *         description: Produto desativado com sucesso.
 *       404:
 *         description: Produto não encontrado.
 */
router.delete('/:id', controller.excluir);

export default router;