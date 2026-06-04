import request from '@/utils/request'

export function getSupplierCategoryList() {
  return request({
    url: '/api/purchase/supplier-categories',
    method: 'get'
  })
}

export function createSupplierCategory(data: any) {
  return request({
    url: '/api/purchase/supplier-categories',
    method: 'post',
    data
  })
}

export function updateSupplierCategory(id: number, data: any) {
  return request({
    url: `/api/purchase/supplier-categories/${id}`,
    method: 'put',
    data
  })
}

export function deleteSupplierCategory(id: number) {
  return request({
    url: `/api/purchase/supplier-categories/${id}`,
    method: 'delete'
  })
}

export function getSupplierList() {
  return request({
    url: '/api/purchase/suppliers',
    method: 'get'
  })
}

export function getSupplierById(id: number) {
  return request({
    url: `/api/purchase/suppliers/${id}`,
    method: 'get'
  })
}

export function createSupplier(data: any) {
  return request({
    url: '/api/purchase/suppliers',
    method: 'post',
    data
  })
}

export function updateSupplier(id: number, data: any) {
  return request({
    url: `/api/purchase/suppliers/${id}`,
    method: 'put',
    data
  })
}

export function deleteSupplier(id: number) {
  return request({
    url: `/api/purchase/suppliers/${id}`,
    method: 'delete'
  })
}

export function getProductList() {
  return request({
    url: '/api/purchase/products',
    method: 'get'
  })
}

export function createProduct(data: any) {
  return request({
    url: '/api/purchase/products',
    method: 'post',
    data
  })
}

export function updateProduct(id: number, data: any) {
  return request({
    url: `/api/purchase/products/${id}`,
    method: 'put',
    data
  })
}

export function deleteProduct(id: number) {
  return request({
    url: `/api/purchase/products/${id}`,
    method: 'delete'
  })
}

export function getPurchaseRequestList() {
  return request({
    url: '/api/purchase/purchase-requests',
    method: 'get'
  })
}

export function getPurchaseRequestById(id: number) {
  return request({
    url: `/api/purchase/purchase-requests/${id}`,
    method: 'get'
  })
}

export function createPurchaseRequest(data: any, items: any[]) {
  return request({
    url: '/api/purchase/purchase-requests',
    method: 'post',
    data: { data, items }
  })
}

export function updatePurchaseRequestStatus(id: number, status: number) {
  return request({
    url: `/api/purchase/purchase-requests/${id}/status`,
    method: 'put',
    data: { status }
  })
}

export function deletePurchaseRequest(id: number) {
  return request({
    url: `/api/purchase/purchase-requests/${id}`,
    method: 'delete'
  })
}

export function getPurchaseOrderList() {
  return request({
    url: '/api/purchase/purchase-orders',
    method: 'get'
  })
}

export function getPurchaseOrderById(id: number) {
  return request({
    url: `/api/purchase/purchase-orders/${id}`,
    method: 'get'
  })
}

export function createPurchaseOrder(data: any, items: any[]) {
  return request({
    url: '/api/purchase/purchase-orders',
    method: 'post',
    data: { data, items }
  })
}

export function updatePurchaseOrderStatus(id: number, status: number) {
  return request({
    url: `/api/purchase/purchase-orders/${id}/status`,
    method: 'put',
    data: { status }
  })
}

export function deletePurchaseOrder(id: number) {
  return request({
    url: `/api/purchase/purchase-orders/${id}`,
    method: 'delete'
  })
}

export function getReceiptList() {
  return request({
    url: '/api/purchase/receipts',
    method: 'get'
  })
}

export function getReceiptById(id: number) {
  return request({
    url: `/api/purchase/receipts/${id}`,
    method: 'get'
  })
}

export function createReceipt(data: any, items: any[]) {
  return request({
    url: '/api/purchase/receipts',
    method: 'post',
    data: { data, items }
  })
}

export function updateReceiptStatus(id: number, status: number) {
  return request({
    url: `/api/purchase/receipts/${id}/status`,
    method: 'put',
    data: { status }
  })
}

export function deleteReceipt(id: number) {
  return request({
    url: `/api/purchase/receipts/${id}`,
    method: 'delete'
  })
}

export function getReturnList() {
  return request({
    url: '/api/purchase/returns',
    method: 'get'
  })
}

export function getReturnById(id: number) {
  return request({
    url: `/api/purchase/returns/${id}`,
    method: 'get'
  })
}

export function createReturn(data: any, items: any[]) {
  return request({
    url: '/api/purchase/returns',
    method: 'post',
    data: { data, items }
  })
}

export function updateReturnStatus(id: number, status: number) {
  return request({
    url: `/api/purchase/returns/${id}/status`,
    method: 'put',
    data: { status }
  })
}

export function deleteReturn(id: number) {
  return request({
    url: `/api/purchase/returns/${id}`,
    method: 'delete'
  })
}

export function getPriceHistory(supplierId?: number, productId?: number) {
  const params: any = {}
  if (supplierId) params.supplierId = supplierId
  if (productId) params.productId = productId
  return request({
    url: '/api/purchase/price-history',
    method: 'get',
    params
  })
}

export function createPriceHistory(data: any) {
  return request({
    url: '/api/purchase/price-history',
    method: 'post',
    data
  })
}

export function getSettlementList() {
  return request({
    url: '/api/purchase/settlements',
    method: 'get'
  })
}

export function createSettlement(data: any) {
  return request({
    url: '/api/purchase/settlements',
    method: 'post',
    data
  })
}

export function updateSettlementStatus(id: number, status: number) {
  return request({
    url: `/api/purchase/settlements/${id}/status`,
    method: 'put',
    data: { status }
  })
}

export function getPaymentList() {
  return request({
    url: '/api/purchase/payments',
    method: 'get'
  })
}

export function createPayment(data: any) {
  return request({
    url: '/api/purchase/payments',
    method: 'post',
    data
  })
}

export function deletePayment(id: number) {
  return request({
    url: `/api/purchase/payments/${id}`,
    method: 'delete'
  })
}
