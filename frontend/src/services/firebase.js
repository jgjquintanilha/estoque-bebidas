import { initializeApp } from 'firebase/app';
import { getAuth } from 'firebase/auth';

// As chaves vêm do arquivo frontend/.env (veja frontend/.env.example).
const config = {
  apiKey: import.meta.env.VITE_FIREBASE_API_KEY,
  authDomain: import.meta.env.VITE_FIREBASE_AUTH_DOMAIN,
  projectId: import.meta.env.VITE_FIREBASE_PROJECT_ID,
  appId: import.meta.env.VITE_FIREBASE_APP_ID,
};

export const firebaseConfigurado = Boolean(
  config.apiKey && config.authDomain && config.projectId && config.appId,
);

// Sem configuração, o app continua abrindo (e a tela de login explica o que falta).
export const firebaseAuth = firebaseConfigurado ? getAuth(initializeApp(config)) : null;
