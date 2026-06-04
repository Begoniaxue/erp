import * as purchaseRepo from '../repository/purchaseRepo.js'

export async function getSupplierCategoryList() {
  return purchaseRepo.findAllSupplierCategories()
}

export async function getSupplierCategoryById(id: number) {
  return purchaseRepo.findSupplierCategoryById(id)
}

export async function createSupplierCategory(categoryName: string, sort: number) {
  return purchaseRepo.createSupplierCategory(categoryName, sort)
}

export async function updateSupplierCategory(id: number, categoryName: string, sort: number, status: number) {
  return purchaseRepo.updateSupplierCategory(id, categoryName, sort, status)
}

export async function deleteSupplierCategory(id: number) {
  return purchaseRepo.softDeleteSupplierCategory(id)
}

export async function getSupplierList() {
  return purchaseRepo.findAllSuppliers()
}

export async function getSupplierById(id: number) {
  return purchaseRepo.findSupplierById(id)
}

export async function createSupplier(data: any) {
  const existing = await purchaseRepo.findSupplierByCode(data.supplier_code)
  if (existing) {
    throw new Error('供应商编码已存在')
  }
  return purchaseRepo.createSupplier(data)
}

export async function updateSupplier(id: number, data: any) {
  return purchaseRepo.updateSupplier(id, data)
}

export async function deleteSupplier(id: number) {
  return purchaseRepo.softDeleteSupplier(id)
}

export async function getProductList() {
  return purchaseRepo.findAllProducts()
}

export async function getProductById(id: number) {
  return purchaseRepo.findProductById(id)
}

export async function createProduct(data: any) {
  return purchaseRepo.createProduct(data)
}

export async function updateProduct(id: number, data: any) {
  return purchaseRepo.updateProduct(id, data)
}

export async function deleteProduct(id: number) {
  return purchaseRepo.softDeleteProduct(id)
}

export async function getPurchaseRequestList() {
  return purchaseRepo.findAllPurchaseRequests()
}

export async function getPurchaseRequestById(id: number) {
  const request = await purchaseRepo.findPurchaseRequestById(id)
  if (!request) return null
  const items = await purchaseRepo.findPurchaseRequestItems(id)
  return { ...request, items }
}

export async function createPurchaseRequest(data: any, items: any[]) {
  return purchaseRepo.createPurchaseRequest(data, items)
}

export async function updatePurchaseRequestStatus(id: number, status: number) {
  return purchaseRepo.updatePurchaseRequestStatus(id, status)
}

export async function deletePurchaseRequest(id: number) {
  return purchaseRepo.softDeletePurchaseRequest(id)
}

export async function getPurchaseOrderList() {
  return purchaseRepo.findAllPurchaseOrders()
}

export async function getPurchaseOrderById(id: number) {
  const order = await purchaseRepo.findPurchaseOrderById(id)
  if (!order) return null
  const items = await purchaseRepo.findPurchaseOrderItems(id)
  return { ...order, items }
}

export async function createPurchaseOrder(data: any, items: any[]) {
  return purchaseRepo.createPurchaseOrder(data, items)
}

export async function updatePurchaseOrderStatus(id: number, status: number) {
  return purchaseRepo.updatePurchaseOrderStatus(id, status)
}

export async function deletePurchaseOrder(id: number) {
  return purchaseRepo.softDeletePurchaseOrder(id)
}

export async function getReceiptList() {
  return purchaseRepo.findAllReceipts()
}

export async function getReceiptById(id: number) {
  const receipt = await purchaseRepo.findReceiptById(id)
  if (!receipt) return null
  const items = await purchaseRepo.findReceiptItems(id)
  return { ...receipt, items }
}

export async function createReceipt(data: any, items: any[]) {
  return purchaseRepo.createReceipt(data, items)
}

export async function updateReceiptStatus(id: number, status: number) {
  return purchaseRepo.updateReceiptStatus(id, status)
}

export async function deleteReceipt(id: number) {
  return purchaseRepo.softDeleteReceipt(id)
}

export async function getReturnList() {
  return purchaseRepo.findAllReturns()
}

export async function getReturnById(id: number) {
  const returnData = await purchaseRepo.findReturnById(id)
  if (!returnData) return null
  const items = await purchaseRepo.findReturnItems(id)
  return { ...returnData, items }
}

export async function createReturn(data: any, items: any[]) {
  return purchaseRepo.createReturn(data, items)
}

export async function updateReturnStatus(id: number, status: number) {
  return purchaseRepo.updateReturnStatus(id, status)
}

export async function deleteReturn(id: number) {
  return purchaseRepo.softDeleteReturn(id)
}

export async function getPriceHistory(supplierId?: number, productId?: number) {
  if (supplierId) {
    return purchaseRepo.findPriceHistoryBySupplier(supplierId)
  }
  if (productId) {
    return purchaseRepo.findPriceHistoryByProduct(productId)
  }
  return []
}

export async function createPriceHistory(data: any) {
  return purchaseRepo.createPriceHistory(data)
}

export async function getSettlementList() {
  return purchaseRepo.findAllSettlements()
}

export async function getSettlementById(id: number) {
  return purchaseRepo.findSettlementById(id)
}

export async function createSettlement(data: any) {
  return purchaseRepo.createSettlement(data)
}

export async function updateSettlementStatus(id: number, status: number) {
  return purchaseRepo.updateSettlementStatus(id, status)
}

export async function getPaymentList() {
  return purchaseRepo.findAllPayments()
}

export async function getPaymentById(id: number) {
  return purchaseRepo.findPaymentById(id)
}

export async function createPayment(data: any) {
  return purchaseRepo.createPayment(data)
}

export async function deletePayment(id: number) {
  return purchaseRepo.softDeletePayment(id)
}
