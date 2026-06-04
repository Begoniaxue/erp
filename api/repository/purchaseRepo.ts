import { query, queryOne, insert, update } from '../db.js'

export interface SupplierCategoryRow {
  id: number
  category_name: string
  sort: number
  status: number
  is_deleted: number
  created_at: string
  updated_at: string
}

export interface SupplierRow {
  id: number
  supplier_code: string
  supplier_name: string
  category_id: number
  credit_level: string
  contact_person: string
  contact_phone: string
  contact_email: string
  address: string
  cooperate_status: number
  remark: string
  is_deleted: number
  created_at: string
  updated_at: string
}

export interface ProductRow {
  id: number
  product_code: string
  product_name: string
  specification: string
  unit: string
  stock_quantity: number
  price: number
  status: number
  is_deleted: number
  created_at: string
  updated_at: string
}

export interface PurchaseRequestRow {
  id: number
  request_no: string
  title: string
  request_by: number
  request_dept_id: number
  total_amount: number
  status: number
  remark: string
  is_deleted: number
  created_at: string
  updated_at: string
}

export interface PurchaseRequestItemRow {
  id: number
  request_id: number
  product_id: number
  product_name: string
  specification: string
  unit: string
  quantity: number
  unit_price: number
  amount: number
  remark: string
}

export interface PurchaseOrderRow {
  id: number
  order_no: string
  request_id: number
  supplier_id: number
  title: string
  order_date: string
  total_amount: number
  status: number
  remark: string
  is_deleted: number
  created_at: string
  updated_at: string
}

export interface PurchaseOrderItemRow {
  id: number
  order_id: number
  product_id: number
  product_name: string
  specification: string
  unit: string
  quantity: number
  unit_price: number
  amount: number
  received_quantity: number
}

export interface ReceiptRow {
  id: number
  receipt_no: string
  order_id: number
  supplier_id: number
  receipt_date: string
  total_amount: number
  status: number
  remark: string
  is_deleted: number
  created_at: string
  updated_at: string
}

export interface ReceiptItemRow {
  id: number
  receipt_id: number
  order_item_id: number
  product_id: number
  product_name: string
  specification: string
  unit: string
  quantity: number
  unit_price: number
  amount: number
}

export interface ReturnRow {
  id: number
  return_no: string
  order_id: number
  supplier_id: number
  return_date: string
  total_amount: number
  status: number
  reason: string
  remark: string
  is_deleted: number
  created_at: string
  updated_at: string
}

export interface ReturnItemRow {
  id: number
  return_id: number
  product_id: number
  product_name: string
  specification: string
  unit: string
  quantity: number
  unit_price: number
  amount: number
}

export interface PriceHistoryRow {
  id: number
  supplier_id: number
  product_id: number
  product_name: string
  unit_price: number
  effective_date: string
  remark: string
  created_at: string
}

export interface SettlementRow {
  id: number
  settlement_no: string
  supplier_id: number
  settlement_month: string
  order_amount: number
  receipt_amount: number
  return_amount: number
  payable_amount: number
  paid_amount: number
  status: number
  remark: string
  is_deleted: number
  created_at: string
  updated_at: string
}

export interface PaymentRow {
  id: number
  payment_no: string
  settlement_id: number
  supplier_id: number
  payment_date: string
  payment_amount: number
  payment_method: string
  remark: string
  is_deleted: number
  created_at: string
}

export async function findAllSupplierCategories(): Promise<SupplierCategoryRow[]> {
  return query<SupplierCategoryRow>('SELECT * FROM pur_supplier_category WHERE is_deleted = 0 ORDER BY sort ASC')
}

export async function findSupplierCategoryById(id: number): Promise<SupplierCategoryRow | null> {
  return queryOne<SupplierCategoryRow>('SELECT * FROM pur_supplier_category WHERE id = ? AND is_deleted = 0', [id])
}

