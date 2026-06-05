import { query, queryOne, insert, update } from '../db.js'

export interface ScrapRow {
  id: number
  scrap_no: string
  warehouse_id: number
  scrap_reason: string
  scrap_date: string
  operator_id: number
  status: number
  total_quantity: number
  total_amount: number
  remark: string
  is_deleted: number
  created_at: string
  updated_at: string
}

export interface ScrapItemRow {
  id: number
  scrap_id: number
  material_id: number
  material_name: string
  specification: string
  unit: string
  quantity: number
  unit_price: number
  amount: number
  batch_no: string
  location_id: number
}

export async function findAllScraps(): Promise<ScrapRow[]> {
  return query<ScrapRow>(`
    SELECT s.*, w.warehouse_name
    FROM inv_scrap s 
    LEFT JOIN inv_warehouse w ON s.warehouse_id = w.id 
    WHERE s.is_deleted = 0 
    ORDER BY s.created_at DESC
  `)
}

export async function findScrapById(id: number): Promise<ScrapRow | null> {
  return queryOne<ScrapRow>('SELECT * FROM inv_scrap WHERE id = ? AND is_deleted = 0', [id])
}

export async function findScrapByNo(scrapNo: string): Promise<ScrapRow | null> {
  return queryOne<ScrapRow>('SELECT * FROM inv_scrap WHERE scrap_no = ? AND is_deleted = 0', [scrapNo])
}

export async function findScrapItems(scrapId: number): Promise<ScrapItemRow[]> {
  return query<ScrapItemRow>(`
    SELECT it.*, l.location_name
    FROM inv_scrap_item it 
    LEFT JOIN inv_location l ON it.location_id = l.id 
    WHERE it.scrap_id = ?
  `, [scrapId])
}

export async function createScrap(data: Partial<ScrapRow>, items: ScrapItemRow[]): Promise<number> {
  const scrapId = await insert(
    'INSERT INTO inv_scrap (scrap_no, warehouse_id, scrap_reason, scrap_date, operator_id, status, total_quantity, total_amount, remark) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)',
    [data.scrap_no, data.warehouse_id, data.scrap_reason, data.scrap_date, data.operator_id, data.status || 1, data.total_quantity || 0, data.total_amount || 0, data.remark]
  )
  for (const item of items) {
    await insert(
      'INSERT INTO inv_scrap_item (scrap_id, material_id, material_name, specification, unit, quantity, unit_price, amount, batch_no, location_id) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)',
      [scrapId, item.material_id, item.material_name, item.specification, item.unit, item.quantity, item.unit_price, item.amount, item.batch_no, item.location_id]
    )
  }
  return scrapId
}

export async function updateScrap(id: number, data: Partial<ScrapRow>, items: ScrapItemRow[]): Promise<number> {
  const result = await update(
    'UPDATE inv_scrap SET warehouse_id = ?, scrap_reason = ?, scrap_date = ?, operator_id = ?, total_quantity = ?, total_amount = ?, remark = ? WHERE id = ?',
    [data.warehouse_id, data.scrap_reason, data.scrap_date, data.operator_id, data.total_quantity, data.total_amount, data.remark, id]
  )
  await update('DELETE FROM inv_scrap_item WHERE scrap_id = ?', [id])
  for (const item of items) {
    await insert(
      'INSERT INTO inv_scrap_item (scrap_id, material_id, material_name, specification, unit, quantity, unit_price, amount, batch_no, location_id) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)',
      [id, item.material_id, item.material_name, item.specification, item.unit, item.quantity, item.unit_price, item.amount, item.batch_no, item.location_id]
    )
  }
  return result
}

export async function updateScrapStatus(id: number, status: number): Promise<number> {
  return update('UPDATE inv_scrap SET status = ? WHERE id = ?', [status, id])
}

export async function softDeleteScrap(id: number): Promise<number> {
  return update('UPDATE inv_scrap SET is_deleted = 1 WHERE id = ?', [id])
}
