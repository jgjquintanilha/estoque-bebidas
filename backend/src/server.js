import app from './app.js';
import { env } from './config/env.js';
import { pool } from './config/db.js';

async function iniciar() {
  try {
    const conn = await pool.getConnection();
    await conn.ping();
    conn.release();
    console.log('[DB] Conexão com MySQL estabelecida.');
  } catch (err) {
    console.error('[DB] Falha ao conectar no MySQL:', err.message);
    // Não encerra o processo, para permitir subir a API mesmo sem banco em dev.
  }

  app.listen(env.port, () => {
    console.log(`[API] Servidor rodando em http://localhost:${env.port}`);
  });
}

iniciar();