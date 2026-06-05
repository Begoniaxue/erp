import { query, queryOne, insert, update } from '../db.js'

export interface StockInRow {
  id: number
  in_no: string
  in_type: string
  warehouse_id: number
  supplier_id: number
  order_no: string
  total_quantity: number
  total_amount: number
  in_date: string
  operator_id: number
  status: number
  remark: string
  is_deleted: number
  created_at: string
  updated_at: string
}

export interface StockInItemRow {
  id: number
  in_id: number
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

export async function findAllStockIns(): Promise<StockInRow[]> {
  return query<StockInRow>(`
    SELECT i.*, w.warehouse_name, s.supplier_name
    FROM inv_stock_in i 
    LEFT JOIN inv_warehouse w ON i.warehouse_id = w.id 
    LEFT JOIN pur_supplier s ON i.supplier_id = s.id 
    WHERE i.is_deleted = 0 
    ORDER BY i.created_at DESC
  `)
}

export async function findStockInById(id: number): Promise<StockInRow | null> {
  return queryOne<StockInRow>('SELECT * FROM inv_stock_in WHERE id = ? AND is_deleted = 0', [id])
}

export async function findStockInByNo(inNo: string): Promise<StockInRow | null> {
  return queryOne<StockInRow>('SELECT * FROM inv_stock_in WHERE in_no = ? AND is_deleted = 0', [inNo])
}

export async function findStockInItems(inId: number): Promise<StockInItemRow[]> {
  return query<StockInItemRow>(`
    SELECT it.*, l.location_name
    FROM inv_stock_in_item it 
    LEFT JOIN inv_location l ON it.location_id = l.id 
    WHERE it.in_id = ?
  `, [inId])
}

export async function createStockIn(data: Partial<StockInRow>, items: Omit<StockInItemRow, 'id' | 'in_id'>[]): Promise<number> {
  const inId = await insert(
    'INSERT INTO inv_stock_in (in_no, in_type, warehouse_id, supplier_id, order_no, total_quantity, total_amount, in_date, operator_id, status, remark) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)',
    [data.in_no, data.in_type, data.warehouse_id, data.supplier_id, data.order_no, data.total_quantity || 0, data.total_amount || 0, data.in_date, data.operator_id, data.status || 1, data.remark]
  )
  for (const item of items) {
    await insert(
      'INSERT INTO inv_stock_in_item (in_id, material_id, material_name, specification, unit, quantity, unit_price, amount, batch_no, location_id, remark) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)',
      [inId, item.material_id, item.material_name, item.specification, item.unit, item.quantity, item.unit_price, item.amount, item.batch_no, item.location_id, item.remark]
    )
  }
  return inId
}

export async function updateStockIn(id: number, data: Partial<StockInRow>, items: StockInItemRow[]): Promise<number> {
  const result = await update(
    'UPDATE inv_stock_in SET in_type = ?, warehouse_id = ?, supplier_id = ?, order_no = ?, total_quantity = ?, total_amount = ?, in_date = ?, operator_id = ?, remark = ? WHERE id = ?',
    [data.in_type, data.warehouse_id, data.supplier_id, data.order_no, data.total_quantity, data.total_amount, data.in_date, data.operator_id, data.remark, id]
  )
  await update('DELETE FROM inv_stock_in_item WHERE in_id = ?', [id])
  for (const item of items) {
    await insert(
      'INSERT INTO inv_stock_in_item (in_id, material_id, material_name, specification, unit, quantity, unit_price, amount, batch_no, location_id, remark) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)',
      [id, item.material_id, item.material_name, item.specification, item.unit, item.quantity, item.unit_price, item.amount, item.batch_no, item.location_id, item.remark]
    )
  }
  return result
}

export async function updateStockInStatus(id: number, status: number): Promise<number> {
  return update('UPDATE inv_stock_in SET status = ? WHERE id = ?', [status, id])
}

export async function softDeleteStockIn(id: number): Promise<number> {
  return update('UPDATE inv_stock_in SET is_deleted = 1 WHERE id = ?', [id])
}
