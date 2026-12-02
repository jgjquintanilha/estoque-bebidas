## Pré-requisitos

- Node.js 22 LTS
- MySQL 8 (local ou Docker)
- npm (ou pnpm/yarn)

---

## Passo a passo

### 1. Banco de dados

```bash
mysql -u root -p < database/schema.sql
```

Isso cria o banco `estoque_bebidas`, as tabelas e os dados de exemplo (6 categorias e 15 produtos).

### 2. Back-end

```bash
cd backend
cp .env.example .env
# edite .env com as credenciais do seu MySQL
npm install
npm run dev
```

API rodando em `http://localhost:3000`.

### 3. Front-end

```bash
cd frontend
cp .env.example .env
# ajuste VITE_API_URL se necessário
npm install
npm run dev
```

App rodando em `http://localhost:5173`.

---

## Endpoints (API REST)

Resposta padronizada: `{ sucesso: boolean, dados: any, mensagem: string }`.

### Health
```bash
curl http://localhost:3000/api/health
```

### Produtos
```bash
# listar (com filtros opcionais)
curl "http://localhost:3000/api/produtos?busca=heineken&categoria_id=1&estoque_baixo=true&pagina=1&por_pagina=10"

# obter
curl http://localhost:3000/api/produtos/1

# criar
curl -X POST http://localhost:3000/api/produtos \
  -H "Content-Type: application/json" \
  -d '{
    "nome":"Cerveja Teste","marca":"Teste","categoria_id":1,
    "volume_ml":330,"teor_alcoolico":5,"preco_custo":3.5,"preco_venda":7.9,
    "quantidade_estoque":10,"estoque_minimo":5,"codigo_barras":"111222333","ativo":true
  }'

# atualizar
curl -X PUT http://localhost:3000/api/produtos/1 \
  -H "Content-Type: application/json" \
  -d '{ "nome":"Heineken Atualizada","marca":"Heineken","categoria_id":1,
        "volume_ml":330,"teor_alcoolico":5,"preco_custo":4.5,"preco_venda":9.9,
        "quantidade_estoque":100,"estoque_minimo":20,"codigo_barras":"7891000100101","ativo":true }'

# desativar (exclusão lógica)
curl -X DELETE http://localhost:3000/api/produtos/1
```

### Categorias
```bash
curl http://localhost:3000/api/categorias
curl http://localhost:3000/api/categorias/1
curl -X POST http://localhost:3000/api/categorias \
  -H "Content-Type: application/json" \
  -d '{"nome":"Hidromel","descricao":"Bebida fermentada de mel"}'
curl -X PUT http://localhost:3000/api/categorias/1 \
  -H "Content-Type: application/json" \
  -d '{"nome":"Cervejas","descricao":"Nacionais e importadas"}'
curl -X DELETE http://localhost:3000/api/categorias/7
```

### Movimentações
```bash
# registrar entrada
curl -X POST http://localhost:3000/api/movimentacoes \
  -H "Content-Type: application/json" \
  -d '{"produto_id":1,"tipo":"ENTRADA","quantidade":50,"motivo":"Compra fornecedor"}'

# registrar saída
curl -X POST http://localhost:3000/api/movimentacoes \
  -H "Content-Type: application/json" \
  -d '{"produto_id":1,"tipo":"SAIDA","quantidade":3,"motivo":"Venda balcão"}'

# histórico
curl "http://localhost:3000/api/movimentacoes?produto_id=1&tipo=ENTRADA&pagina=1&por_pagina=20"
```

---

## Estrutura de pastas (resumo)

- `database/` → schema SQL + seed
- `backend/src/config/` → variáveis de ambiente + pool MySQL
- `backend/src/routes/` → definição de rotas
- `backend/src/controllers/` → lógica dos endpoints (SQL aqui)
- `backend/src/middlewares/` → validação, erro, log, auth
- `frontend/src/views/` → telas
- `frontend/src/components/` → componentes reutilizáveis
- `frontend/src/stores/` → Pinia
- `frontend/src/services/` → Axios + chamadas à API

---