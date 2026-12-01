import { createRouter, createWebHistory } from 'vue-router'
import { useAuthStore } from '@/stores/auth'
import MainLayout from '@/layouts/MainLayout.vue'

const routes = [
  {
    path: '/login',
    name: 'Login',
    component: () => import('@/views/auth/Login.vue'),
    meta: { guest: true },
  },
  {
    path: '/',
    component: MainLayout,
    meta: { requiresAuth: true },
    children: [
      {
        path: '',
        redirect: '/dashboard',
      },
      // ============ DASHBOARD ============
      {
        path: 'dashboard',
        name: 'Dashboard',
        component: () => import('@/views/dashboard/Dashboard.vue'),
      },
      // ============ USUARIOS ============
      {
        path: 'users',
        name: 'Users',
        component: () => import('@/views/users/UsersList.vue'),
      },
      {
        path: 'users/create',
        name: 'UserCreate',
        component: () => import('@/views/users/UserForm.vue'),
      },
      {
        path: 'users/:id',
        name: 'UserDetail',
        component: () => import('@/views/users/UserDetail.vue'),
      },
      {
        path: 'users/:id/edit',
        name: 'UserEdit',
        component: () => import('@/views/users/UserForm.vue'),
      },
      // ============ RESTAURANTES ============
      {
        path: 'restaurants',
        name: 'Restaurants',
        component: () => import('@/views/restaurants/RestaurantsList.vue'),
      },
      {
        path: 'restaurants/:id',
        name: 'RestaurantDetail',
        component: () => import('@/views/restaurants/RestaurantDetail.vue'),
      },
      // ============ REPARTIDORES ============
      {
        path: 'deliveries',
        name: 'Deliveries',
        component: () => import('@/views/deliveries/DeliveriesList.vue'),
      },
      {
        path: 'deliveries/:id',
        name: 'DeliveryDetail',
        component: () => import('@/views/deliveries/DeliveryDetail.vue'),
      },
      // ============ PEDIDOS ============
      {
        path: 'orders',
        name: 'Orders',
        component: () => import('@/views/orders/OrdersList.vue'),
      },
      {
        path: 'orders/:id',
        name: 'OrderDetail',
        component: () => import('@/views/orders/OrderDetail.vue'),
      },
      {
        path: 'orders/:id/edit',
        name: 'OrderEdit',
        component: () => import('@/views/orders/OrderEdit.vue'),
      },
      // ============ PRODUCTOS ============
      {
        path: 'products',
        name: 'Products',
        component: () => import('@/views/products/ProductsList.vue'),
      },
      {
        path: 'products/categories',
        name: 'Categories',
        component: () => import('@/views/products/CategoriesList.vue'),
      },
      {
        path: 'products/:id',
        name: 'ProductDetail',
        component: () => import('@/views/products/ProductDetail.vue'),
      },
      {
        path: 'products/:id/edit',
        name: 'ProductEdit',
        component: () => import('@/views/products/ProductForm.vue'),
      },
      {
        path: 'products/create',
        name: 'ProductCreate',
        component: () => import('@/views/products/ProductForm.vue'),
      },
      // ============ NOTIFICACIONES ============
      {
        path: 'notifications',
        name: 'Notifications',
        component: () => import('@/views/notifications/NotificationsList.vue'),
      },
      // ============ NOTIFICACIONES PUSH ============
      {
        path: 'push-notifications',
        name: 'PushNotifications',
        component: () => import('@/views/notifications/PushNotifications.vue'),
      },
      {
        path: 'notifications/:id',
        name: 'NotificationDetail',
        component: () => import('@/views/notifications/NotificationDetail.vue'),
      },
      // ============ ASIGNACIÓN DE REPARTIDORES ============
      {
        path: 'delivery/assign',
        name: 'DeliveryAssign',
        component: () => import('@/views/delivery/DeliveryAssignment.vue'),
      },
      // ============ REPORTES ============
      {
        path: 'reports',
        name: 'Reports',
        component: () => import('@/views/reports/Reports.vue'),
      },

      // En el array de children de MainLayout:

      // ============ CHAT ============
      {
        path: 'chat',
        name: 'ConversationsList',
        component: () => import('@/views/chat/ConversationsList.vue'),
      },
      {
        path: 'chat/support',
        name: 'SupportDashboard',
        component: () => import('@/views/chat/SupportDashboard.vue'),
      },
      {
        path: 'chat/support/:id',
        name: 'SupportRequestDetail',
        component: () => import('@/views/chat/SupportRequestDetail.vue'),
      },
      {
        path: 'chat/:id',
        name: 'ChatWindow',
        component: () => import('@/views/chat/ChatWindow.vue'),
      },
      {
        path: 'profile',
        name: 'Profile',
        component: () => import('@/views/profile/Profile.vue'),
      },
      {
        path: 'settings',
        name: 'Settings',
        component: () => import('@/views/settings/Settings.vue'),
      },
      {
        path: 'help',
        name: 'Help',
        component: () => import('@/views/help/Help.vue'),
      },
    ],
  },
]

const router = createRouter({
  history: createWebHistory(import.meta.env.BASE_URL),
  routes,
})

router.beforeEach(async (to, from, next) => {
  const authStore = useAuthStore()
  const requiresAuth = to.meta.requiresAuth || to.matched.some(record => record.meta.requiresAuth)
  const isGuest = to.meta.guest

  if (requiresAuth) {
    if (!authStore.isAuthenticated) {
      return next('/login')
    }
    if (!authStore.user) {
      await authStore.loadProfile()
    }
    if (!authStore.isAdmin) {
      return next('/login')
    }
    return next()
  }

  if (isGuest && authStore.isAuthenticated) {
    if (authStore.isAdmin) {
      return next('/dashboard')
    }
    return next('/login')
  }

  next()
})

export default router