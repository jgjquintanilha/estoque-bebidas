import { Router } from 'express';
import { validar, validarQuery } from '../middlewares/validation.js';
import * as controller from '../controllers/movimentacoesController.js';

const router = Router();

const schemaMovimentacao = {
  produto_id: { obrigatorio: true, tipo: 'number', inteiro: true, min: 1, max: 2147483647 },
  tipo:       { obrigatorio: true, tipo: 'string', enum: ['ENTRADA', 'SAIDA'] },
  quantidade: { obrigatorio: true, tipo: 'number', inteiro: true, min: 1, max: 2147483647 },
  motivo:     { tipo: 'string', maxLength: 255 },
};

// Filtros aceitos na listagem (GET /movimentacoes)
const filtrosMovimentacao = {
  produto_id: { tipo: 'inteiro' },
  tipo:       { enum: ['ENTRADA', 'SAIDA'] },
};

/**
 * @openapi
 * /movimentacoes:
 *   post:
 *     summary: Registra uma movimentação de estoque
 *     description: Registra uma entrada ou saída e atualiza a quantidade em estoque do produto. A operação é realizada dentro de uma transação.
 *     tags:
 *       - Movimentações
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             $ref: '#/components/schemas/MovimentacaoInput'
 *     responses:
 *       201:
 *         description: Movimentação registrada com sucesso.
 *       400:
 *         description: Estoque insuficiente para realizar a saída.
 *       404:
 *         description: Produto não encontrado.
 *       500:
 *         description: Erro interno do servidor.
 */
router.post('/', validar(schemaMovimentacao), controller.criar);

/**
 * @openapi
 * /movimentacoes:
 *   get:
 *     summary: Lista as movimentações de estoque
 *     description: Retorna o histórico de movimentações, ordenado da mais recente para a mais antiga.
 *     tags:
 *       - Movimentações
 *     parameters:
 *       - in: query
 *         name: produto_id
 *         schema:
 *           type: integer
 *         description: Filtra movimentações pelo identificador do produto.
 *       - in: query
 *         name: tipo
 *         schema:
 *           type: string
 *           enum: [ENTRADA, SAIDA]
 *         description: Filtra pelo tipo de movimentação.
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
 *           default: 20
 *         description: Quantidade de registros por página.
 *     responses:
 *       200:
 *         description: Histórico de movimentações retornado com sucesso.
 *       500:
 *         description: Erro interno do servidor.
 */
router.get('/', validarQuery(filtrosMovimentacao), controller.listar);

export default router;