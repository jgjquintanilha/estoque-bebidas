# Adega 24 – Controle de Estoque de Bebidas

FACET-SNP-310 – Trabalho Final (2026.2)

## Integrantes

- João Gabriel de Jesus Pires Quintanilha – @jgjquintanilha
- Eduardo Damian Bizio – @EDUARDODBIZIO
- Antônio Júnior Martins da Silva – @AntonioMrts
- João Manoel Santana da Silva – @joao-manoel-santana-da-silva
- Vinicius Gabriel Costa Almeida – @Vinicius-aalmeida

## Tema, entidades e funcionalidades

Sistema para controlar o estoque de uma loja de bebidas. Front-end em Vue 3, Vite, Vue Router, Pinia e Vuetify; back-end em Node.js, Express e MySQL (`mysql2`).

Entidades:

- **Categorias** (nome, descrição).
- **Produtos** (nome, marca, categoria, volume, teor alcoólico, preços de custo e venda, estoque atual e mínimo, código de barras, ativo, data de validade). Cada produto pertence a uma categoria.
- **Movimentações de estoque** (entradas e saídas de cada produto).

Funcionalidades:

- Login e logout com conta Google.
- Cadastro, edição e exclusão de categorias.
- Cadastro, edição e desativação de produtos.
- Busca de produtos por texto, categoria e estoque baixo.
- Preenchimento de nome, marca e volume pelo código de barras, usando a API pública [Open Food Facts](https://world.openfoodfacts.org).
- Registro e histórico de movimentações.
- Painel com total de produtos, valor em estoque e alertas de estoque mínimo.

## Autenticação

**Opção B – Login com Google (Firebase Authentication).**

O front-end faz o login com `signInWithPopup` e envia o token no cabeçalho `Authorization: Bearer <token>`. O back-end valida o token com `verifyIdToken` do `firebase-admin`. Sem token, com cabeçalho mal formado ou com token inválido ou expirado, a API responde **401**.

### Como configurar o Firebase

1. Crie um projeto em https://console.firebase.google.com.
2. Em **Authentication → Método de login**, ative o provedor **Google**.
3. Em **Authentication → Configurações → Domínios autorizados**, confirme que `localhost` está na lista.
4. Em **Configurações do projeto → Geral → Seus apps**, registre um app **Web** e copie `apiKey`, `authDomain`, `projectId` e `appId`.
5. Preencha as variáveis `VITE_FIREBASE_*` em `frontend/.env`.
6. Preencha `FIREBASE_PROJECT_ID` em `backend/.env` com o mesmo `projectId`.

Não é necessário baixar chave privada.

## Como executar

Pré-requisitos: Node.js 22 LTS, MySQL 8 e npm.

### 1. Banco de dados

Na raiz do projeto (atenção: o script apaga e recria o banco `estoque_bebidas`):

```bash
mysql -u root -p --default-character-set=utf8mb4 -e "source database/schema.sql"
```

### 2. Back-end

```bash
cd backend
cp .env.example .env
# edite o .env (MySQL e FIREBASE_PROJECT_ID)
npm install
npm run dev
```

API em `http://localhost:3000`.

### 3. Front-end

Em outro terminal, na raiz do projeto:

```bash
cd frontend
cp .env.example .env
# preencha as variáveis VITE_FIREBASE_*
npm install
npm run dev
```

Aplicação em `http://localhost:5173`.

## Rotas da API

Todas começam com `/api`.

| Método | Caminho | Filtros (query string) | Exige token |
|---|---|---|---|
| GET | `/health` | – | Não |
| GET | `/produtos` | `busca`, `categoria_id`, `estoque_baixo`, `incluir_inativos`, `pagina`, `por_pagina` | Sim |
| GET | `/produtos/:id` | – | Sim |
| POST | `/produtos` | – | Sim |
| PUT | `/produtos/:id` | – | Sim |
| DELETE | `/produtos/:id` (desativa) | – | Sim |
| GET | `/categorias` | – | Sim |
| GET | `/categorias/:id` | – | Sim |
| POST | `/categorias` | – | Sim |
| PUT | `/categorias/:id` | – | Sim |
| DELETE | `/categorias/:id` | – | Sim |
| GET | `/movimentacoes` | `produto_id`, `tipo`, `pagina`, `por_pagina` | Sim |
| POST | `/movimentacoes` | – | Sim |
