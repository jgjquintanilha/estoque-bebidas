
export const documentacao = {
  openapi: '3.0.0',

  info: {
    title: 'Estoque de Bebidas API',
    version: '1.0.0',
    description:
      'API REST para gerenciamento de produtos, categorias, estoque e movimentações.',
  },

  servers: [
    {
      url: 'http://localhost:3000/api',
      description: 'Servidor local',
    },
  ],

  tags: [
    { name: 'Health', description: 'Verificação da API e do banco de dados' },
    { name: 'Produtos', description: 'Gerenciamento de produtos' },
    { name: 'Categorias', description: 'Gerenciamento de categorias' },
    { name: 'Movimentações', description: 'Entradas, saídas e histórico do estoque' },
  ],

  components: {
    schemas: {
      RespostaErro: {
        type: 'object',
        properties: {
          sucesso: { type: 'boolean', example: false },
          dados: { type: 'object', nullable: true, example: null },
          mensagem: { type: 'string', example: 'Ocorreu um erro.' },
        },
      },

      ProdutoInput: {
        type: 'object',
        required: [
          'nome',
          'marca',
          'categoria_id',
          'volume_ml',
          'teor_alcoolico',
          'preco_custo',
          'preco_venda',
          'quantidade_estoque',
          'estoque_minimo',
          'codigo_barras',
        ],
        properties: {
          nome: { type: 'string', example: 'Cerveja Pilsen' },
          marca: { type: 'string', example: 'Marca Exemplo' },
          categoria_id: { type: 'number', example: 1 },
          volume_ml: { type: 'number', example: 350 },
          teor_alcoolico: { type: 'number', example: 5 },
          preco_custo: { type: 'number', example: 3.5 },
          preco_venda: { type: 'number', example: 5.5 },
          quantidade_estoque: { type: 'number', example: 100 },
          estoque_minimo: { type: 'number', example: 10 },
          codigo_barras: { type: 'string', example: '7891234567890' },
          ativo: { type: 'boolean', example: true },
        },
      },

      Produto: {
        allOf: [
          { $ref: '#/components/schemas/ProdutoInput' },
          {
            type: 'object',
            properties: {
              id: { type: 'integer', example: 1 },
              categoria_nome: { type: 'string', example: 'Cervejas' },
            },
          },
        ],
      },

      CategoriaInput: {
        type: 'object',
        required: ['nome'],
        properties: {
          nome: { type: 'string', example: 'Cervejas' },
          descricao: {
            type: 'string',
            nullable: true,
            example: 'Bebidas fermentadas à base de malte.',
          },
        },
      },

      Categoria: {
        type: 'object',
        properties: {
          id: { type: 'integer', example: 1 },
          nome: { type: 'string', example: 'Cervejas' },
          descricao: { type: 'string', nullable: true },
          total_produtos: { type: 'integer', example: 5 },
        },
      },

      MovimentacaoInput: {
        type: 'object',
        required: ['produto_id', 'tipo', 'quantidade'],
        properties: {
          produto_id: { type: 'number', example: 1 },
          tipo: {
            type: 'string',
            enum: ['ENTRADA', 'SAIDA'],
            example: 'ENTRADA',
          },
          quantidade: { type: 'number', example: 20 },
          motivo: {
            type: 'string',
            example: 'Reposição de estoque',
          },
        },
      },

      Movimentacao: {
        type: 'object',
        properties: {
          id: { type: 'integer', example: 1 },
          produto_id: { type: 'integer', example: 1 },
          tipo: { type: 'string', enum: ['ENTRADA', 'SAIDA'] },
          quantidade: { type: 'number', example: 20 },
          motivo: { type: 'string', nullable: true },
          criado_em: {
            type: 'string',
            format: 'date-time',
            example: '2026-12-09T10:00:00.000Z',
          },
          produto_nome: { type: 'string', example: 'Cerveja Pilsen' },
          produto_marca: { type: 'string', example: 'Marca Exemplo' },
        },
      },
    },
  },

  paths: {
    '/health': {
      get: {
        tags: ['Health'],
        summary: 'Verifica se a API e o banco estão operacionais',
        responses: {
          200: {
            description: 'API operacional e banco conectado.',
            content: {
              'application/json': {
                example: {
                  sucesso: true,
                  dados: { banco: 'conectado' },
                  mensagem: 'API operacional.',
                },
              },
            },
          },
        },
      },
    },

    '/produtos': {
      get: {
        tags: ['Produtos'],
        summary: 'Lista produtos com filtros e paginação',
        parameters: [
          {
            name: 'busca',
            in: 'query',
            description: 'Busca por nome, marca ou código de barras.',
            schema: { type: 'string' },
          },
          {
            name: 'categoria_id',
            in: 'query',
            description: 'Filtra produtos por categoria.',
            schema: { type: 'number' },
          },
          {
            name: 'estoque_baixo',
            in: 'query',
            description: 'Quando true, retorna produtos abaixo do estoque mínimo.',
            schema: { type: 'boolean' },
          },
          {
            name: 'incluir_inativos',
            in: 'query',
            description: 'Quando true, inclui produtos inativos.',
            schema: { type: 'boolean' },
          },
          {
            name: 'pagina',
            in: 'query',
            schema: { type: 'integer', default: 1 },
          },
          {
            name: 'por_pagina',
            in: 'query',
            schema: { type: 'integer', default: 10, minimum: 1, maximum: 100 },
          },
        ],
        responses: {
          200: {
            description: 'Lista de produtos retornada.',
            content: {
              'application/json': {
                example: {
                  sucesso: true,
                  dados: {
                    itens: [],
                    total: 0,
                    pagina: 1,
                    por_pagina: 10,
                  },
                  mensagem: 'OK',
                },
              },
            },
          },
        },
      },

      post: {
        tags: ['Produtos'],
        summary: 'Cadastra um novo produto',
        requestBody: {
          required: true,
          content: {
            'application/json': {
              schema: { $ref: '#/components/schemas/ProdutoInput' },
            },
          },
        },
        responses: {
          201: {
            description: 'Produto criado.',
            content: {
              'application/json': {
                example: {
                  sucesso: true,
                  dados: { id: 1, nome: 'Cerveja Pilsen' },
                  mensagem: 'Produto criado.',
                },
              },
            },
          },
          400: {
            description: 'Dados inválidos.',
            content: {
              'application/json': {
                schema: { $ref: '#/components/schemas/RespostaErro' },
              },
            },
          },
        },
      },
    },

    '/produtos/{id}': {
      parameters: [
        {
          name: 'id',
          in: 'path',
          required: true,
          description: 'Identificador do produto.',
          schema: { type: 'integer' },
        },
      ],

      get: {
        tags: ['Produtos'],
        summary: 'Busca um produto pelo ID',
        responses: {
          200: {
            description: 'Produto encontrado.',
            content: {
              'application/json': {
                schema: {
                  type: 'object',
                  properties: {
                    sucesso: { type: 'boolean', example: true },
                    dados: { $ref: '#/components/schemas/Produto' },
                    mensagem: { type: 'string', example: 'OK' },
                  },
                },
              },
            },
          },
          404: {
            description: 'Produto não encontrado.',
            content: {
              'application/json': {
                example: {
                  sucesso: false,
                  dados: null,
                  mensagem: 'Produto não encontrado.',
                },
              },
            },
          },
        },
      },

      put: {
        tags: ['Produtos'],
        summary: 'Atualiza um produto',
        requestBody: {
          required: true,
          content: {
            'application/json': {
              schema: { $ref: '#/components/schemas/ProdutoInput' },
            },
          },
        },
        responses: {
          200: { description: 'Produto atualizado.' },
          400: { description: 'Dados inválidos.' },
          404: { description: 'Produto não encontrado.' },
        },
      },

      delete: {
        tags: ['Produtos'],
        summary: 'Desativa um produto',
        description: 'Realiza exclusão lógica, alterando o campo ativo para false.',
        responses: {
          200: {
            description: 'Produto desativado.',
            content: {
              'application/json': {
                example: {
                  sucesso: true,
                  dados: null,
                  mensagem: 'Produto desativado.',
                },
              },
            },
          },
          404: { description: 'Produto não encontrado.' },
        },
      },
    },

    '/categorias': {
      get: {
        tags: ['Categorias'],
        summary: 'Lista todas as categorias',
        responses: {
          200: {
            description: 'Lista de categorias retornada.',
            content: {
              'application/json': {
                example: {
                  sucesso: true,
                  dados: [
                    {
                      id: 1,
                      nome: 'Cervejas',
                      descricao: 'Bebidas fermentadas.',
                      total_produtos: 5,
                    },
                  ],
                  mensagem: 'OK',
                },
              },
            },
          },
        },
      },

      post: {
        tags: ['Categorias'],
        summary: 'Cadastra uma nova categoria',
        requestBody: {
          required: true,
          content: {
            'application/json': {
              schema: { $ref: '#/components/schemas/CategoriaInput' },
            },
          },
        },
        responses: {
          201: { description: 'Categoria criada.' },
          400: { description: 'Dados inválidos.' },
        },
      },
    },

    '/categorias/{id}': {
      parameters: [
        {
          name: 'id',
          in: 'path',
          required: true,
          description: 'Identificador da categoria.',
          schema: { type: 'integer' },
        },
      ],

      get: {
        tags: ['Categorias'],
        summary: 'Busca uma categoria pelo ID',
        responses: {
          200: {
            description: 'Categoria encontrada.',
            content: {
              'application/json': {
                schema: { $ref: '#/components/schemas/Categoria' },
              },
            },
          },
          404: { description: 'Categoria não encontrada.' },
        },
      },

      put: {
        tags: ['Categorias'],
        summary: 'Atualiza uma categoria',
        requestBody: {
          required: true,
          content: {
            'application/json': {
              schema: { $ref: '#/components/schemas/CategoriaInput' },
            },
          },
        },
        responses: {
          200: { description: 'Categoria atualizada.' },
          400: { description: 'Dados inválidos.' },
          404: { description: 'Categoria não encontrada.' },
        },
      },

      delete: {
        tags: ['Categorias'],
        summary: 'Exclui uma categoria',
        description: 'A exclusão não é permitida quando existem produtos vinculados à categoria.',
        responses: {
          200: { description: 'Categoria excluída.' },
          404: { description: 'Categoria não encontrada.' },
          409: {
            description: 'Existem produtos vinculados à categoria.',
            content: {
              'application/json': {
                example: {
                  sucesso: false,
                  dados: null,
                  mensagem: 'Não é possível excluir: existem produtos vinculados a esta categoria.',
                },
              },
            },
          },
        },
      },
    },

    '/movimentacoes': {
      get: {
        tags: ['Movimentações'],
        summary: 'Lista o histórico de movimentações',
        parameters: [
          {
            name: 'produto_id',
            in: 'query',
            description: 'Filtra movimentações por produto.',
            schema: { type: 'number' },
          },
          {
            name: 'tipo',
            in: 'query',
            description: 'Filtra pelo tipo de movimentação.',
            schema: { type: 'string', enum: ['ENTRADA', 'SAIDA'] },
          },
          {
            name: 'pagina',
            in: 'query',
            schema: { type: 'integer', default: 1 },
          },
          {
            name: 'por_pagina',
            in: 'query',
            schema: { type: 'integer', default: 20, minimum: 1, maximum: 100 },
          },
        ],
        responses: {
          200: {
            description: 'Histórico retornado.',
            content: {
              'application/json': {
                example: {
                  sucesso: true,
                  dados: {
                    itens: [],
                    total: 0,
                    pagina: 1,
                    por_pagina: 20,
                  },
                  mensagem: 'OK',
                },
              },
            },
          },
        },
      },

      post: {
        tags: ['Movimentações'],
        summary: 'Registra uma entrada ou saída de estoque',
        description:
          'Atualiza o estoque e registra a movimentação em uma transação no banco de dados. Saídas superiores ao estoque disponível são impedidas.',
        requestBody: {
          required: true,
          content: {
            'application/json': {
              schema: { $ref: '#/components/schemas/MovimentacaoInput' },
            },
          },
        },
        responses: {
          201: {
            description: 'Movimentação registrada.',
            content: {
              'application/json': {
                example: {
                  sucesso: true,
                  dados: {
                    id: 1,
                    produto_id: 1,
                    tipo: 'ENTRADA',
                    quantidade: 20,
                  },
                  mensagem: 'Movimentação registrada com sucesso.',
                },
              },
            },
          },
          400: {
            description: 'Dados inválidos ou estoque insuficiente.',
            content: {
              'application/json': {
                example: {
                  sucesso: false,
                  dados: null,
                  mensagem: 'Estoque insuficiente. Disponível: 5.',
                },
              },
            },
          },
          404: { description: 'Produto não encontrado.' },
        },
      },
    },
  },
};
