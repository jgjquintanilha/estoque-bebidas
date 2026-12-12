import bcrypt from 'bcryptjs';
import { pool } from '../config/db.js';

/**
 * POST /api/auth/login
 */
export async function login(req, res, next) {
  try {
    const { email, senha } = req.body ?? {};
    if (typeof email !== 'string' || typeof senha !== 'string' || !email.trim() || !senha) {
      return res.status(400).json({
        sucesso: false, dados: null, mensagem: 'Informe e-mail e senha.',
      });
    }

    const [rows] = await pool.query(
      'SELECT id, nome, email, senha_hash FROM usuarios WHERE email = ?',
      [email.trim()],
    );
    const usuario = rows[0];
    const senhaCorreta = usuario && (await bcrypt.compare(senha, usuario.senha_hash));

    if (!senhaCorreta) {
      return res.status(401).json({
        sucesso: false, dados: null, mensagem: 'E-mail ou senha incorretos.',
      });
    }

    const dadosUsuario = { id: usuario.id, nome: usuario.nome, email: usuario.email };

    res.json({
      sucesso: true,
      dados: { usuario: dadosUsuario },
      mensagem: 'Login realizado.',
    });
  } catch (err) {
    next(err);
  }
}
