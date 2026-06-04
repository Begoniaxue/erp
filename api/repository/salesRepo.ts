import { query, queryOne, insert, update } from '../db.js'

export interface CustomerCategoryRow {
  id: number
  category_name: string
  sort: number
  status: number
  is_deleted: number
  created_at: string
  updated_at: string
}

export interface RegionRow {
  id: number
  region_name: string
  region_code: string
  parent_id: number
  sort: number
  status: number
  is_deleted: number
  created_at: string
  updated_at: string
}

export interface CustomerRow {
  id: number
  customer_code: string
  customer_name: string
  category_id: number
  region_id: number
  customer_level: string
  contact_person: string
  contact_phone: string
  contact_email: string
  address: string
  discount_rate: number
  credit_limit: number
  status: number
  remark: string
  is_deleted: number
  created_at: string
  updated_at: string
}

export interface CustomerFollowRow {
  id: number
  customer_id: number
  follow_by: number
  follow_date: string
  follow_type: string
  content: string
  next_follow_date: string
  is_deleted: number
  created_at: string
}

export interface SalesProductRow {
  id: number
  product_code: string
  product_name: string
  specification: string
  unit: string
  stock_quantity: number
  sale_price: number
  cost_price: number
  status: number
  is_deleted: number
  created_at: string
  updated_at: string
}

export interface QuoteRow {
  id: number
  quote_no: string
  customer_id: number
  title: string
  quote_date: string
  total_amount: number
  status: number
  remark: string
  is_deleted: number
  created_at: string
  updated_at: string
}

export interface QuoteItemRow {
  id: number
  quote_id: number
  product_id: number
  product_name: string
  specification: string
  unit: string
  quantity: number
  unit_price: number
  discount_rate: number
  amount: number
}

export interface SalesOrderRow {
  id: number
  order_no: string
  quote_id: number
  customer_id: number
  title: string
  order_date: string
  salesman_id: number
  total_amount: number
  status: number
  remark: string
  is_deleted: number
  created_at: string
  updated_at: string
}

export interface SalesOrderItemRow {
  id: number
  order_id: number
  product_id: number
  product_name: string
  specification: string
  unit: string
  quantity: number
  unit_price: number
  discount_rate: number
  amount: number
  delivered_quantity: number
}

export interface DeliveryRow {
  id: number
  delivery_no: string
  order_id: number
  customer_id: number
  delivery_date: string
  total_amount: number
  status: number
  remark: string
  is_deleted: number
  created_at: string
  updated_at: string
}

export interface DeliveryItemRow {
  id: number
  delivery_id: number
  order_item_id: number
  product_id: number
  product_name: string
  specification: string
  unit: string
  quantity: number
  unit_price: number
  amount: number
}

export interface SalesReturnRow {
  id: number
  return_no: string
  order_id: number
  customer_id: number
  return_date: string
  total_amount: number
  status: number
  reason: string
  remark: string
  is_deleted: number
  created_at: string
  updated_at: string
}

