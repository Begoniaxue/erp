import { query, queryOne, insert, update } from '../db.js'

export interface TransferRow {
  id: number
  transfer_no: string
  out_warehouse_id: number
  in_warehouse_id: number
  total_quantity: number
  transfer_date: string
  operator_id: number
  status: number
  remark: string
  is_deleted: number
  created_at: string
  updated_at: string
}

export interface TransferItemRow {
  id: number
  transfer_id: number
  material_id: number
  material_name: string
  specification: string
  unit: string
  quantity: number
  unit_price: number
  amount: number
  batch_no: string
  out_location_id: number
  in_location_id: number
}

export async function findAllTransfers(): Promise<TransferRow[]> {
  return query<TransferRow>(`
    SELECT t.*, ow.warehouse_name as out_warehouse_name, iw.warehouse_name as in_warehouse_name
    FROM inv_transfer t 
    LEFT JOIN inv_warehouse ow ON t.out_warehouse_id = ow.id 
    LEFT JOIN inv_warehouse iw ON t.in_warehouse_id = iw.id 
    WHERE t.is_deleted = 0 
    ORDER BY t.created_at DESC
  `)
}

export async function findTransferById(id: number): Promise<TransferRow | null> {
  return queryOne<TransferRow>('SELECT * FROM inv_transfer WHERE id = ? AND is_deleted = 0', [id])
}

export async function findTransferByNo(transferNo: string): Promise<TransferRow | null> {
  return queryOne<TransferRow>('SELECT * FROM inv_transfer WHERE transfer_no = ? AND is_deleted = 0', [transferNo])
}

export async function findTransferItems(transferId: number): Promise<TransferItemRow[]> {
  return query<TransferItemRow>(`
    SELECT it.*, ol.location_name as out_location_name, il.location_name as in_location_name
    FROM inv_transfer_item it 
    LEFT JOIN inv_location ol ON it.out_location_id = ol.id 
    LEFT JOIN inv_location il ON it.in_location_id = il.id 
    WHERE it.transfer_id = ?
  `, [transferId])
}

export async function createTransfer(data: Partial<TransferRow>, items: TransferItemRow[]): Promise<number> {
  const transferId = await insert(
    'INSERT INTO inv_transfer (transfer_no, out_warehouse_id, in_warehouse_id, total_quantity, transfer_date, operator_id, status, remark) VALUES (?, ?, ?, ?, ?, ?, ?, ?)',
    [data.transfer_no, data.out_warehouse_id, data.in_warehouse_id, data.total_quantity || 0, data.transfer_date, data.operator_id, data.status || 1, data.remark]
  )
  for (const item of items) {
    await insert(
      'INSERT INTO inv_transfer_item (transfer_id, material_id, material_name, specification, unit, quantity, unit_price, amount, batch_no, out_location_id, in_location_id) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)',
      [transferId, item.material_id, item.material_name, item.specification, item.unit, item.quantity, item.unit_price, item.amount, item.batch_no, item.out_location_id, item.in_location_id]
    )
  }
  return transferId
}

export async function updateTransfer(id: number, data: Partial<TransferRow>, items: TransferItemRow[]): Promise<number> {
  const result = await update(
    'UPDATE inv_transfer SET out_warehouse_id = ?, in_warehouse_id = ?, total_quantity = ?, transfer_date = ?, operator_id = ?, remark = ? WHERE id = ?',
    [data.out_warehouse_id, data.in_warehouse_id, data.total_quantity, data.transfer_date, data.operator_id, data.remark, id]
  )
  await update('DELETE FROM inv_transfer_item WHERE transfer_id = ?', [id])
  for (const item of items) {
    await insert(
      'INSERT INTO inv_transfer_item (transfer_id, material_id, material_name, specification, unit, quantity, unit_price, amount, batch_no, out_location_id, in_location_id) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)',
      [id, item.material_id, item.material_name, item.specification, item.unit, item.quantity, item.unit_price, item.amount, item.batch_no, item.out_location_id, item.in_location_id]
    )
  }
  return result
}

export async function updateTransferStatus(id: number, status: number): Promise<number> {
  return update('UPDATE inv_transfer SET status = ? WHERE id = ?', [status, id])
}

export async function softDeleteTransfer(id: number): Promise<number> {
  return update('UPDATE inv_transfer SET is_deleted = 1 WHERE id = ?', [id])
}
