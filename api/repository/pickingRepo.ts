import { query, queryOne, insert, update } from '../db.js'

export interface PickingRow {
  id: number
  picking_no: string
  work_order_id: number
  warehouse_id: number
  picking_date: string
  operator_id: number
  total_quantity: number
  total_amount: number
  status: number
  remark: string
  is_deleted: number
  created_at: string
  updated_at: string
}

export interface PickingItemRow {
  id: number
  picking_id: number
  material_id: number
  material_name: string
  specification: string
  unit: string
  required_quantity: number
  actual_quantity: number
  unit_price: number
  amount: number
  batch_no: string
  location_id: number
  remark: string
}

export async function findAllPickings(): Promise<PickingRow[]> {
  return query<PickingRow>(`
    SELECT p.*, w.work_order_no, wh.warehouse_name 
    FROM mrp_picking p 
    LEFT JOIN mrp_work_order w ON p.work_order_id = w.id 
    LEFT JOIN inv_warehouse wh ON p.warehouse_id = wh.id 
    WHERE p.is_deleted = 0 
    ORDER BY p.created_at DESC
  `)
}

export async function findPickingById(id: number): Promise<PickingRow | null> {
  return queryOne<PickingRow>('SELECT * FROM mrp_picking WHERE id = ? AND is_deleted = 0', [id])
}

export async function findPickingByNo(pickingNo: string): Promise<PickingRow | null> {
  return queryOne<PickingRow>('SELECT * FROM mrp_picking WHERE picking_no = ? AND is_deleted = 0', [pickingNo])
}

export async function findPickingsByWorkOrderId(workOrderId: number): Promise<PickingRow[]> {
  return query<PickingRow>('SELECT * FROM mrp_picking WHERE work_order_id = ? AND is_deleted = 0 ORDER BY created_at DESC', [workOrderId])
}

export async function findPickingItems(pickingId: number): Promise<PickingItemRow[]> {
  return query<PickingItemRow>(`
    SELECT pi.*, l.location_name 
    FROM mrp_picking_item pi 
    LEFT JOIN inv_location l ON pi.location_id = l.id 
    WHERE pi.picking_id = ? 
    ORDER BY pi.id ASC
  `, [pickingId])
}

export async function findPickingWithItemsById(id: number): Promise<(PickingRow & { items: PickingItemRow[] }) | null> {
  const picking = await findPickingById(id)
  if (!picking) return null
  const items = await findPickingItems(id)
  return { ...picking, items }
}

export async function createPicking(data: Partial<PickingRow>, items: PickingItemRow[]): Promise<number> {
  const pickingId = await insert(
    'INSERT INTO mrp_picking (picking_no, work_order_id, warehouse_id, picking_date, operator_id, total_quantity, total_amount, status, remark) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)',
    [data.picking_no, data.work_order_id, data.warehouse_id, data.picking_date, data.operator_id, data.total_quantity || 0, data.total_amount || 0, data.status || 1, data.remark]
  )
  for (const item of items) {
    await insert(
      'INSERT INTO mrp_picking_item (picking_id, material_id, material_name, specification, unit, required_quantity, actual_quantity, unit_price, amount, batch_no, location_id, remark) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)',
      [pickingId, item.material_id, item.material_name, item.specification, item.unit, item.required_quantity, item.actual_quantity, item.unit_price, item.amount, item.batch_no, item.location_id, item.remark]
    )
  }
  return pickingId
}

export async function updatePicking(id: number, data: Partial<PickingRow>, items: PickingItemRow[]): Promise<number> {
  const fields = Object.keys(data).filter(f => f !== 'id').map(f => `${f} = ?`).join(', ')
  const values = [...Object.values(data).filter((_, i) => Object.keys(data)[i] !== 'id'), id]
  const result = await update(`UPDATE mrp_picking SET ${fields} WHERE id = ?`, values)
  
  await update('DELETE FROM mrp_picking_item WHERE picking_id = ?', [id])
  for (const item of items) {
    await insert(
      'INSERT INTO mrp_picking_item (picking_id, material_id, material_name, specification, unit, required_quantity, actual_quantity, unit_price, amount, batch_no, location_id, remark) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)',
      [id, item.material_id, item.material_name, item.specification, item.unit, item.required_quantity, item.actual_quantity, item.unit_price, item.amount, item.batch_no, item.location_id, item.remark]
    )
  }
  return result
}

export async function updatePickingStatus(id: number, status: number): Promise<number> {
  return update('UPDATE mrp_picking SET status = ? WHERE id = ?', [status, id])
}

export async function softDeletePicking(id: number): Promise<number> {
  return update('UPDATE mrp_picking SET is_deleted = 1 WHERE id = ?', [id])
}
