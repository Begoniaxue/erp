import { query, queryOne, insert, update } from '../db.js'

export interface StocktakeRow {
  id: number
  stocktake_no: string
  warehouse_id: number
  stocktake_type: string
  stocktake_date: string
  operator_id: number
  status: number
  profit_quantity: number
  loss_quantity: number
  profit_amount: number
  loss_amount: number
  remark: string
  is_deleted: number
  created_at: string
  updated_at: string
}

export interface StocktakeItemRow {
  id: number
  stocktake_id: number
  material_id: number
  material_name: string
  specification: string
  unit: string
  system_quantity: number
  actual_quantity: number
  diff_quantity: number
  unit_price: number
  diff_amount: number
  batch_no: string
  location_id: number
}

export async function findAllStocktakes(): Promise<StocktakeRow[]> {
  return query<StocktakeRow>(`
    SELECT s.*, w.warehouse_name
    FROM inv_stocktake s 
    LEFT JOIN inv_warehouse w ON s.warehouse_id = w.id 
    WHERE s.is_deleted = 0 
    ORDER BY s.created_at DESC
  `)
}

export async function findStocktakeById(id: number): Promise<StocktakeRow | null> {
  return queryOne<StocktakeRow>('SELECT * FROM inv_stocktake WHERE id = ? AND is_deleted = 0', [id])
}

export async function findStocktakeByNo(stocktakeNo: string): Promise<StocktakeRow | null> {
  return queryOne<StocktakeRow>('SELECT * FROM inv_stocktake WHERE stocktake_no = ? AND is_deleted = 0', [stocktakeNo])
}

export async function findStocktakeItems(stocktakeId: number): Promise<StocktakeItemRow[]> {
  return query<StocktakeItemRow>(`
    SELECT it.*, l.location_name
    FROM inv_stocktake_item it 
    LEFT JOIN inv_location l ON it.location_id = l.id 
    WHERE it.stocktake_id = ?
  `, [stocktakeId])
}

export async function createStocktake(data: Partial<StocktakeRow>, items: StocktakeItemRow[]): Promise<number> {
  const stocktakeId = await insert(
    'INSERT INTO inv_stocktake (stocktake_no, warehouse_id, stocktake_type, stocktake_date, operator_id, status, profit_quantity, loss_quantity, profit_amount, loss_amount, remark) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)',
    [data.stocktake_no, data.warehouse_id, data.stocktake_type, data.stocktake_date, data.operator_id, data.status || 1, data.profit_quantity || 0, data.loss_quantity || 0, data.profit_amount || 0, data.loss_amount || 0, data.remark]
  )
  for (const item of items) {
    await insert(
      'INSERT INTO inv_stocktake_item (stocktake_id, material_id, material_name, specification, unit, system_quantity, actual_quantity, diff_quantity, unit_price, diff_amount, batch_no, location_id) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)',
      [stocktakeId, item.material_id, item.material_name, item.specification, item.unit, item.system_quantity, item.actual_quantity || 0, item.diff_quantity || 0, item.unit_price, item.diff_amount || 0, item.batch_no, item.location_id]
    )
  }
  return stocktakeId
}

export async function updateStocktake(id: number, data: Partial<StocktakeRow>, items: StocktakeItemRow[]): Promise<number> {
  const result = await update(
    'UPDATE inv_stocktake SET warehouse_id = ?, stocktake_type = ?, stocktake_date = ?, operator_id = ?, profit_quantity = ?, loss_quantity = ?, profit_amount = ?, loss_amount = ?, remark = ? WHERE id = ?',
    [data.warehouse_id, data.stocktake_type, data.stocktake_date, data.operator_id, data.profit_quantity, data.loss_quantity, data.profit_amount, data.loss_amount, data.remark, id]
  )
  await update('DELETE FROM inv_stocktake_item WHERE stocktake_id = ?', [id])
  for (const item of items) {
    await insert(
      'INSERT INTO inv_stocktake_item (stocktake_id, material_id, material_name, specification, unit, system_quantity, actual_quantity, diff_quantity, unit_price, diff_amount, batch_no, location_id) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)',
      [id, item.material_id, item.material_name, item.specification, item.unit, item.system_quantity, item.actual_quantity, item.diff_quantity, item.unit_price, item.diff_amount, item.batch_no, item.location_id]
    )
  }
  return result
}

export async function updateStocktakeStatus(id: number, status: number): Promise<number> {
  return update('UPDATE inv_stocktake SET status = ? WHERE id = ?', [status, id])
}

export async function softDeleteStocktake(id: number): Promise<number> {
  return update('UPDATE inv_stocktake SET is_deleted = 1 WHERE id = ?', [id])
}
