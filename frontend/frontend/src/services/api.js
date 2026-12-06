import axios from 'axios';

// Instância única do Axios.
// TODO (futuro): interceptor para anexar token do Firebase Auth.
// TODO (futuro): tratamento de 401 → redirecionar para tela de login.
const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL || 'http://localhost:3000/api',
  timeout: 15000,
});

api.interceptors.request.use((config) => {
  // const token = await getAuth().currentUser?.getIdToken();
  // if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

api.interceptors.response.use(
  (resp) => resp,
  (error) => {
    const mensagem =
      error.response?.data?.mensagem ||
      error.message ||
      'Erro de comunicação com o servidor.';
    return Promise.reject(new Error(mensagem));
  },
);

export default api;