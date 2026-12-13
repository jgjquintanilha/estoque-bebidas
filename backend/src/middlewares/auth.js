import { getAuth } from 'firebase-admin/auth';
import { firebaseApp } from '../config/firebase.js';
import { env } from '../config/env.js';

function negar(res, status, mensagem) {
  return res.status(status).json({ sucesso: false, dados: null, mensagem });
}

/**
 * Valida o token do Firebase enviado em "Authorization: Bearer <token>".
 * - Sem cabeçalho, mal formado, inválido ou expirado -> 401 (nunca 500).
 * - Token válido -> preenche req.user e segue para a rota.
 */
export async function verifyToken(req, res, next) {
  const cabecalho = req.headers.authorization;
  if (!cabecalho) {
    return negar(res, 401, 'Token não informado.');
  }

  const partes = cabecalho.trim().split(/\s+/);
  if (partes.length !== 2 || partes[0].toLowerCase() !== 'bearer') {
    return negar(res, 401, 'Cabeçalho Authorization mal formado. Use: Bearer <token>.');
  }

  if (!env.firebase.projectId && !env.firebase.serviceAccountPath) {
    return negar(res, 500, 'Servidor sem FIREBASE_PROJECT_ID (ou FIREBASE_SERVICE_ACCOUNT_PATH) no .env.');
  }

  try {
    const decodificado = await getAuth(firebaseApp).verifyIdToken(partes[1]);
    req.user = {
      uid: decodificado.uid,
      email: decodificado.email ?? null,
      nome: decodificado.name ?? null,
    };
    return next();
  } catch (err) {
    if (err?.code === 'auth/id-token-expired') {
      return negar(res, 401, 'Token expirado. Faça login novamente.');
    }
    return negar(res, 401, 'Token inválido.');
  }
}
