import { defineStore } from 'pinia'
import { ref, computed } from 'vue'
import { getUserMenus } from '@/api/auth'
import { constantRoutes } from '@/router'
import type { RouteRecordRaw } from 'vue-router'

export interface MenuItem {
  id: number
  parent_id: number
  menu_name: string
  path: string | null
  component: string | null
  icon: string | null
  permission: string | null
  menu_type: number
  sort: number
  visible: number
  status: number
  children: MenuItem[]
}

export const usePermissionStore = defineStore('permission', () => {
  const menus = ref<MenuItem[]>([])
  const permissions = ref<string[]>([])
  const addedRoutes = ref<RouteRecordRaw[]>([])
  const isRoutesLoaded = ref(false)

  const menuRoutes = computed(() => {
    return buildRoutesFromMenus(menus.value)
  })

  function buildRoutesFromMenus(menuList: MenuItem[]): RouteRecordRaw[] {
    const routes: RouteRecordRaw[] = []

    for (const menu of menuList) {
      if (menu.menu_type === 1) {
        const children = buildRoutesFromMenus(menu.children || [])
        if (children.length > 0) {
          routes.push({
            path: menu.path || `/dir-${menu.id}`,
            name: `Dir${menu.id}`,
            meta: { title: menu.menu_name, icon: menu.icon, hidden: !menu.visible },
            redirect: children[0].path,
            children,
          })
        }
      } else if (menu.menu_type === 2) {
        const componentPath = menu.component
        routes.push({
          path: menu.path || `/page-${menu.id}`,
          name: menu.component || `Page${menu.id}`,
          component: () => import(/* @vite-ignore */ `@/views/${componentPath}.vue`).catch(() => import('@/views/error/404.vue')),
          meta: { title: menu.menu_name, icon: menu.icon, permission: menu.permission, hidden: !menu.visible },
        })
      }
    }

    return routes
  }

  async function loadMenusAndRoutes(): Promise<RouteRecordRaw[]> {
    try {
      const res: any = await getUserMenus()
      menus.value = res.data?.menus || []
      permissions.value = res.data?.permissions || []

      const dynamicRoutes = buildRoutesFromMenus(menus.value)

      const systemRoute: RouteRecordRaw = {
        path: '/system',
        name: 'SystemDir',
        meta: { title: '系统管理', icon: 'Setting' },
        redirect: '/system/role',
        children: [
          {
            path: 'role',
            name: 'SystemRole',
            component: () => import('@/views/system/role/index.vue'),
            meta: { title: '角色管理', icon: 'UserFilled', permission: 'system:role:list' },
          },
          {
            path: 'menu',
            name: 'SystemMenu',
            component: () => import('@/views/system/menu/index.vue'),
            meta: { title: '菜单管理', icon: 'Menu', permission: 'system:menu:list' },
          },
          {
            path: 'dept',
            name: 'SystemDept',
            component: () => import('@/views/system/dept/index.vue'),
            meta: { title: '部门管理', icon: 'OfficeBuilding', permission: 'system:dept:list' },
          },
          {
            path: 'employee',
            name: 'SystemEmployee',
            component: () => import('@/views/system/employee/index.vue'),
            meta: { title: '员工管理', icon: 'Avatar', permission: 'system:employee:list' },
          },
          {
            path: 'online',
            name: 'SystemOnline',
            component: () => import('@/views/system/online/index.vue'),
            meta: { title: '在线用户', icon: 'Monitor', permission: 'system:online:list' },
          },
        ],
      }

      const logRoute: RouteRecordRaw = {
        path: '/log',
        name: 'LogDir',
        meta: { title: '日志管理', icon: 'Document' },
        redirect: '/log/operation',
        children: [
          {
            path: 'operation',
            name: 'LogOperation',
            component: () => import('@/views/log/operation/index.vue'),
            meta: { title: '操作日志', icon: 'List', permission: 'log:operation:list' },
          },
          {
            path: 'login',
            name: 'LogLogin',
            component: () => import('@/views/log/login/index.vue'),
            meta: { title: '登录日志', icon: 'Key', permission: 'log:login:list' },
          },
        ],
      }

      const dashboardRoute: RouteRecordRaw = {
        path: '/dashboard',
        name: 'Dashboard',
        component: () => import('@/views/dashboard/index.vue'),
        meta: { title: '系统主页', icon: 'HomeFilled', affix: true },
      }

      addedRoutes.value = [dashboardRoute, systemRoute, logRoute]
      isRoutesLoaded.value = true
      return addedRoutes.value
    } catch {
      isRoutesLoaded.value = false
      return []
    }
  }

  function hasPermission(permission: string): boolean {
    return permissions.value.includes(permission)
  }

  function resetPermission(): void {
    menus.value = []
    permissions.value = []
    addedRoutes.value = []
    isRoutesLoaded.value = false
  }

  return {
    menus,
    permissions,
    addedRoutes,
    isRoutesLoaded,
    menuRoutes,
    loadMenusAndRoutes,
    hasPermission,
    resetPermission,
  }
})