export interface SalesReturnItemRow {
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

export interface ReceiptRow {
  id: number
  receipt_no: string
  order_id: number
  customer_id: number
  receipt_date: string
  receipt_amount: number
  receipt_method: string
  remark: string
  is_deleted: number
  created_at: string
}

export async function findAllCustomerCategories(): Promise<CustomerCategoryRow[]> {
  return query<CustomerCategoryRow>('SELECT * FROM sal_customer_category WHERE is_deleted = 0 ORDER BY sort ASC')
}

export async function findCustomerCategoryById(id: number): Promise<CustomerCategoryRow | null> {
  return queryOne<CustomerCategoryRow>('SELECT * FROM sal_customer_category WHERE id = ? AND is_deleted = 0', [id])
}

export async function createCustomerCategory(categoryName: string, sort: number): Promise<number> {
  return insert('INSERT INTO sal_customer_category (category_name, sort, status) VALUES (?, ?, 1)', [categoryName, sort])
}

export async function updateCustomerCategory(id: number, categoryName: string, sort: number, status: number): Promise<number> {
  return update('UPDATE sal_customer_category SET category_name = ?, sort = ?, status = ? WHERE id = ?', [categoryName, sort, status, id])
}

export async function softDeleteCustomerCategory(id: number): Promise<number> {
  return update('UPDATE sal_customer_category SET is_deleted = 1 WHERE id = ?', [id])
}

export async function findAllRegions(): Promise<RegionRow[]> {
  return query<RegionRow>('SELECT * FROM sal_region WHERE is_deleted = 0 ORDER BY sort ASC')
}

export async function findRegionById(id: number): Promise<RegionRow | null> {
  return queryOne<RegionRow>('SELECT * FROM sal_region WHERE id = ? AND is_deleted = 0', [id])
}

export async function createRegion(data: Partial<RegionRow>): Promise<number> {
  return insert(
    'INSERT INTO sal_region (region_name, region_code, parent_id, sort, status) VALUES (?, ?, ?, ?, 1)',
    [data.region_name, data.region_code, data.parent_id || 0, data.sort || 0]
  )
}

export async function updateRegion(id: number, data: Partial<RegionRow>): Promise<number> {
  const fields = Object.keys(data).map(f => `${f} = ?`).join(', ')
  const values = [...Object.values(data), id]
  return update(`UPDATE sal_region SET ${fields} WHERE id = ?`, values)
}

export async function softDeleteRegion(id: number): Promise<number> {
  return update('UPDATE sal_region SET is_deleted = 1 WHERE id = ?', [id])
}

export async function findAllCustomers(): Promise<CustomerRow[]> {
  return query<CustomerRow>(`
    SELECT c.*, cat.category_name, r.region_name 
    FROM sal_customer c 
    LEFT JOIN sal_customer_category cat ON c.category_id = cat.id 
    LEFT JOIN sal_region r ON c.region_id = r.id 
    WHERE c.is_deleted = 0 
    ORDER BY c.created_at DESC
  `)
}

export async function findCustomerById(id: number): Promise<CustomerRow | null> {
  return queryOne<CustomerRow>('SELECT * FROM sal_customer WHERE id = ? AND is_deleted = 0', [id])
}

export async function findCustomerByCode(customerCode: string): Promise<CustomerRow | null> {
  return queryOne<CustomerRow>('SELECT * FROM sal_customer WHERE customer_code = ? AND is_deleted = 0', [customerCode])
}

export async function createCustomer(data: Partial<CustomerRow>): Promise<number> {
  const fields = Object.keys(data)
  const values = Object.values(data)
  const placeholders = fields.map(() => '?').join(', ')
  return insert(`INSERT INTO sal_customer (${fields.join(', ')}) VALUES (${placeholders})`, values)
}

export async function updateCustomer(id: number, data: Partial<CustomerRow>): Promise<number> {
  const fields = Object.keys(data).map(f => `${f} = ?`).join(', ')
  const values = [...Object.values(data), id]
  return update(`UPDATE sal_customer SET ${fields} WHERE id = ?`, values)
}

export async function softDeleteCustomer(id: number): Promise<number> {
  return update('UPDATE sal_customer SET is_deleted = 1 WHERE id = ?', [id])
}

export async function findCustomerFollows(customerId: number): Promise<CustomerFollowRow[]> {
  return query<CustomerFollowRow>('SELECT * FROM sal_customer_follow WHERE customer_id = ? AND is_deleted = 0 ORDER BY follow_date DESC', [customerId])
}

export async function createCustomerFollow(data: Partial<CustomerFollowRow>): Promise<number> {
  return insert(
    'INSERT INTO sal_customer_follow (customer_id, follow_by, follow_date, follow_type, content, next_follow_date) VALUES (?, ?, ?, ?, ?, ?)',
    [data.customer_id, data.follow_by, data.follow_date, data.follow_type, data.content, data.next_follow_date]
  )
}

export async function findAllSalesProducts(): Promise<SalesProductRow[]> {
  return query<SalesProductRow>('SELECT * FROM sal_product WHERE is_deleted = 0 ORDER BY created_at DESC')
}

export async function findSalesProductById(id: number): Promise<SalesProductRow | null> {
  return queryOne<SalesProductRow>('SELECT * FROM sal_product WHERE id = ? AND is_deleted = 0', [id])
}

export async function createSalesProduct(data: Partial<SalesProductRow>): Promise<number> {
  const fields = Object.keys(data)
  const values = Object.values(data)
  const placeholders = fields.map(() => '?').join(', ')
  return insert(`INSERT INTO sal_product (${fields.join(', ')}) VALUES (${placeholders})`, values)
}

export async function updateSalesProduct(id: number, data: Partial<SalesProductRow>): Promise<number> {
  const fields = Object.keys(data).map(f => `${f} = ?`).join(', ')
  const values = [...Object.values(data), id]
  return update(`UPDATE sal_product SET ${fields} WHERE id = ?`, values)
}

export async function softDeleteSalesProduct(id: number): Promise<number> {
  return update('UPDATE sal_product SET is_deleted = 1 WHERE id = ?', [id])
}

export async function findAllQuotes(): Promise<QuoteRow[]> {
  return query<QuoteRow>(`
    SELECT q.*, c.customer_name 
    FROM sal_quote q 
    LEFT JOIN sal_customer c ON q.customer_id = c.id 
    WHERE q.is_deleted = 0 
    ORDER BY q.created_at DESC
  `)
}

export async function findQuoteById(id: number): Promise<QuoteRow | null> {
  return queryOne<QuoteRow>('SELECT * FROM sal_quote WHERE id = ? AND is_deleted = 0', [id])
}

export async function findQuoteItems(quoteId: number): Promise<QuoteItemRow[]> {
  return query<QuoteItemRow>('SELECT * FROM sal_quote_item WHERE quote_id = ?', [quoteId])
}

export async function createQuote(data: Partial<QuoteRow>, items: QuoteItemRow[]): Promise<number> {
  const quoteId = await insert(
    'INSERT INTO sal_quote (quote_no, customer_id, title, quote_date, total_amount, status, remark) VALUES (?, ?, ?, ?, ?, ?, ?)',
    [data.quote_no, data.customer_id, data.title, data.quote_date, data.total_amount, data.status || 1, data.remark]
  )
  for (const item of items) {
    await insert(
      'INSERT INTO sal_quote_item (quote_id, product_id, product_name, specification, unit, quantity, unit_price, discount_rate, amount) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)',
      [quoteId, item.product_id, item.product_name, item.specification, item.unit, item.quantity, item.unit_price, item.discount_rate || 100, item.amount]
    )
  }
  return quoteId
}

export async function updateQuoteStatus(id: number, status: number): Promise<number> {
  return update('UPDATE sal_quote SET status = ? WHERE id = ?', [status, id])
}

export async function softDeleteQuote(id: number): Promise<number> {
  return update('UPDATE sal_quote SET is_deleted = 1 WHERE id = ?', [id])
}

export async function findAllSalesOrders(): Promise<SalesOrderRow[]> {
  return query<SalesOrderRow>(`
    SELECT o.*, c.customer_name 
    FROM sal_sales_order o 
    LEFT JOIN sal_customer c ON o.customer_id = c.id 
    WHERE o.is_deleted = 0 
    ORDER BY o.created_at DESC
  `)
}

export async function findSalesOrderById(id: number): Promise<SalesOrderRow | null> {
  return queryOne<SalesOrderRow>('SELECT * FROM sal_sales_order WHERE id = ? AND is_deleted = 0', [id])
}

export async function findSalesOrderItems(orderId: number): Promise<SalesOrderItemRow[]> {
  return query<SalesOrderItemRow>('SELECT * FROM sal_sales_order_item WHERE order_id = ?', [orderId])
}

export async function createSalesOrder(data: Partial<SalesOrderRow>, items: SalesOrderItemRow[]): Promise<number> {
  const orderId = await insert(
    'INSERT INTO sal_sales_order (order_no, quote_id, customer_id, title, order_date, salesman_id, total_amount, status, remark) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)',
    [data.order_no, data.quote_id, data.customer_id, data.title, data.order_date, data.salesman_id, data.total_amount, data.status || 1, data.remark]
  )
  for (const item of items) {
    await insert(
      'INSERT INTO sal_sales_order_item (order_id, product_id, product_name, specification, unit, quantity, unit_price, discount_rate, amount, delivered_quantity) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, 0)',
      [orderId, item.product_id, item.product_name, item.specification, item.unit, item.quantity, item.unit_price, item.discount_rate || 100, item.amount]
    )
  }
  return orderId
}

export async function updateSalesOrderStatus(id: number, status: number): Promise<number> {
  return update('UPDATE sal_sales_order SET status = ? WHERE id = ?', [status, id])
}

export async function softDeleteSalesOrder(id: number): Promise<number> {
  return update('UPDATE sal_sales_order SET is_deleted = 1 WHERE id = ?', [id])
}

export async function findAllDeliveries(): Promise<DeliveryRow[]> {
  return query<DeliveryRow>(`
    SELECT d.*, c.customer_name, o.order_no 
    FROM sal_delivery d 
    LEFT JOIN sal_customer c ON d.customer_id = c.id 
    LEFT JOIN sal_sales_order o ON d.order_id = o.id 
    WHERE d.is_deleted = 0 
    ORDER BY d.created_at DESC
  `)
}

export async function findDeliveryById(id: number): Promise<DeliveryRow | null> {
  return queryOne<DeliveryRow>('SELECT * FROM sal_delivery WHERE id = ? AND is_deleted = 0', [id])
}

export async function findDeliveryItems(deliveryId: number): Promise<DeliveryItemRow[]> {
  return query<DeliveryItemRow>('SELECT * FROM sal_delivery_item WHERE delivery_id = ?', [deliveryId])
}

export async function createDelivery(data: Partial<DeliveryRow>, items: DeliveryItemRow[]): Promise<number> {
  const deliveryId = await insert(
    'INSERT INTO sal_delivery (delivery_no, order_id, customer_id, delivery_date, total_amount, status, remark) VALUES (?, ?, ?, ?, ?, ?, ?)',
    [data.delivery_no, data.order_id, data.customer_id, data.delivery_date, data.total_amount, data.status || 1, data.remark]
  )
  for (const item of items) {
    await insert(
      'INSERT INTO sal_delivery_item (delivery_id, order_item_id, product_id, product_name, specification, unit, quantity, unit_price, amount) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)',
      [deliveryId, item.order_item_id, item.product_id, item.product_name, item.specification, item.unit, item.quantity, item.unit_price, item.amount]
    )
    await update(
      'UPDATE sal_sales_order_item SET delivered_quantity = delivered_quantity + ? WHERE id = ?',
      [item.quantity, item.order_item_id]
    )
    await update(
      'UPDATE sal_product SET stock_quantity = stock_quantity - ? WHERE id = ?',
      [item.quantity, item.product_id]
    )
  }
  return deliveryId
}

export async function updateDeliveryStatus(id: number, status: number): Promise<number> {
  return update('UPDATE sal_delivery SET status = ? WHERE id = ?', [status, id])
}

export async function softDeleteDelivery(id: number): Promise<number> {
  return update('UPDATE sal_delivery SET is_deleted = 1 WHERE id = ?', [id])
}

export async function findAllSalesReturns(): Promise<SalesReturnRow[]> {
  return query<SalesReturnRow>(`
    SELECT r.*, c.customer_name, o.order_no 
    FROM sal_return r 
    LEFT JOIN sal_customer c ON r.customer_id = c.id 
    LEFT JOIN sal_sales_order o ON r.order_id = o.id 
    WHERE r.is_deleted = 0 
    ORDER BY r.created_at DESC
  `)
}

export async function findSalesReturnById(id: number): Promise<SalesReturnRow | null> {
  return queryOne<SalesReturnRow>('SELECT * FROM sal_return WHERE id = ? AND is_deleted = 0', [id])
}

export async function findSalesReturnItems(returnId: number): Promise<SalesReturnItemRow[]> {
  return query<SalesReturnItemRow>('SELECT * FROM sal_return_item WHERE return_id = ?', [returnId])
}

export async function createSalesReturn(data: Partial<SalesReturnRow>, items: SalesReturnItemRow[]): Promise<number> {
  const returnId = await insert(
    'INSERT INTO sal_return (return_no, order_id, customer_id, return_date, total_amount, status, reason, remark) VALUES (?, ?, ?, ?, ?, ?, ?, ?)',
    [data.return_no, data.order_id, data.customer_id, data.return_date, data.total_amount, data.status || 1, data.reason, data.remark]
  )
  for (const item of items) {
    await insert(
      'INSERT INTO sal_return_item (return_id, product_id, product_name, specification, unit, quantity, unit_price, amount) VALUES (?, ?, ?, ?, ?, ?, ?, ?)',
      [returnId, item.product_id, item.product_name, item.specification, item.unit, item.quantity, item.unit_price, item.amount]
    )
    await update(
      'UPDATE sal_product SET stock_quantity = stock_quantity + ? WHERE id = ?',
      [item.quantity, item.product_id]
    )
  }
  return returnId
}

export async function updateSalesReturnStatus(id: number, status: number): Promise<number> {
  return update('UPDATE sal_return SET status = ? WHERE id = ?', [status, id])
}

export async function softDeleteSalesReturn(id: number): Promise<number> {
  return update('UPDATE sal_return SET is_deleted = 1 WHERE id = ?', [id])
}

export async function findAllReceipts(): Promise<ReceiptRow[]> {
  return query<ReceiptRow>(`
    SELECT r.*, c.customer_name, o.order_no 
    FROM sal_receipt r 
    LEFT JOIN sal_customer c ON r.customer_id = c.id 
    LEFT JOIN sal_sales_order o ON r.order_id = o.id 
    WHERE r.is_deleted = 0 
    ORDER BY r.created_at DESC
  `)
}

export async function findReceiptById(id: number): Promise<ReceiptRow | null> {
  return queryOne<ReceiptRow>('SELECT * FROM sal_receipt WHERE id = ? AND is_deleted = 0', [id])
}

export async function createReceipt(data: Partial<ReceiptRow>): Promise<number> {
  return insert(
    'INSERT INTO sal_receipt (receipt_no, order_id, customer_id, receipt_date, receipt_amount, receipt_method, remark) VALUES (?, ?, ?, ?, ?, ?, ?)',
    [data.receipt_no, data.order_id, data.customer_id, data.receipt_date, data.receipt_amount, data.receipt_method, data.remark]
  )
}

export async function softDeleteReceipt(id: number): Promise<number> {
  return update('UPDATE sal_receipt SET is_deleted = 1 WHERE id = ?', [id])
}

export async function getSalesStatistics(startDate: string, endDate: string): Promise<any> {
  const result = await queryOne(`
    SELECT 
      COUNT(*) as order_count,
      SUM(total_amount) as total_sales,
      COUNT(DISTINCT customer_id) as customer_count
    FROM sal_sales_order 
    WHERE is_deleted = 0 AND status >= 2 
    AND order_date BETWEEN ? AND ?
  `, [startDate, endDate])
  return result
}

export async function getSalesByEmployee(startDate: string, endDate: string): Promise<any[]> {
  return query(`
    SELECT 
      o.salesman_id,
      COUNT(*) as order_count,
      SUM(o.total_amount) as total_sales
    FROM sal_sales_order o
    WHERE o.is_deleted = 0 AND o.status >= 2
    AND o.order_date BETWEEN ? AND ?
    GROUP BY o.salesman_id
    ORDER BY total_sales DESC
  `, [startDate, endDate])
}

export async function getSalesByProduct(startDate: string, endDate: string): Promise<any[]> {
  return query(`
    SELECT 
      i.product_id,
      i.product_name,
      SUM(i.quantity) as total_quantity,
      SUM(i.amount) as total_sales
    FROM sal_sales_order_item i
    INNER JOIN sal_sales_order o ON i.order_id = o.id
    WHERE o.is_deleted = 0 AND o.status >= 2
    AND o.order_date BETWEEN ? AND ?
    GROUP BY i.product_id, i.product_name
    ORDER BY total_sales DESC
    LIMIT 10
  `, [startDate, endDate])
}