export async function createSupplierCategory(categoryName: string, sort: number): Promise<number> {
  return insert('INSERT INTO pur_supplier_category (category_name, sort, status) VALUES (?, ?, 1)', [categoryName, sort])
}

export async function updateSupplierCategory(id: number, categoryName: string, sort: number, status: number): Promise<number> {
  return update('UPDATE pur_supplier_category SET category_name = ?, sort = ?, status = ? WHERE id = ?', [categoryName, sort, status, id])
}

export async function softDeleteSupplierCategory(id: number): Promise<number> {
  return update('UPDATE pur_supplier_category SET is_deleted = 1 WHERE id = ?', [id])
}

export async function findAllSuppliers(): Promise<SupplierRow[]> {
  return query<SupplierRow>('SELECT s.*, c.category_name FROM pur_supplier s LEFT JOIN pur_supplier_category c ON s.category_id = c.id WHERE s.is_deleted = 0 ORDER BY s.created_at DESC')
}

export async function findSupplierById(id: number): Promise<SupplierRow | null> {
  return queryOne<SupplierRow>('SELECT * FROM pur_supplier WHERE id = ? AND is_deleted = 0', [id])
}

export async function findSupplierByCode(supplierCode: string): Promise<SupplierRow | null> {
  return queryOne<SupplierRow>('SELECT * FROM pur_supplier WHERE supplier_code = ? AND is_deleted = 0', [supplierCode])
}

export async function createSupplier(data: Partial<SupplierRow>): Promise<number> {
  const fields = Object.keys(data)
  const values = Object.values(data)
  const placeholders = fields.map(() => '?').join(', ')
  return insert(`INSERT INTO pur_supplier (${fields.join(', ')}) VALUES (${placeholders})`, values)
}

export async function updateSupplier(id: number, data: Partial<SupplierRow>): Promise<number> {
  const fields = Object.keys(data).map(f => `${f} = ?`).join(', ')
  const values = [...Object.values(data), id]
  return update(`UPDATE pur_supplier SET ${fields} WHERE id = ?`, values)
}

export async function softDeleteSupplier(id: number): Promise<number> {
  return update('UPDATE pur_supplier SET is_deleted = 1 WHERE id = ?', [id])
}

export async function findAllProducts(): Promise<ProductRow[]> {
  return query<ProductRow>('SELECT * FROM pur_product WHERE is_deleted = 0 ORDER BY created_at DESC')
}

export async function findProductById(id: number): Promise<ProductRow | null> {
  return queryOne<ProductRow>('SELECT * FROM pur_product WHERE id = ? AND is_deleted = 0', [id])
}

export async function createProduct(data: Partial<ProductRow>): Promise<number> {
  const fields = Object.keys(data)
  const values = Object.values(data)
  const placeholders = fields.map(() => '?').join(', ')
  return insert(`INSERT INTO pur_product (${fields.join(', ')}) VALUES (${placeholders})`, values)
}

export async function updateProduct(id: number, data: Partial<ProductRow>): Promise<number> {
  const fields = Object.keys(data).map(f => `${f} = ?`).join(', ')
  const values = [...Object.values(data), id]
  return update(`UPDATE pur_product SET ${fields} WHERE id = ?`, values)
}

export async function softDeleteProduct(id: number): Promise<number> {
  return update('UPDATE pur_product SET is_deleted = 1 WHERE id = ?', [id])
}

export async function findAllPurchaseRequests(): Promise<PurchaseRequestRow[]> {
  return query<PurchaseRequestRow>('SELECT * FROM pur_purchase_request WHERE is_deleted = 0 ORDER BY created_at DESC')
}

export async function findPurchaseRequestById(id: number): Promise<PurchaseRequestRow | null> {
  return queryOne<PurchaseRequestRow>('SELECT * FROM pur_purchase_request WHERE id = ? AND is_deleted = 0', [id])
}

