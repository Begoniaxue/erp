import request from '@/utils/request'

export function getCustomerCategoryList() {
  return request({
    url: '/api/sales/customer-categories',
    method: 'get'
  })
}

export function createCustomerCategory(data: any) {
  return request({
    url: '/api/sales/customer-categories',
    method: 'post',
    data
  })
}

export function updateCustomerCategory(id: number, data: any) {
  return request({
    url: `/api/sales/customer-categories/${id}`,
    method: 'put',
    data
  })
}

export function deleteCustomerCategory(id: number) {
  return request({
    url: `/api/sales/customer-categories/${id}`,
    method: 'delete'
  })
}

export function getRegionList() {
  return request({
    url: '/api/sales/regions',
    method: 'get'
  })
}

export function createRegion(data: any) {
  return request({
    url: '/api/sales/regions',
    method: 'post',
    data
  })
}

export function updateRegion(id: number, data: any) {
  return request({
    url: `/api/sales/regions/${id}`,
    method: 'put',
    data
  })
}

export function deleteRegion(id: number) {
  return request({
    url: `/api/sales/regions/${id}`,
    method: 'delete'
  })
}

export function getCustomerList() {
  return request({
    url: '/api/sales/customers',
    method: 'get'
  })
}

export function getCustomerById(id: number) {
  return request({
    url: `/api/sales/customers/${id}`,
    method: 'get'
  })
}

export function createCustomer(data: any) {
  return request({
    url: '/api/sales/customers',
    method: 'post',
    data
  })
}

export function updateCustomer(id: number, data: any) {
  return request({
    url: `/api/sales/customers/${id}`,
    method: 'put',
    data
  })
}

export function deleteCustomer(id: number) {
  return request({
    url: `/api/sales/customers/${id}`,
    method: 'delete'
  })
}

export function getCustomerFollows(customerId: number) {
  return request({
    url: `/api/sales/customers/${customerId}/follows`,
    method: 'get'
  })
}

export function createCustomerFollow(customerId: number, data: any) {
  return request({
    url: `/api/sales/customers/${customerId}/follows`,
    method: 'post',
    data
  })
}

export function getSalesProductList() {
  return request({
    url: '/api/sales/products',
    method: 'get'
  })
}

export function createSalesProduct(data: any) {
  return request({
    url: '/api/sales/products',
    method: 'post',
    data
  })
}

export function updateSalesProduct(id: number, data: any) {
  return request({
    url: `/api/sales/products/${id}`,
    method: 'put',
    data
  })
}

export function deleteSalesProduct(id: number) {
  return request({
    url: `/api/sales/products/${id}`,
    method: 'delete'
  })
}

export function getQuoteList() {
  return request({
    url: '/api/sales/quotes',
    method: 'get'
  })
}

export function getQuoteById(id: number) {
  return request({
    url: `/api/sales/quotes/${id}`,
    method: 'get'
  })
}

export function createQuote(data: any, items: any[]) {
  return request({
    url: '/api/sales/quotes',
    method: 'post',
    data: { data, items }
  })
}

export function updateQuoteStatus(id: number, status: number) {
  return request({
    url: `/api/sales/quotes/${id}/status`,
    method: 'put',
    data: { status }
  })
}

export function deleteQuote(id: number) {
  return request({
    url: `/api/sales/quotes/${id}`,
    method: 'delete'
  })
}

export function getSalesOrderList() {
  return request({
    url: '/api/sales/orders',
    method: 'get'
  })
}

export function getSalesOrderById(id: number) {
  return request({
    url: `/api/sales/orders/${id}`,
    method: 'get'
  })
}

export function createSalesOrder(data: any, items: any[]) {
  return request({
    url: '/api/sales/orders',
    method: 'post',
    data: { data, items }
  })
}

export function updateSalesOrderStatus(id: number, status: number) {
  return request({
    url: `/api/sales/orders/${id}/status`,
    method: 'put',
    data: { status }
  })
}

export function deleteSalesOrder(id: number) {
  return request({
    url: `/api/sales/orders/${id}`,
    method: 'delete'
  })
}

export function getDeliveryList() {
  return request({
    url: '/api/sales/deliveries',
    method: 'get'
  })
}

export function getDeliveryById(id: number) {
  return request({
    url: `/api/sales/deliveries/${id}`,
    method: 'get'
  })
}

export function createDelivery(data: any, items: any[]) {
  return request({
    url: '/api/sales/deliveries',
    method: 'post',
    data: { data, items }
  })
}

export function updateDeliveryStatus(id: number, status: number) {
  return request({
    url: `/api/sales/deliveries/${id}/status`,
    method: 'put',
    data: { status }
  })
}

export function deleteDelivery(id: number) {
  return request({
    url: `/api/sales/deliveries/${id}`,
    method: 'delete'
  })
}

export function getSalesReturnList() {
  return request({
    url: '/api/sales/returns',
    method: 'get'
  })
}

export function getSalesReturnById(id: number) {
  return request({
    url: `/api/sales/returns/${id}`,
    method: 'get'
  })
}

export function createSalesReturn(data: any, items: any[]) {
  return request({
    url: '/api/sales/returns',
    method: 'post',
    data: { data, items }
  })
}

export function updateSalesReturnStatus(id: number, status: number) {
  return request({
    url: `/api/sales/returns/${id}/status`,
    method: 'put',
    data: { status }
  })
}

export function deleteSalesReturn(id: number) {
  return request({
    url: `/api/sales/returns/${id}`,
    method: 'delete'
  })
}

export function getReceiptList() {
  return request({
    url: '/api/sales/receipts',
    method: 'get'
  })
}

export function createReceipt(data: any) {
  return request({
    url: '/api/sales/receipts',
    method: 'post',
    data
  })
}

export function deleteReceipt(id: number) {
  return request({
    url: `/api/sales/receipts/${id}`,
    method: 'delete'
  })
}

export function getSalesStatistics(startDate: string, endDate: string) {
  return request({
    url: '/api/sales/statistics',
    method: 'get',
    params: { startDate, endDate }
  })
}

export function getSalesByEmployee(startDate: string, endDate: string) {
  return request({
    url: '/api/sales/statistics/by-employee',
    method: 'get',
    params: { startDate, endDate }
  })
}

export function getSalesByProduct(startDate: string, endDate: string) {
  return request({
    url: '/api/sales/statistics/by-product',
    method: 'get',
    params: { startDate, endDate }
  })
}
