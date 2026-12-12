// Uso (dentro da pasta backend):
// node src/scripts/criarUsuario.js "Nome" email@exemplo.com senha
import bcrypt from 'bcryptjs';
import { pool } from '../config/db.js';

const [nome, email, senha] = process.argv.slice(2);

if (!nome || !email || !senha) {
  console.log('Uso: node src/scripts/criarUsuario.js "Nome" email@exemplo.com senha');
  process.exit(1);
}

try {
  const hash = await bcrypt.hash(senha, 10);
  await pool.query(
    'INSERT INTO usuarios (nome, email, senha_hash) VALUES (?, ?, ?)',
    [nome, email, hash],
  );
  console.log(`Usuário ${email} criado.`);
} catch (err) {
  console.error('Não foi possível criar o usuário:', err.message);
  process.exitCode = 1;
} finally {
  await pool.end();
}
