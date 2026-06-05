import { query, queryOne, insert, update } from '../db.js'

export interface StockOutRow {
  id: number
  out_no: string
  out_type: string
  warehouse_id: number
  customer_id: number
  order_no: string
  total_quantity: number
  total_amount: number
  out_date: string
  operator_id: number
  status: number
  remark: string
  is_deleted: number
  created_at: string
  updated_at: string
}

export interface StockOutItemRow {
  id: number
  out_id: number
  material_id: number
  material_name: string
  specification: string
  unit: string
  quantity: number
  unit_price: number
  amount: number
  batch_no: string
  location_id: number
  remark: string
}

export async function findAllStockOuts(): Promise<StockOutRow[]> {
  return query<StockOutRow>(`
    SELECT o.*, w.warehouse_name, c.customer_name
    FROM inv_stock_out o 
    LEFT JOIN inv_warehouse w ON o.warehouse_id = w.id 
    LEFT JOIN sal_customer c ON o.customer_id = c.id 
    WHERE o.is_deleted = 0 
    ORDER BY o.created_at DESC
  `)
}

export async function findStockOutById(id: number): Promise<StockOutRow | null> {
  return queryOne<StockOutRow>('SELECT * FROM inv_stock_out WHERE id = ? AND is_deleted = 0', [id])
}

export async function findStockOutByNo(outNo: string): Promise<StockOutRow | null> {
  return queryOne<StockOutRow>('SELECT * FROM inv_stock_out WHERE out_no = ? AND is_deleted = 0', [outNo])
}

export async function findStockOutItems(outId: number): Promise<StockOutItemRow[]> {
  return query<StockOutItemRow>(`
    SELECT it.*, l.location_name
    FROM inv_stock_out_item it 
    LEFT JOIN inv_location l ON it.location_id = l.id 
    WHERE it.out_id = ?
  `, [outId])
}

export async function createStockOut(data: Partial<StockOutRow>, items: StockOutItemRow[]): Promise<number> {
  const outId = await insert(
    'INSERT INTO inv_stock_out (out_no, out_type, warehouse_id, customer_id, order_no, total_quantity, total_amount, out_date, operator_id, status, remark) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)',
    [data.out_no, data.out_type, data.warehouse_id, data.customer_id, data.order_no, data.total_quantity || 0, data.total_amount || 0, data.out_date, data.operator_id, data.status || 1, data.remark]
  )
  for (const item of items) {
    await insert(
      'INSERT INTO inv_stock_out_item (out_id, material_id, material_name, specification, unit, quantity, unit_price, amount, batch_no, location_id, remark) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)',
      [outId, item.material_id, item.material_name, item.specification, item.unit, item.quantity, item.unit_price, item.amount, item.batch_no, item.location_id, item.remark]
    )
  }
  return outId
}

export async function updateStockOut(id: number, data: Partial<StockOutRow>, items: StockOutItemRow[]): Promise<number> {
  const result = await update(
    'UPDATE inv_stock_out SET out_type = ?, warehouse_id = ?, customer_id = ?, order_no = ?, total_quantity = ?, total_amount = ?, out_date = ?, operator_id = ?, remark = ? WHERE id = ?',
    [data.out_type, data.warehouse_id, data.customer_id, data.order_no, data.total_quantity, data.total_amount, data.out_date, data.operator_id, data.remark, id]
  )
  await update('DELETE FROM inv_stock_out_item WHERE out_id = ?', [id])
  for (const item of items) {
    await insert(
      'INSERT INTO inv_stock_out_item (out_id, material_id, material_name, specification, unit, quantity, unit_price, amount, batch_no, location_id, remark) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)',
      [id, item.material_id, item.material_name, item.specification, item.unit, item.quantity, item.unit_price, item.amount, item.batch_no, item.location_id, item.remark]
    )
  }
  return result
}

export async function updateStockOutStatus(id: number, status: number): Promise<number> {
  return update('UPDATE inv_stock_out SET status = ? WHERE id = ?', [status, id])
}

export async function softDeleteStockOut(id: number): Promise<number> {
  return update('UPDATE inv_stock_out SET is_deleted = 1 WHERE id = ?', [id])
}
