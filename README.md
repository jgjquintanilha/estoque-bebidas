## Alunos

- João Gabriel de Jesus Pires Quintanilha
- Eduardo Damian Bizio
- Antônio Júnior Martins da Silva
- João Manoel Santana da Silva
- Vinicius Gabriel Costa Almeida 

## Pré-requisitos

- Node.js 22 LTS
- MySQL 8 (local ou Docker)
- npm (ou pnpm/yarn)

---

### Back-end

```bash
cd backend
cp .env.example .env
# edite .env com as credenciais do seu MySQL
npm install
npm run dev
```

API rodando em `http://localhost:3000`.

### Front-end

```bash
cd frontend
cp .env.example .env
# ajuste VITE_API_URL se necessário
npm install
npm run dev
```

App rodando em `http://localhost:5173`.

## Login

Depois do `npm install`, rode dentro de `backend`:

```bash
npm run preparar-login
```

Usuário de teste: `teste@adega.com` / senha `adega123`.
