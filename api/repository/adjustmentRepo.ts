import { query, queryOne, insert, update } from '../db.js'

export interface AdjustmentRow {
  id: number
  adjustment_no: string
  warehouse_id: number
  adjustment_type: string
  adjustment_date: string
  operator_id: number
  status: number
  total_quantity: number
  total_amount: number
  remark: string
  is_deleted: number
  created_at: string
  updated_at: string
}

export interface AdjustmentItemRow {
  id: number
  adjustment_id: number
  material_id: number
  material_name: string
  specification: string
  unit: string
  before_quantity: number
  adjust_quantity: number
  after_quantity: number
  unit_price: number
  adjust_amount: number
  batch_no: string
  location_id: number
}

export async function findAllAdjustments(): Promise<AdjustmentRow[]> {
  return query<AdjustmentRow>(`
    SELECT a.*, w.warehouse_name
    FROM inv_adjustment a 
    LEFT JOIN inv_warehouse w ON a.warehouse_id = w.id 
    WHERE a.is_deleted = 0 
    ORDER BY a.created_at DESC
  `)
}

export async function findAdjustmentById(id: number): Promise<AdjustmentRow | null> {
  return queryOne<AdjustmentRow>('SELECT * FROM inv_adjustment WHERE id = ? AND is_deleted = 0', [id])
}

export async function findAdjustmentByNo(adjustmentNo: string): Promise<AdjustmentRow | null> {
  return queryOne<AdjustmentRow>('SELECT * FROM inv_adjustment WHERE adjustment_no = ? AND is_deleted = 0', [adjustmentNo])
}

export async function findAdjustmentItems(adjustmentId: number): Promise<AdjustmentItemRow[]> {
  return query<AdjustmentItemRow>(`
    SELECT it.*, l.location_name
    FROM inv_adjustment_item it 
    LEFT JOIN inv_location l ON it.location_id = l.id 
    WHERE it.adjustment_id = ?
  `, [adjustmentId])
}

export async function createAdjustment(data: Partial<AdjustmentRow>, items: AdjustmentItemRow[]): Promise<number> {
  const adjustmentId = await insert(
    'INSERT INTO inv_adjustment (adjustment_no, warehouse_id, adjustment_type, adjustment_date, operator_id, status, total_quantity, total_amount, remark) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)',
    [data.adjustment_no, data.warehouse_id, data.adjustment_type, data.adjustment_date, data.operator_id, data.status || 1, data.total_quantity || 0, data.total_amount || 0, data.remark]
  )
  for (const item of items) {
    await insert(
      'INSERT INTO inv_adjustment_item (adjustment_id, material_id, material_name, specification, unit, before_quantity, adjust_quantity, after_quantity, unit_price, adjust_amount, batch_no, location_id) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)',
      [adjustmentId, item.material_id, item.material_name, item.specification, item.unit, item.before_quantity, item.adjust_quantity, item.after_quantity, item.unit_price, item.adjust_amount, item.batch_no, item.location_id]
    )
  }
  return adjustmentId
}

export async function updateAdjustment(id: number, data: Partial<AdjustmentRow>, items: AdjustmentItemRow[]): Promise<number> {
  const result = await update(
    'UPDATE inv_adjustment SET warehouse_id = ?, adjustment_type = ?, adjustment_date = ?, operator_id = ?, total_quantity = ?, total_amount = ?, remark = ? WHERE id = ?',
    [data.warehouse_id, data.adjustment_type, data.adjustment_date, data.operator_id, data.total_quantity, data.total_amount, data.remark, id]
  )
  await update('DELETE FROM inv_adjustment_item WHERE adjustment_id = ?', [id])
  for (const item of items) {
    await insert(
      'INSERT INTO inv_adjustment_item (adjustment_id, material_id, material_name, specification, unit, before_quantity, adjust_quantity, after_quantity, unit_price, adjust_amount, batch_no, location_id) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)',
      [id, item.material_id, item.material_name, item.specification, item.unit, item.before_quantity, item.adjust_quantity, item.after_quantity, item.unit_price, item.adjust_amount, item.batch_no, item.location_id]
    )
  }
  return result
}

export async function updateAdjustmentStatus(id: number, status: number): Promise<number> {
  return update('UPDATE inv_adjustment SET status = ? WHERE id = ?', [status, id])
}

export async function softDeleteAdjustment(id: number): Promise<number> {
  return update('UPDATE inv_adjustment SET is_deleted = 1 WHERE id = ?', [id])
}
