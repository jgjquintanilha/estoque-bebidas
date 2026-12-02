import { createRouter, createWebHistory } from 'vue-router';

const routes = [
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

// TODO (futuro): route guards para Firebase Auth (ex.: exigir login em
// todas as rotas exceto /login).
// router.beforeEach((to, _from, next) => { ... });

router.afterEach((to) => {
  document.title = to.meta.title ? `${to.meta.title} · Estoque de Bebidas` : 'Estoque de Bebidas';
});

export default router;