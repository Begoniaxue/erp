import { createRouter, createWebHistory, type RouteRecordRaw, type Router } from 'vue-router'
import { useUserStore } from '@/store'
import { generateRoutes } from './modules'
import asyncRoutes from './modules'

const whiteList: string[] = ['/login', '/reset-password', '/404', '/403', '/500']

const constantRoutes: RouteRecordRaw[] = [
  {
    path: '/login',
    name: 'Login',
    component: () => import('@/pages/login/index.vue'),
    meta: {
      title: '登录',
      hidden: true
    }
  },
  {
    path: '/reset-password',
    name: 'ResetPassword',
    component: () => import('@/pages/reset-password/index.vue'),
    meta: {
      title: '重置密码',
      hidden: true
    }
  },
  {
    path: '/404',
    name: '404',
    component: () => import('@/pages/error/404.vue'),
    meta: {
      title: '404',
      hidden: true
    }
  },
  {
    path: '/403',
    name: '403',
    component: () => import('@/pages/error/403.vue'),
    meta: {
      title: '403',
      hidden: true
    }
  },
  {
    path: '/500',
    name: '500',
    component: () => import('@/pages/error/500.vue'),
    meta: {
      title: '500',
      hidden: true
    }
  }
]

const router: Router = createRouter({
  history: createWebHistory(),
  routes: constantRoutes,
  scrollBehavior: () => ({ top: 0 })
})

let dynamicRoutesAdded = false

function addDynamicRoutes(menus: any[]): void {
  const routes = generateRoutes(menus)

  const layoutRoute: RouteRecordRaw = {
    path: '/',
    component: () => import('@/layouts/DefaultLayout.vue'),
    redirect: '/dashboard',
    children: [
      {
        path: 'dashboard',
        name: 'Dashboard',
        component: () => import('@/pages/dashboard/index.vue'),
        meta: {
          title: '首页',
          icon: 'HomeFilled',
          keepAlive: true
        }
      },
      ...routes
    ]
  }

  router.addRoute(layoutRoute)

  router.addRoute({
    path: '/:pathMatch(.*)*',
    redirect: '/404',
    meta: { hidden: true }
  })

  dynamicRoutesAdded = true
}

router.beforeEach(async (to, from, next) => {
  document.title = to.meta.title
    ? `${to.meta.title} - ${import.meta.env.VITE_APP_TITLE || 'ERP管理系统'}`
    : (import.meta.env.VITE_APP_TITLE as string) || 'ERP管理系统'

  const userStore = useUserStore()
  const hasToken = userStore.token

  if (hasToken) {
    if (to.path === '/login') {
      next({ path: '/' })
      return
    }

    try {
      if (!userStore.userInfo) {
        await userStore.getUserInfo()
      }

      if (!dynamicRoutesAdded || !userStore.asyncRoutesLoaded) {
        if (userStore.menus.length === 0) {
          await userStore.getMenus()
        }

        if (userStore.menus.length > 0) {
          addDynamicRoutes(userStore.menus)
        } else {
          const defaultMenus = asyncRoutes
          addDynamicRoutes(defaultMenus)
        }

        next({ ...to, replace: true })
        return
      }

      if (to.meta?.perms) {
        const perms = to.meta.perms as string | string[]
        const hasPerms =
          typeof perms === 'string'
            ? userStore.hasPermission(perms)
            : userStore.hasAnyPermission(perms)

        if (!hasPerms) {
          next('/403')
          return
        }
      }

      next()
    } catch (error) {
      console.error('Route guard error:', error)
      userStore.clearUserState()
      next(`/login?redirect=${to.fullPath}`)
    }
  } else {
    if (whiteList.includes(to.path)) {
      next()
    } else {
      next(`/login?redirect=${to.fullPath}`)
    }
  }
})

router.afterEach((to, from) => {})

export function resetRouter(): void {
  const newRouter = createRouter({
    history: createWebHistory(),
    routes: constantRoutes,
    scrollBehavior: () => ({ top: 0 })
  })
  ;(router as any).matcher = (newRouter as any).matcher
  dynamicRoutesAdded = false
}

export { constantRoutes, whiteList, addDynamicRoutes }

export default router
