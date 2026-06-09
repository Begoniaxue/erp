import request from '@/utils/request'

export interface DashboardFilters {
  startDate?: string
  endDate?: string
  deptId?: number | string
  productId?: number | string
  employeeId?: number | string
  year?: number
}

export function getDashboardStats(filters?: DashboardFilters) {
  return request({
    url: '/api/dashboard/stats',
    method: 'get',
    params: filters
  })
}

export function getReportData(type: string, filters?: DashboardFilters) {
  return request({
    url: `/api/dashboard/report/${type}`,
    method: 'get',
    params: filters
  })
}

export function exportToExcel(type: string, filters?: DashboardFilters) {
  return request({
    url: `/api/dashboard/export/${type}`,
    method: 'get',
    params: filters,
    responseType: 'blob'
  })
}

export function exportToPDF(type: string, filters?: DashboardFilters, htmlContent?: string) {
  return request({
    url: '/api/dashboard/export/pdf',
    method: 'post',
    data: { type, filters, htmlContent }
  })
}

export function getAlerts(filters?: any) {
  return request({
    url: '/api/dashboard/alerts',
    method: 'get',
    params: filters
  })
}

export function refreshAlerts() {
  return request({
    url: '/api/dashboard/alerts/refresh',
    method: 'post'
  })
}

export function handleAlert(id: number, status: number, handledBy?: number, handledRemark?: string) {
  return request({
    url: `/api/dashboard/alerts/${id}`,
    method: 'put',
    data: { status, handledBy, handledRemark }
  })
}

export function getReportTemplates(templateType?: string, createdBy?: number) {
  return request({
    url: '/api/dashboard/templates',
    method: 'get',
    params: { templateType, createdBy }
  })
}

export function createReportTemplate(data: any) {
  return request({
    url: '/api/dashboard/templates',
    method: 'post',
    data
  })
}

export function updateReportTemplate(id: number, data: any) {
  return request({
    url: `/api/dashboard/templates/${id}`,
    method: 'put',
    data
  })
}

export function deleteReportTemplate(id: number) {
  return request({
    url: `/api/dashboard/templates/${id}`,
    method: 'delete'
  })
}

export function getQueryConditions(reportType: string, createdBy?: number) {
  return request({
    url: `/api/dashboard/query-conditions/${reportType}`,
    method: 'get',
    params: { createdBy }
  })
}

export function saveQueryCondition(data: any) {
  return request({
    url: '/api/dashboard/query-conditions',
    method: 'post',
    data
  })
}

export function deleteQueryCondition(id: number) {
  return request({
    url: `/api/dashboard/query-conditions/${id}`,
    method: 'delete'
  })
}

export function getSalesTrend(filters?: DashboardFilters) {
  return request({
    url: '/api/dashboard/sales-trend',
    method: 'get',
    params: filters
  })
}

export function getTopProducts(filters?: DashboardFilters) {
  return request({
    url: '/api/dashboard/top-products',
    method: 'get',
    params: filters
  })
}

export function getInventoryByCategory() {
  return request({
    url: '/api/dashboard/inventory-by-category',
    method: 'get'
  })
}

export function getSalesByEmployee(filters?: DashboardFilters) {
  return request({
    url: '/api/dashboard/sales-by-employee',
    method: 'get',
    params: filters
  })
}

export function getProductionEfficiency(filters?: DashboardFilters) {
  return request({
    url: '/api/dashboard/production-efficiency',
    method: 'get',
    params: filters
  })
}

export function getMonthlyComparison(filters?: DashboardFilters) {
  return request({
    url: '/api/dashboard/monthly-comparison',
    method: 'get',
    params: filters
  })
}

export function getLowStockItems() {
  return request({
    url: '/api/dashboard/low-stock',
    method: 'get'
  })
}
