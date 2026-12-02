import express from 'express';
import cors from 'cors';
import { env } from './config/env.js';
import { logger } from './middlewares/logger.js';
import { authStub } from './middlewares/auth.js';
import { errorHandler } from './middlewares/errorHandler.js';
import router from './routes/index.js';

const app = express();

// CORS configurável por variável de ambiente
app.use(cors({ origin: env.corsOrigin }));
app.use(express.json());
app.use(logger);

// TODO (futuro): ao integrar Firebase Auth, manter authStub apenas em
// rotas públicas e aplicar o middleware real nas demais.
app.use('/api', authStub, router);

// 404 padrão
app.use((_req, res) => {
  res.status(404).json({
    sucesso: false, dados: null, mensagem: 'Rota não encontrada.',
  });
});

// Tratamento global de erros (deve ser o último middleware)
app.use(errorHandler);

export default app;