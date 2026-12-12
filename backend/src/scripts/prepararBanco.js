// Cria a tabela de usuários e o usuário de teste, sem apagar os dados do banco.
// Uso (dentro da pasta backend): npm run preparar-login
import bcrypt from 'bcryptjs';
import { pool } from '../config/db.js';

try {
  await pool.query(
    `CREATE TABLE IF NOT EXISTS usuarios (
       id         INT AUTO_INCREMENT PRIMARY KEY,
       nome       VARCHAR(100) NOT NULL,
       email      VARCHAR(150) NOT NULL UNIQUE,
       senha_hash VARCHAR(255) NOT NULL
     ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4`,
  );
  const hash = await bcrypt.hash('adega123', 10);
  await pool.query(
    `INSERT INTO usuarios (nome, email, senha_hash) VALUES (?, ?, ?)
     ON DUPLICATE KEY UPDATE senha_hash = ?`,
    ['Teste', 'teste@adega.com', hash, hash],
  );
  console.log('Pronto! Entre com teste@adega.com e a senha adega123');
} catch (err) {
  console.error('Não foi possível preparar o banco:', err.message || err.code);
  process.exitCode = 1;
} finally {
  await pool.end();
}
