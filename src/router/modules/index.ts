import type { RouteRecordRaw } from 'vue-router'
import type { MenuTreeItem } from '@shared/types'

const modules: Record<string, any> = import.meta.glob('./*.ts', { eager: true })

const asyncRoutes: RouteRecordRaw[] = []

Object.keys(modules).forEach((key) => {
  if (key === './index.ts') return
  const module = modules[key]
  if (module.default) {
    asyncRoutes.push(...(module.default as RouteRecordRaw[]))
  }
})

export const loadView = (viewPath: string | undefined): any => {
  if (!viewPath) return () => import('@/pages/error/404.vue')

  const modules = import.meta.glob('/src/pages/**/*.vue')
  const fullPath = `/src/pages/${viewPath}.vue`

  if (modules[fullPath]) {
    return modules[fullPath]
  }

  const indexPath = `/src/pages/${viewPath}/index.vue`
  if (modules[indexPath]) {
    return modules[indexPath]
  }

  console.warn(`View not found: ${viewPath}`)
  return () => import('@/pages/error/404.vue')
}

export function generateRoutes(menus: MenuTreeItem[]): RouteRecordRaw[] {
  const routes: RouteRecordRaw[] = []

  menus.forEach((menu) => {
    const route = transformMenuToRoute(menu)
    if (route) {
      routes.push(route)
    }
  })

  return routes
}

function transformMenuToRoute(menu: MenuTreeItem): RouteRecordRaw | null {
  if (menu.type === 3) {
    return null
  }

  const route: RouteRecordRaw = {
    path: menu.path || `/${menu.id}`,
    name: menu.name,
    component: loadView(menu.component),
    meta: {
      title: menu.name,
      icon: menu.icon,
      perms: menu.perms,
      hidden: menu.visible === 0,
      alwaysShow: menu.alwaysShow === 1,
      keepAlive: menu.keepAlive === 1
    },
    children: []
  }

  if (menu.redirect) {
    route.redirect = menu.redirect
  }

  if (menu.children && menu.children.length > 0) {
    const children = menu.children
      .map((child) => transformMenuToRoute(child))
      .filter((child): child is RouteRecordRaw => child !== null)
    route.children = children
  }

  return route
}

export default asyncRoutes
