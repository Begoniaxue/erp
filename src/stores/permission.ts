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

      const dashboardRoute: RouteRecordRaw = {
        path: '/dashboard',
        name: 'Dashboard',
        component: () => import('@/views/dashboard/index.vue'),
        meta: { title: '系统主页', icon: 'HomeFilled', affix: true },
      }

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

      const purchaseRoute: RouteRecordRaw = {
        path: '/purchase',
        name: 'PurchaseDir',
        meta: { title: '采购管理', icon: 'ShoppingCart' },
        redirect: '/purchase/supplier',
        children: [
          {
            path: 'supplier',
            name: 'PurchaseSupplier',
            component: () => import('@/views/purchase/supplier/index.vue'),
            meta: { title: '供应商档案', icon: 'OfficeBuilding', permission: 'purchase:supplier:list' },
          },
          {
            path: 'product',
            name: 'PurchaseProduct',
            component: () => import('@/views/purchase/product/index.vue'),
            meta: { title: '产品管理', icon: 'Box', permission: 'purchase:product:list' },
          },
          {
            path: 'purchase-request',
            name: 'PurchaseRequest',
            component: () => import('@/views/purchase/purchase-request/index.vue'),
            meta: { title: '采购申请', icon: 'Document', permission: 'purchase:request:list' },
          },
          {
            path: 'order',
            name: 'PurchaseOrder',
            component: () => import('@/views/purchase/order/index.vue'),
            meta: { title: '采购订单', icon: 'List', permission: 'purchase:order:list' },
          },
          {
            path: 'receipt',
            name: 'PurchaseReceipt',
            component: () => import('@/views/purchase/receipt/index.vue'),
            meta: { title: '入库单', icon: 'Download', permission: 'purchase:receipt:list' },
          },
          {
            path: 'return',
            name: 'PurchaseReturn',
            component: () => import('@/views/purchase/return/index.vue'),
            meta: { title: '退货单', icon: 'Upload', permission: 'purchase:return:list' },
          },
          {
            path: 'settlement',
            name: 'PurchaseSettlement',
            component: () => import('@/views/purchase/settlement/index.vue'),
            meta: { title: '往来对账', icon: 'Money', permission: 'purchase:settlement:list' },
          },
        ],
      }

      const salesRoute: RouteRecordRaw = {
        path: '/sales',
        name: 'SalesDir',
        meta: { title: '销售管理', icon: 'Suitcase' },
        redirect: '/sales/customer',
        children: [
          {
            path: 'customer',
            name: 'SalesCustomer',
            component: () => import('@/views/sales/customer/index.vue'),
            meta: { title: '客户档案', icon: 'User', permission: 'sales:customer:list' },
          },
          {
            path: 'region',
            name: 'SalesRegion',
            component: () => import('@/views/sales/region/index.vue'),
            meta: { title: '区域管理', icon: 'Location', permission: 'sales:region:list' },
          },
          {
            path: 'product',
            name: 'SalesProduct',
            component: () => import('@/views/sales/product/index.vue'),
            meta: { title: '产品管理', icon: 'Goods', permission: 'sales:product:list' },
          },
          {
            path: 'quote',
            name: 'SalesQuote',
            component: () => import('@/views/sales/quote/index.vue'),
            meta: { title: '报价单', icon: 'Tickets', permission: 'sales:quote:list' },
          },
          {
            path: 'order',
            name: 'SalesOrder',
            component: () => import('@/views/sales/order/index.vue'),
            meta: { title: '销售订单', icon: 'DocumentCopy', permission: 'sales:order:list' },
          },
          {
            path: 'delivery',
            name: 'SalesDelivery',
            component: () => import('@/views/sales/delivery/index.vue'),
            meta: { title: '发货单', icon: 'Van', permission: 'sales:delivery:list' },
          },
          {
            path: 'return',
            name: 'SalesReturn',
            component: () => import('@/views/sales/return/index.vue'),
            meta: { title: '退货单', icon: 'RefreshRight', permission: 'sales:return:list' },
          },
          {
            path: 'receipt',
            name: 'SalesReceipt',
            component: () => import('@/views/sales/receipt/index.vue'),
            meta: { title: '收款单', icon: 'Wallet', permission: 'sales:receipt:list' },
          },
          {
            path: 'statistics',
            name: 'SalesStatistics',
            component: () => import('@/views/sales/statistics/index.vue'),
            meta: { title: '业绩统计', icon: 'DataLine', permission: 'sales:statistics:view' },
          },
        ],
      }

      addedRoutes.value = [dashboardRoute, purchaseRoute, salesRoute, systemRoute, logRoute]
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
