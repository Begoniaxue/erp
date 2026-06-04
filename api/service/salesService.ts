import * as salesRepo from '../repository/salesRepo.js'

export async function getCustomerCategoryList() {
  return salesRepo.findAllCustomerCategories()
}

export async function getCustomerCategoryById(id: number) {
  return salesRepo.findCustomerCategoryById(id)
}

export async function createCustomerCategory(categoryName: string, sort: number) {
  return salesRepo.createCustomerCategory(categoryName, sort)
}

export async function updateCustomerCategory(id: number, categoryName: string, sort: number, status: number) {
  return salesRepo.updateCustomerCategory(id, categoryName, sort, status)
}

export async function deleteCustomerCategory(id: number) {
  return salesRepo.softDeleteCustomerCategory(id)
}

export async function getRegionList() {
  return salesRepo.findAllRegions()
}

export async function getRegionById(id: number) {
  return salesRepo.findRegionById(id)
}

export async function createRegion(data: any) {
  return salesRepo.createRegion(data)
}

export async function updateRegion(id: number, data: any) {
  return salesRepo.updateRegion(id, data)
}

export async function deleteRegion(id: number) {
  return salesRepo.softDeleteRegion(id)
}

export async function getCustomerList() {
  return salesRepo.findAllCustomers()
}

export async function getCustomerById(id: number) {
  return salesRepo.findCustomerById(id)
}

export async function createCustomer(data: any) {
  const existing = await salesRepo.findCustomerByCode(data.customer_code)
  if (existing) {
    throw new Error('客户编码已存在')
  }
  return salesRepo.createCustomer(data)
}

export async function updateCustomer(id: number, data: any) {
  return salesRepo.updateCustomer(id, data)
}

export async function deleteCustomer(id: number) {
  return salesRepo.softDeleteCustomer(id)
}

export async function getCustomerFollows(customerId: number) {
  return salesRepo.findCustomerFollows(customerId)
}

export async function createCustomerFollow(data: any) {
  return salesRepo.createCustomerFollow(data)
}

export async function getSalesProductList() {
  return salesRepo.findAllSalesProducts()
}

export async function getSalesProductById(id: number) {
  return salesRepo.findSalesProductById(id)
}

export async function createSalesProduct(data: any) {
  return salesRepo.createSalesProduct(data)
}

export async function updateSalesProduct(id: number, data: any) {
  return salesRepo.updateSalesProduct(id, data)
}

export async function deleteSalesProduct(id: number) {
  return salesRepo.softDeleteSalesProduct(id)
}

export async function getQuoteList() {
  return salesRepo.findAllQuotes()
}

export async function getQuoteById(id: number) {
  const quote = await salesRepo.findQuoteById(id)
  if (!quote) return null
  const items = await salesRepo.findQuoteItems(id)
  return { ...quote, items }
}

export async function createQuote(data: any, items: any[]) {
  return salesRepo.createQuote(data, items)
}

export async function updateQuoteStatus(id: number, status: number) {
  return salesRepo.updateQuoteStatus(id, status)
}

export async function deleteQuote(id: number) {
  return salesRepo.softDeleteQuote(id)
}

export async function getSalesOrderList() {
  return salesRepo.findAllSalesOrders()
}

export async function getSalesOrderById(id: number) {
  const order = await salesRepo.findSalesOrderById(id)
  if (!order) return null
  const items = await salesRepo.findSalesOrderItems(id)
  return { ...order, items }
}

export async function createSalesOrder(data: any, items: any[]) {
  return salesRepo.createSalesOrder(data, items)
}

export async function updateSalesOrderStatus(id: number, status: number) {
  return salesRepo.updateSalesOrderStatus(id, status)
}

export async function deleteSalesOrder(id: number) {
  return salesRepo.softDeleteSalesOrder(id)
}

export async function getDeliveryList() {
  return salesRepo.findAllDeliveries()
}

export async function getDeliveryById(id: number) {
  const delivery = await salesRepo.findDeliveryById(id)
  if (!delivery) return null
  const items = await salesRepo.findDeliveryItems(id)
  return { ...delivery, items }
}

export async function createDelivery(data: any, items: any[]) {
  return salesRepo.createDelivery(data, items)
}

export async function updateDeliveryStatus(id: number, status: number) {
  return salesRepo.updateDeliveryStatus(id, status)
}

export async function deleteDelivery(id: number) {
  return salesRepo.softDeleteDelivery(id)
}

export async function getSalesReturnList() {
  return salesRepo.findAllSalesReturns()
}

export async function getSalesReturnById(id: number) {
  const returnData = await salesRepo.findSalesReturnById(id)
  if (!returnData) return null
  const items = await salesRepo.findSalesReturnItems(id)
  return { ...returnData, items }
}

export async function createSalesReturn(data: any, items: any[]) {
  return salesRepo.createSalesReturn(data, items)
}

export async function updateSalesReturnStatus(id: number, status: number) {
  return salesRepo.updateSalesReturnStatus(id, status)
}

export async function deleteSalesReturn(id: number) {
  return salesRepo.softDeleteSalesReturn(id)
}

export async function getReceiptList() {
  return salesRepo.findAllReceipts()
}

export async function getReceiptById(id: number) {
  return salesRepo.findReceiptById(id)
}

export async function createReceipt(data: any) {
  return salesRepo.createReceipt(data)
}

export async function deleteReceipt(id: number) {
  return salesRepo.softDeleteReceipt(id)
}

export async function getSalesStatistics(startDate: string, endDate: string) {
  return salesRepo.getSalesStatistics(startDate, endDate)
}

export async function getSalesByEmployee(startDate: string, endDate: string) {
  return salesRepo.getSalesByEmployee(startDate, endDate)
}

export async function getSalesByProduct(startDate: string, endDate: string) {
  return salesRepo.getSalesByProduct(startDate, endDate)
}
