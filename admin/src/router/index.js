import Vue from 'vue'
import VueRouter from 'vue-router'
import store from '../store'

Vue.use(VueRouter)

const routes = [
  {
    path: '/login',
    name: 'Login',
    component: () => import('../views/Login.vue'),
    meta: { public: true }
  },
  {
    path: '/',
    component: () => import('../views/Layout.vue'),
    redirect: '/dashboard',
    children: [
      { path: 'dashboard', name: 'Dashboard', component: () => import('../views/Dashboard.vue') },
      { path: 'user', name: 'UserList', component: () => import('../views/user/UserList.vue') },
      { path: 'pet', name: 'PetList', component: () => import('../views/pet/PetList.vue') },
      { path: 'style', name: 'StyleList', component: () => import('../views/style/StyleList.vue') },
      { path: 'fabric', name: 'FabricList', component: () => import('../views/fabric/FabricList.vue') },
      { path: 'pattern', name: 'PatternList', component: () => import('../views/pattern/PatternList.vue') },
      { path: 'order', name: 'OrderList', component: () => import('../views/order/OrderList.vue') },
      { path: 'comment', name: 'CommentList', component: () => import('../views/comment/CommentList.vue') }
    ]
  }
]

const router = new VueRouter({
  mode: 'hash',
  routes
})

router.beforeEach((to, from, next) => {
  if (to.meta && to.meta.public) {
    next()
  } else if (!store.state.token) {
    next('/login')
  } else {
    next()
  }
})

export default router