export async function findPurchaseRequestItems(requestId: number): Promise<PurchaseRequestItemRow[]> {
  return query<PurchaseRequestItemRow>('SELECT * FROM pur_purchase_request_item WHERE request_id = ?', [requestId])
}

export async function createPurchaseRequest(data: Partial<PurchaseRequestRow>, items: PurchaseRequestItemRow[]): Promise<number> {
  const requestId = await insert(
    'INSERT INTO pur_purchase_request (request_no, title, request_by, request_dept_id, total_amount, status, remark) VALUES (?, ?, ?, ?, ?, ?, ?)',
    [data.request_no, data.title, data.request_by, data.request_dept_id, data.total_amount, data.status || 1, data.remark]
  )
  for (const item of items) {
    await insert(
      'INSERT INTO pur_purchase_request_item (request_id, product_id, product_name, specification, unit, quantity, unit_price, amount, remark) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)',
      [requestId, item.product_id, item.product_name, item.specification, item.unit, item.quantity, item.unit_price, item.amount, item.remark]
    )
  }
  return requestId
}

export async function updatePurchaseRequestStatus(id: number, status: number): Promise<number> {
  return update('UPDATE pur_purchase_request SET status = ? WHERE id = ?', [status, id])
}

export async function softDeletePurchaseRequest(id: number): Promise<number> {
  return update('UPDATE pur_purchase_request SET is_deleted = 1 WHERE id = ?', [id])
}

export async function findAllPurchaseOrders(): Promise<PurchaseOrderRow[]> {
  return query<PurchaseOrderRow>(`
    SELECT o.*, s.supplier_name 
    FROM pur_purchase_order o 
    LEFT JOIN pur_supplier s ON o.supplier_id = s.id 
    WHERE o.is_deleted = 0 
    ORDER BY o.created_at DESC
  `)
}

export async function findPurchaseOrderById(id: number): Promise<PurchaseOrderRow | null> {
  return queryOne<PurchaseOrderRow>('SELECT * FROM pur_purchase_order WHERE id = ? AND is_deleted = 0', [id])
}

export async function findPurchaseOrderItems(orderId: number): Promise<PurchaseOrderItemRow[]> {
  return query<PurchaseOrderItemRow>('SELECT * FROM pur_purchase_order_item WHERE order_id = ?', [orderId])
}

export async function createPurchaseOrder(data: Partial<PurchaseOrderRow>, items: PurchaseOrderItemRow[]): Promise<number> {
  const orderId = await insert(
    'INSERT INTO pur_purchase_order (order_no, request_id, supplier_id, title, order_date, total_amount, status, remark) VALUES (?, ?, ?, ?, ?, ?, ?, ?)',
    [data.order_no, data.request_id, data.supplier_id, data.title, data.order_date, data.total_amount, data.status || 1, data.remark]
  )
  for (const item of items) {
    await insert(
      'INSERT INTO pur_purchase_order_item (order_id, product_id, product_name, specification, unit, quantity, unit_price, amount, received_quantity) VALUES (?, ?, ?, ?, ?, ?, ?, ?, 0)',
      [orderId, item.product_id, item.product_name, item.specification, item.unit, item.quantity, item.unit_price, item.amount]
    )
  }
  return orderId
}

export async function updatePurchaseOrderStatus(id: number, status: number): Promise<number> {
  return update('UPDATE pur_purchase_order SET status = ? WHERE id = ?', [status, id])
}

export async function softDeletePurchaseOrder(id: number): Promise<number> {
  return update('UPDATE pur_purchase_order SET is_deleted = 1 WHERE id = ?', [id])
}

export async function findAllReceipts(): Promise<ReceiptRow[]> {
  return query<ReceiptRow>(`
    SELECT r.*, s.supplier_name, o.order_no 
    FROM pur_receipt r 
    LEFT JOIN pur_supplier s ON r.supplier_id = s.id 
    LEFT JOIN pur_purchase_order o ON r.order_id = o.id 
    WHERE r.is_deleted = 0 
    ORDER BY r.created_at DESC
  `)
}

