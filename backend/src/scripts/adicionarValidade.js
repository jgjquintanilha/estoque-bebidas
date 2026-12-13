// Adiciona a coluna data_validade a um banco já existente, sem apagar dados.
import { pool } from '../config/db.js';

try {
  await pool.query(
    "ALTER TABLE produtos ADD COLUMN data_validade DATE NOT NULL DEFAULT '2027-12-31' AFTER ativo",
  );
  console.log('Coluna data_validade criada.');
} catch (e) {
  if (e.code === 'ER_DUP_FIELDNAME') console.log('A coluna data_validade já existe.');
  else {
    console.error(e.message);
    process.exitCode = 1;
  }
} finally {
  await pool.end();
}
