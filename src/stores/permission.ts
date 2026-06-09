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
        redirect: '/dashboard/index',
        meta: { title: '数据看板', icon: 'HomeFilled' },
        children: [
          {
            path: 'index',
            name: 'DashboardIndex',
            component: () => import('@/views/dashboard/index.vue'),
            meta: { title: '系统主页', icon: 'HomeFilled', affix: true },
          },
          {
            path: 'bigscreen',
            name: 'DashboardBigScreen',
            component: () => import('@/views/dashboard/bigscreen/index.vue'),
            meta: { title: '数据大屏', icon: 'DataLine', permission: 'dashboard:bigscreen:view' },
          },
        ],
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

      const inventoryRoute: RouteRecordRaw = {
        path: '/inventory',
        name: 'InventoryDir',
        meta: { title: '库存管理', icon: 'Goods' },
        redirect: '/inventory/warehouse',
        children: [
          {
            path: 'warehouse',
            name: 'InventoryWarehouse',
            component: () => import('@/views/inventory/warehouse/index.vue'),
            meta: { title: '仓库管理', icon: 'OfficeBuilding', permission: 'inventory:warehouse:list' },
          },
          {
            path: 'location',
            name: 'InventoryLocation',
            component: () => import('@/views/inventory/location/index.vue'),
            meta: { title: '库位设置', icon: 'Grid', permission: 'inventory:location:list' },
          },
          {
            path: 'category',
            name: 'InventoryCategory',
            component: () => import('@/views/inventory/category/index.vue'),
            meta: { title: '物料分类', icon: 'Folder', permission: 'inventory:category:list' },
          },
          {
            path: 'material',
            name: 'InventoryMaterial',
            component: () => import('@/views/inventory/material/index.vue'),
            meta: { title: '物料档案', icon: 'Goods', permission: 'inventory:material:list' },
          },
          {
            path: 'stock-in',
            name: 'InventoryStockIn',
            component: () => import('@/views/inventory/stock-in/index.vue'),
            meta: { title: '入库管理', icon: 'Download', permission: 'inventory:stockIn:list' },
          },
          {
            path: 'stock-out',
            name: 'InventoryStockOut',
            component: () => import('@/views/inventory/stock-out/index.vue'),
            meta: { title: '出库管理', icon: 'Upload', permission: 'inventory:stockOut:list' },
          },
          {
            path: 'transfer',
            name: 'InventoryTransfer',
            component: () => import('@/views/inventory/transfer/index.vue'),
            meta: { title: '调拨管理', icon: 'SwitchButton', permission: 'inventory:transfer:list' },
          },
          {
            path: 'stocktake',
            name: 'InventoryStocktake',
            component: () => import('@/views/inventory/stocktake/index.vue'),
            meta: { title: '盘点管理', icon: 'Tickets', permission: 'inventory:stocktake:list' },
          },
          {
            path: 'adjustment',
            name: 'InventoryAdjustment',
            component: () => import('@/views/inventory/adjustment/index.vue'),
            meta: { title: '库存调整', icon: 'Operation', permission: 'inventory:adjustment:list' },
          },
          {
            path: 'scrap',
            name: 'InventoryScrap',
            component: () => import('@/views/inventory/scrap/index.vue'),
            meta: { title: '报废管理', icon: 'Delete', permission: 'inventory:scrap:list' },
          },
          {
            path: 'stock',
            name: 'InventoryStock',
            component: () => import('@/views/inventory/stock/index.vue'),
            meta: { title: '实时库存', icon: 'DataLine', permission: 'inventory:stock:list' },
          },
          {
            path: 'warning',
            name: 'InventoryWarning',
            component: () => import('@/views/inventory/warning/index.vue'),
            meta: { title: '库存预警', icon: 'Warning', permission: 'inventory:warning:view' },
          },
          {
            path: 'ledger',
            name: 'InventoryLedger',
            component: () => import('@/views/inventory/ledger/index.vue'),
            meta: { title: '库存台账', icon: 'Document', permission: 'inventory:ledger:list' },
          },
        ],
      }

      const manufacturingRoute: RouteRecordRaw = {
        path: '/manufacturing',
        name: 'ManufacturingDir',
        meta: { title: '生产制造', icon: 'Tools' },
        redirect: '/manufacturing/workcenter',
        children: [
          {
            path: 'workcenter',
            name: 'ManufacturingWorkcenter',
            component: () => import('@/views/manufacturing/workcenter/index.vue'),
            meta: { title: '工作中心', icon: 'OfficeBuilding', permission: 'mrp:workcenter:list' },
          },
          {
            path: 'process',
            name: 'ManufacturingProcess',
            component: () => import('@/views/manufacturing/process/index.vue'),
            meta: { title: '工序管理', icon: 'List', permission: 'mrp:process:list' },
          },
          {
            path: 'bom',
            name: 'ManufacturingBom',
            component: () => import('@/views/manufacturing/bom/index.vue'),
            meta: { title: 'BOM管理', icon: 'Files', permission: 'mrp:bom:list' },
          },
          {
            path: 'plan',
            name: 'ManufacturingPlan',
            component: () => import('@/views/manufacturing/plan/index.vue'),
            meta: { title: '生产计划', icon: 'Calendar', permission: 'mrp:plan:list' },
          },
          {
            path: 'work-order',
            name: 'ManufacturingWorkOrder',
            component: () => import('@/views/manufacturing/work-order/index.vue'),
            meta: { title: '生产工单', icon: 'Tickets', permission: 'mrp:workOrder:list' },
          },
          {
            path: 'picking',
            name: 'ManufacturingPicking',
            component: () => import('@/views/manufacturing/picking/index.vue'),
            meta: { title: '领料管理', icon: 'Box', permission: 'mrp:picking:list' },
          },
          {
            path: 'progress',
            name: 'ManufacturingProgress',
            component: () => import('@/views/manufacturing/progress/index.vue'),
            meta: { title: '生产进度', icon: 'TrendCharts', permission: 'mrp:progress:view' },
          },
          {
            path: 'labor-hour',
            name: 'ManufacturingLaborHour',
            component: () => import('@/views/manufacturing/labor-hour/index.vue'),
            meta: { title: '工时记录', icon: 'Clock', permission: 'mrp:laborHour:list' },
          },
          {
            path: 'loss-statistics',
            name: 'ManufacturingLossStatistics',
            component: () => import('@/views/manufacturing/loss-statistics/index.vue'),
            meta: { title: '损耗统计', icon: 'DataAnalysis', permission: 'mrp:loss:view' },
          },
        ],
      }

      const financeRoute: RouteRecordRaw = {
        path: '/finance',
        name: 'FinanceDir',
        meta: { title: '财务管理', icon: 'Money' },
        redirect: '/finance/receivable',
        children: [
          {
            path: 'receivable',
            name: 'FinanceReceivable',
            component: () => import('@/views/finance/receivable/index.vue'),
            meta: { title: '应收账款', icon: 'TopRight', permission: 'finance:receivable:list' },
          },
          {
            path: 'payable',
            name: 'FinancePayable',
            component: () => import('@/views/finance/payable/index.vue'),
            meta: { title: '应付账款', icon: 'TopLeft', permission: 'finance:payable:list' },
          },
          {
            path: 'payment',
            name: 'FinancePayment',
            component: () => import('@/views/finance/payment/index.vue'),
            meta: { title: '收付款登记', icon: 'Wallet', permission: 'finance:payment:list' },
          },
          {
            path: 'expense',
            name: 'FinanceExpense',
            component: () => import('@/views/finance/expense/index.vue'),
            meta: { title: '费用报销', icon: 'Tickets', permission: 'finance:expense:list' },
          },
          {
            path: 'daily-expense',
            name: 'FinanceDailyExpense',
            component: () => import('@/views/finance/daily-expense/index.vue'),
            meta: { title: '日常支出', icon: 'Money', permission: 'finance:dailyExpense:list' },
          },
          {
            path: 'voucher',
            name: 'FinanceVoucher',
            component: () => import('@/views/finance/voucher/index.vue'),
            meta: { title: '财务凭证', icon: 'Document', permission: 'finance:voucher:list' },
          },
          {
            path: 'report',
            name: 'FinanceReport',
            component: () => import('@/views/finance/report/index.vue'),
            meta: { title: '财务报表', icon: 'DataAnalysis', permission: 'finance:report:view' },
          },
          {
            path: 'ledger',
            name: 'FinanceLedger',
            component: () => import('@/views/finance/ledger/index.vue'),
            meta: { title: '收支明细', icon: 'List', permission: 'finance:ledger:view' },
          },
          {
            path: 'profit',
            name: 'FinanceProfit',
            component: () => import('@/views/finance/profit/index.vue'),
            meta: { title: '利润统计', icon: 'TrendCharts', permission: 'finance:profit:view' },
          },
        ],
      }

      const hrRoute: RouteRecordRaw = {
        path: '/hr',
        name: 'HrDir',
        meta: { title: '人事行政管理', icon: 'UserFilled' },
        redirect: '/hr/employee-profile',
        children: [
          {
            path: 'employee-profile',
            name: 'HrEmployeeProfile',
            component: () => import('@/views/hr/employee-profile/index.vue'),
            meta: { title: '员工档案', icon: 'Avatar', permission: 'hr:employee:list' },
          },
          {
            path: 'position',
            name: 'HrPosition',
            component: () => import('@/views/hr/position/index.vue'),
            meta: { title: '岗位管理', icon: 'Medal', permission: 'hr:position:list' },
          },
          {
            path: 'position-level',
            name: 'HrPositionLevel',
            component: () => import('@/views/hr/position-level/index.vue'),
            meta: { title: '职级管理', icon: 'Rank', permission: 'hr:positionLevel:list' },
          },
          {
            path: 'contract',
            name: 'HrContract',
            component: () => import('@/views/hr/contract/index.vue'),
            meta: { title: '合同管理', icon: 'Document', permission: 'hr:contract:list' },
          },
          {
            path: 'attendance',
            name: 'HrAttendance',
            component: () => import('@/views/hr/attendance/index.vue'),
            meta: { title: '考勤对接', icon: 'Clock', permission: 'hr:attendance:view' },
          },
          {
            path: 'approval-flow',
            name: 'HrApprovalFlow',
            component: () => import('@/views/hr/approval-flow/index.vue'),
            meta: { title: '审批流程', icon: 'Management', permission: 'hr:approvalFlow:list' },
          },
          {
            path: 'leave-request',
            name: 'HrLeaveRequest',
            component: () => import('@/views/hr/leave-request/index.vue'),
            meta: { title: '请假申请', icon: 'Calendar', permission: 'hr:leaveRequest:list' },
          },
          {
            path: 'my-approval',
            name: 'HrMyApproval',
            component: () => import('@/views/hr/my-approval/index.vue'),
            meta: { title: '我的审批', icon: 'Check', permission: 'hr:myApproval:list' },
          },
        ],
      }

      addedRoutes.value = [dashboardRoute, purchaseRoute, salesRoute, inventoryRoute, manufacturingRoute, financeRoute, hrRoute, systemRoute, logRoute]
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
