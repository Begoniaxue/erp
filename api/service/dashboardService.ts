import * as dashboardRepo from '../repository/dashboardRepo.js'
import ExcelJS from 'exceljs'

export async function getDashboardData(filters: any = {}) {
  const [
    stats,
    salesTrend,
    topProducts,
    inventoryByCategory,
    salesByEmployee,
    productionEfficiency,
    monthlyComparison,
    lowStockItems
  ] = await Promise.all([
    dashboardRepo.getDashboardStats(filters),
    dashboardRepo.getSalesTrend(filters),
    dashboardRepo.getTopSellingProducts(filters),
    dashboardRepo.getInventoryByCategory(filters),
    dashboardRepo.getSalesByEmployee(filters),
    dashboardRepo.getProductionEfficiency(filters),
    dashboardRepo.getMonthlyComparison(filters),
    dashboardRepo.getLowStockItems()
  ])

  return {
    stats,
    salesTrend,
    topProducts,
    inventoryByCategory,
    salesByEmployee,
    productionEfficiency,
    monthlyComparison,
    lowStockItems
  }
}

export async function getReportData(reportType: string, filters: any = {}) {
  switch (reportType) {
    case 'purchase':
      return dashboardRepo.getPurchaseReport(filters)
    case 'sales':
      return dashboardRepo.getSalesReport(filters)
    case 'inventory':
      return dashboardRepo.getInventoryReport(filters)
    case 'production':
      return dashboardRepo.getProductionReport(filters)
    case 'finance':
      return dashboardRepo.getFinanceReport(filters)
    default:
      throw new Error('不支持的报表类型')
  }
}

export async function exportToExcel(reportType: string, data: any[], filters: any = {}) {
  const workbook = new ExcelJS.Workbook()
  const sheet = workbook.addWorksheet(getReportTitle(reportType))

  const columns = getReportColumns(reportType)
  sheet.columns = columns

  data.forEach(row => {
    const formattedRow: any = {}
    columns.forEach(col => {
      if (col.key) {
        formattedRow[col.key] = row[col.key]
      }
    })
    sheet.addRow(formattedRow)
  })

  sheet.getRow(1).font = { bold: true, size: 12 }
  sheet.getRow(1).fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: 'FFE8F4FD' } }

  columns.forEach((col, index) => {
    sheet.getColumn(index + 1).width = col.width || 15
  })

  const filterInfo = getFilterInfo(filters)
  if (filterInfo) {
    sheet.addRow([])
    sheet.addRow(['筛选条件:'])
    Object.entries(filterInfo).forEach(([key, value]) => {
      sheet.addRow([key, value])
    })
  }

  const buffer = await workbook.xlsx.writeBuffer()
  return buffer
}

function getReportTitle(reportType: string): string {
  const titles: Record<string, string> = {
    purchase: '采购报表',
    sales: '销售报表',
    inventory: '库存报表',
    production: '生产报表',
    finance: '财务收支报表'
  }
  return titles[reportType] || '报表'
}

function getReportColumns(reportType: string): any[] {
  const columns: Record<string, any[]> = {
    purchase: [
      { header: '订单编号', key: 'order_no', width: 20 },
      { header: '订单标题', key: 'title', width: 30 },
      { header: '供应商', key: 'supplier_name', width: 20 },
      { header: '订单日期', key: 'order_date', width: 15 },
      { header: '订单金额', key: 'total_amount', width: 15 },
      { header: '状态', key: 'status_name', width: 12 }
    ],
    sales: [
      { header: '订单编号', key: 'order_no', width: 20 },
      { header: '订单标题', key: 'title', width: 30 },
      { header: '客户名称', key: 'customer_name', width: 20 },
      { header: '销售员', key: 'salesman_name', width: 15 },
      { header: '订单日期', key: 'order_date', width: 15 },
      { header: '订单金额', key: 'total_amount', width: 15 },
      { header: '状态', key: 'status_name', width: 12 }
    ],
    inventory: [
      { header: '物料编码', key: 'material_code', width: 15 },
      { header: '物料名称', key: 'material_name', width: 25 },
      { header: '规格型号', key: 'specification', width: 20 },
      { header: '单位', key: 'unit', width: 8 },
      { header: '仓库', key: 'warehouse_name', width: 15 },
      { header: '库位', key: 'location_name', width: 15 },
      { header: '库存数量', key: 'quantity', width: 12 },
      { header: '可用数量', key: 'available_quantity', width: 12 },
      { header: '单位成本', key: 'unit_cost', width: 12 },
      { header: '总成本', key: 'total_cost', width: 15 }
    ],
    production: [
      { header: '工单号', key: 'work_order_no', width: 20 },
      { header: '产品名称', key: 'product_name', width: 25 },
      { header: '规格型号', key: 'specification', width: 20 },
      { header: '计划数量', key: 'plan_quantity', width: 12 },
      { header: '实际数量', key: 'actual_quantity', width: 12 },
      { header: '合格数量', key: 'good_quantity', width: 12 },
      { header: '不良数量', key: 'bad_quantity', width: 12 },
      { header: '工作中心', key: 'workcenter_name', width: 15 },
      { header: '开始日期', key: 'start_date', width: 15 },
      { header: '状态', key: 'status_name', width: 12 }
    ],
    finance: [
      { header: '单据编号', key: 'payment_no', width: 20 },
      { header: '类型', key: 'type_name', width: 10 },
      { header: '往来单位', key: 'partner_name', width: 20 },
      { header: '关联单号', key: 'related_no', width: 20 },
      { header: '金额', key: 'amount', width: 15 },
      { header: '支付方式', key: 'payment_method', width: 15 },
      { header: '日期', key: 'payment_date', width: 15 },
      { header: '审核状态', key: 'audited_name', width: 10 }
    ]
  }
  return columns[reportType] || []
}

function getFilterInfo(filters: any): any {
  const info: any = {}
  if (filters.startDate && filters.endDate) {
    info['时间范围'] = `${filters.startDate} 至 ${filters.endDate}`
  }
  if (filters.deptId) {
    info['部门'] = filters.deptId
  }
  if (filters.productId) {
    info['产品'] = filters.productId
  }
  if (filters.employeeId) {
    info['员工'] = filters.employeeId
  }
  return Object.keys(info).length > 0 ? info : null
}

export async function getTodoAlerts(filters: any = {}) {
  return dashboardRepo.getTodoAlerts(filters)
}

export async function refreshAlerts() {
  await dashboardRepo.generateTodoAlerts()
  return { success: true, message: '预警刷新成功' }
}

export async function handleAlert(id: number, status: number, handledBy?: number, handledRemark?: string) {
  return dashboardRepo.updateAlertStatus(id, status, handledBy, handledRemark)
}

export async function getReportTemplates(templateType?: string, createdBy?: number) {
  return dashboardRepo.getReportTemplates(templateType, createdBy)
}

export async function createReportTemplate(data: any) {
  return dashboardRepo.createReportTemplate(data)
}

export async function updateReportTemplate(id: number, data: any) {
  return dashboardRepo.updateReportTemplate(id, data)
}

export async function deleteReportTemplate(id: number) {
  return dashboardRepo.deleteReportTemplate(id)
}

export async function getQueryConditions(reportType: string, createdBy?: number) {
  return dashboardRepo.getQueryConditions(reportType, createdBy)
}

export async function saveQueryCondition(data: any) {
  return dashboardRepo.createQueryCondition(data)
}

export async function deleteQueryCondition(id: number) {
  return dashboardRepo.deleteQueryCondition(id)
}