export async function findReceiptById(id: number): Promise<ReceiptRow | null> {
  return queryOne<ReceiptRow>('SELECT * FROM pur_receipt WHERE id = ? AND is_deleted = 0', [id])
}

export async function findReceiptItems(receiptId: number): Promise<ReceiptItemRow[]> {
  return query<ReceiptItemRow>('SELECT * FROM pur_receipt_item WHERE receipt_id = ?', [receiptId])
}

export async function createReceipt(data: Partial<ReceiptRow>, items: ReceiptItemRow[]): Promise<number> {
  const receiptId = await insert(
    'INSERT INTO pur_receipt (receipt_no, order_id, supplier_id, receipt_date, total_amount, status, remark) VALUES (?, ?, ?, ?, ?, ?, ?)',
    [data.receipt_no, data.order_id, data.supplier_id, data.receipt_date, data.total_amount, data.status || 1, data.remark]
  )
  for (const item of items) {
    await insert(
      'INSERT INTO pur_receipt_item (receipt_id, order_item_id, product_id, product_name, specification, unit, quantity, unit_price, amount) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)',
      [receiptId, item.order_item_id, item.product_id, item.product_name, item.specification, item.unit, item.quantity, item.unit_price, item.amount]
    )
    await update(
      'UPDATE pur_purchase_order_item SET received_quantity = received_quantity + ? WHERE id = ?',
      [item.quantity, item.order_item_id]
    )
    await update(
      'UPDATE pur_product SET stock_quantity = stock_quantity + ? WHERE id = ?',
      [item.quantity, item.product_id]
    )
  }
  return receiptId
}

export async function updateReceiptStatus(id: number, status: number): Promise<number> {
  return update('UPDATE pur_receipt SET status = ? WHERE id = ?', [status, id])
}

export async function softDeleteReceipt(id: number): Promise<number> {
  return update('UPDATE pur_receipt SET is_deleted = 1 WHERE id = ?', [id])
}

export async function findAllReturns(): Promise<ReturnRow[]> {
  return query<ReturnRow>(`
    SELECT r.*, s.supplier_name, o.order_no 
    FROM pur_return r 
    LEFT JOIN pur_supplier s ON r.supplier_id = s.id 
    LEFT JOIN pur_purchase_order o ON r.order_id = o.id 
    WHERE r.is_deleted = 0 
    ORDER BY r.created_at DESC
  `)
}

export async function findReturnById(id: number): Promise<ReturnRow | null> {
  return queryOne<ReturnRow>('SELECT * FROM pur_return WHERE id = ? AND is_deleted = 0', [id])
}

export async function findReturnItems(returnId: number): Promise<ReturnItemRow[]> {
  return query<ReturnItemRow>('SELECT * FROM pur_return_item WHERE return_id = ?', [returnId])
}

export async function createReturn(data: Partial<ReturnRow>, items: ReturnItemRow[]): Promise<number> {
  const returnId = await insert(
    'INSERT INTO pur_return (return_no, order_id, supplier_id, return_date, total_amount, status, reason, remark) VALUES (?, ?, ?, ?, ?, ?, ?, ?)',
    [data.return_no, data.order_id, data.supplier_id, data.return_date, data.total_amount, data.status || 1, data.reason, data.remark]
  )
  for (const item of items) {
    await insert(
      'INSERT INTO pur_return_item (return_id, product_id, product_name, specification, unit, quantity, unit_price, amount) VALUES (?, ?, ?, ?, ?, ?, ?, ?)',
      [returnId, item.product_id, item.product_name, item.specification, item.unit, item.quantity, item.unit_price, item.amount]
    )
    await update(
      'UPDATE pur_product SET stock_quantity = stock_quantity - ? WHERE id = ?',
      [item.quantity, item.product_id]
    )
  }
  return returnId
}

