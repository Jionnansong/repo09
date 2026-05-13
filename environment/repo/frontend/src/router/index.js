import { createRouter, createWebHistory } from 'vue-router';
import { useAuthStore } from '../stores/auth';

// Define layout and lazy-load pages
import MainLayout from '../components/MainLayout.vue';

const routes = [
  {
    path: '/login',
    name: 'Login',
    component: () => import('../views/Login.vue'),
    meta: { requiresAuth: false }
  },
  {
    path: '/',
    component: MainLayout,
    redirect: '/dashboard',
    children: [
      {
        path: 'dashboard',
        name: 'Dashboard',
        component: () => import('../views/Dashboard.vue'),
        meta: { requiresAuth: true, title: '数据面板' }
      },
      {
        path: 'orders',
        name: 'Orders',
        component: () => import('../views/Orders.vue'),
        meta: { requiresAuth: true, title: '订单管理' }
      },
      {
        path: 'shops',
        name: 'Shops',
        component: () => import('../views/Shops.vue'),
        meta: { requiresAuth: true, title: '店铺管理' }
      },
      {
        path: 'accounts',
        name: 'Accounts',
        component: () => import('../views/Accounts.vue'),
        meta: { requiresAuth: true, requiresAdmin: true, title: '账号管理' }
      },
      {
        path: 'settings',
        name: 'Settings',
        component: () => import('../views/Settings.vue'),
        meta: { requiresAuth: true, title: '系统设置' }
      }
    ]
  },
  {
    path: '/:pathMatch(.*)*',
    redirect: '/'
  }
];

const router = createRouter({
  history: createWebHistory(),
  routes
});

// Navigation Guards
router.beforeEach(async (to, from, next) => {
  const authStore = useAuthStore();
  
  // Set page title
  if (to.meta.title) {
    document.title = `${to.meta.title} - 闪配侠智能外卖配送系统`;
  }

  // Auth checks
  if (to.meta.requiresAuth && !authStore.isLoggedIn) {
    next('/login');
  } else if (to.name === 'Login' && authStore.isLoggedIn) {
    next('/');
  } else if (to.meta.requiresAdmin && !authStore.isAdmin) {
    // If not admin, redirect to dashboard with warning
    next('/dashboard');
  } else {
    next();
  }
});

export default router;
export { router };
