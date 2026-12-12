import { createRouter, createWebHistory } from 'vue-router';

const routes = [
  {
    path: '/login',
    name: 'login',
    component: () => import('../views/LoginView.vue'),
    meta: { title: 'Entrar', publica: true },
  },
  {
    path: '/logout',
    name: 'logout',
    component: () => import('../views/LogoutView.vue'),
    meta: { title: 'Sair' },
  },
  {
    path: '/',
    name: 'dashboard',
    component: () => import('../views/DashboardView.vue'),
    meta: { title: 'Dashboard' },
  },
  {
    path: '/produtos',
    name: 'produtos',
    component: () => import('../views/ProdutosView.vue'),
    meta: { title: 'Produtos' },
  },
  {
    path: '/produtos/novo',
    name: 'produto-novo',
    component: () => import('../views/ProdutoFormView.vue'),
    meta: { title: 'Novo produto' },
  },
  {
    path: '/produtos/:id/editar',
    name: 'produto-editar',
    component: () => import('../views/ProdutoFormView.vue'),
    meta: { title: 'Editar produto' },
  },
  {
    path: '/categorias',
    name: 'categorias',
    component: () => import('../views/CategoriasView.vue'),
    meta: { title: 'Categorias' },
  },
  {
    path: '/movimentacoes',
    name: 'movimentacoes',
    component: () => import('../views/MovimentacoesView.vue'),
    meta: { title: 'Movimentações' },
  },
];

const router = createRouter({
  history: createWebHistory(),
  routes,
});

// A proteção das rotas (router.beforeEach) faz parte da autenticação.

router.afterEach((to) => {
  document.title = to.meta.title ? `${to.meta.title} · Adega 24` : 'Adega 24';
});

export default router;