export async function updateReturnStatus(id: number, status: number): Promise<number> {
  return update('UPDATE pur_return SET status = ? WHERE id = ?', [status, id])
}

export async function softDeleteReturn(id: number): Promise<number> {
  return update('UPDATE pur_return SET is_deleted = 1 WHERE id = ?', [id])
}

export async function findPriceHistoryBySupplier(supplierId: number): Promise<PriceHistoryRow[]> {
  return query<PriceHistoryRow>('SELECT * FROM pur_price_history WHERE supplier_id = ? ORDER BY created_at DESC', [supplierId])
}

export async function findPriceHistoryByProduct(productId: number): Promise<PriceHistoryRow[]> {
  return query<PriceHistoryRow>('SELECT * FROM pur_price_history WHERE product_id = ? ORDER BY created_at DESC', [productId])
}

export async function createPriceHistory(data: Partial<PriceHistoryRow>): Promise<number> {
  return insert(
    'INSERT INTO pur_price_history (supplier_id, product_id, product_name, unit_price, effective_date, remark) VALUES (?, ?, ?, ?, ?, ?)',
    [data.supplier_id, data.product_id, data.product_name, data.unit_price, data.effective_date, data.remark]
  )
}

export async function findAllSettlements(): Promise<SettlementRow[]> {
  return query<SettlementRow>(`
    SELECT s.*, sp.supplier_name 
    FROM pur_settlement s 
    LEFT JOIN pur_supplier sp ON s.supplier_id = sp.id 
    WHERE s.is_deleted = 0 
    ORDER BY s.created_at DESC
  `)
}

export async function findSettlementById(id: number): Promise<SettlementRow | null> {
  return queryOne<SettlementRow>('SELECT * FROM pur_settlement WHERE id = ? AND is_deleted = 0', [id])
}

export async function createSettlement(data: Partial<SettlementRow>): Promise<number> {
  return insert(
    'INSERT INTO pur_settlement (settlement_no, supplier_id, settlement_month, order_amount, receipt_amount, return_amount, payable_amount, paid_amount, status, remark) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)',
    [data.settlement_no, data.supplier_id, data.settlement_month, data.order_amount || 0, data.receipt_amount || 0, data.return_amount || 0, data.payable_amount || 0, data.paid_amount || 0, data.status || 1, data.remark]
  )
}

export async function updateSettlementStatus(id: number, status: number): Promise<number> {
  return update('UPDATE pur_settlement SET status = ? WHERE id = ?', [status, id])
}

export async function findAllPayments(): Promise<PaymentRow[]> {
  return query<PaymentRow>(`
    SELECT p.*, s.supplier_name 
    FROM pur_payment p 
    LEFT JOIN pur_supplier s ON p.supplier_id = s.id 
    WHERE p.is_deleted = 0 
    ORDER BY p.created_at DESC
  `)
}

export async function findPaymentById(id: number): Promise<PaymentRow | null> {
  return queryOne<PaymentRow>('SELECT * FROM pur_payment WHERE id = ? AND is_deleted = 0', [id])
}

export async function createPayment(data: Partial<PaymentRow>): Promise<number> {
  const paymentId = await insert(
    'INSERT INTO pur_payment (payment_no, settlement_id, supplier_id, payment_date, payment_amount, payment_method, remark) VALUES (?, ?, ?, ?, ?, ?, ?)',
    [data.payment_no, data.settlement_id, data.supplier_id, data.payment_date, data.payment_amount, data.payment_method, data.remark]
  )
  if (data.settlement_id) {
    await update(
      'UPDATE pur_settlement SET paid_amount = paid_amount + ? WHERE id = ?',
      [data.payment_amount, data.settlement_id]
    )
  }
  return paymentId
}

export async function softDeletePayment(id: number): Promise<number> {
  return update('UPDATE pur_payment SET is_deleted = 1 WHERE id = ?', [id])
}
