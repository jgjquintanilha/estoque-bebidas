import dotenv from 'dotenv';

dotenv.config();

export const env = {
  port: Number(process.env.PORT || 3000),
  corsOrigin: process.env.CORS_ORIGIN || '*',
  firebase: {
    // Só o ID do projeto é necessário para validar tokens de login (sem chave privada).
    projectId: process.env.FIREBASE_PROJECT_ID || '',
    // Opcional (modo da aula): caminho do JSON da conta de serviço. Nunca versionar.
    serviceAccountPath: process.env.FIREBASE_SERVICE_ACCOUNT_PATH || '',
  },
  db: {
    host: process.env.DB_HOST || 'localhost',
    port: Number(process.env.DB_PORT || 3306),
    user: process.env.DB_USER || 'root',
    password: process.env.DB_PASSWORD || '',
    database: process.env.DB_NAME || 'estoque_bebidas',
  },
};