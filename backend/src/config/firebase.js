import fs from 'node:fs';
import path from 'node:path';
import { initializeApp, getApps, getApp, cert } from 'firebase-admin/app';
import { env } from './env.js';

function criarApp() {
  // Modo da aula: conta de serviço (JSON baixado do Firebase, guardado fora do Git).
  if (env.firebase.serviceAccountPath) {
    try {
      const arquivo = path.resolve(env.firebase.serviceAccountPath);
      const conta = JSON.parse(fs.readFileSync(arquivo, 'utf-8'));
      return initializeApp({ credential: cert(conta) });
    } catch (err) {
      console.error('[Firebase] Não foi possível ler a conta de serviço:', err.message);
    }
  }
  // Modo simples: para validar tokens (verifyIdToken) basta o ID do projeto.
  return initializeApp({ projectId: env.firebase.projectId || undefined });
}

export const firebaseApp = getApps().length ? getApp() : criarApp();
