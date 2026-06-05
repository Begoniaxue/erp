import { query, queryOne, insert, update } from '../db.js'

export interface LossStatisticsRow {
  id: number
  stat_date: string
  work_order_id: number
  product_id: number
  material_id: number
  material_name: string
  specification: string
  unit: string
  used_quantity: number
  standard_quantity: number
  loss_quantity: number
  loss_rate: number
  loss_amount: number
  loss_reason: string
}

export async function findAllLossStatistics(): Promise<LossStatisticsRow[]> {
  return query<LossStatisticsRow>(`
    SELECT l.*, w.work_order_no, p.product_name 
    FROM mrp_loss_statistics l 
    LEFT JOIN mrp_work_order w ON l.work_order_id = w.id 
    LEFT JOIN inv_material p ON l.product_id = p.id 
    ORDER BY l.stat_date DESC, l.id DESC
  `)
}

export async function findLossStatisticsById(id: number): Promise<LossStatisticsRow | null> {
  return queryOne<LossStatisticsRow>('SELECT * FROM mrp_loss_statistics WHERE id = ?', [id])
}

export async function findLossStatisticsByWorkOrderId(workOrderId: number): Promise<LossStatisticsRow[]> {
  return query<LossStatisticsRow>(`
    SELECT l.*, p.product_name 
    FROM mrp_loss_statistics l 
    LEFT JOIN inv_material p ON l.product_id = p.id 
    WHERE l.work_order_id = ? 
    ORDER BY l.stat_date DESC, l.id DESC
  `, [workOrderId])
}

export async function findLossStatisticsByMaterialId(materialId: number): Promise<LossStatisticsRow[]> {
  return query<LossStatisticsRow>(`
    SELECT l.*, w.work_order_no, p.product_name 
    FROM mrp_loss_statistics l 
    LEFT JOIN mrp_work_order w ON l.work_order_id = w.id 
    LEFT JOIN inv_material p ON l.product_id = p.id 
    WHERE l.material_id = ? 
    ORDER BY l.stat_date DESC, l.id DESC
  `, [materialId])
}

export async function findLossStatisticsByDateRange(startDate: string, endDate: string): Promise<LossStatisticsRow[]> {
  return query<LossStatisticsRow>(`
    SELECT l.*, w.work_order_no, p.product_name 
    FROM mrp_loss_statistics l 
    LEFT JOIN mrp_work_order w ON l.work_order_id = w.id 
    LEFT JOIN inv_material p ON l.product_id = p.id 
    WHERE l.stat_date BETWEEN ? AND ? 
    ORDER BY l.stat_date DESC, l.id DESC
  `, [startDate, endDate])
}

export async function findLossStatisticsByProductId(productId: number): Promise<LossStatisticsRow[]> {
  return query<LossStatisticsRow>(`
    SELECT l.*, w.work_order_no 
    FROM mrp_loss_statistics l 
    LEFT JOIN mrp_work_order w ON l.work_order_id = w.id 
    WHERE l.product_id = ? 
    ORDER BY l.stat_date DESC, l.id DESC
  `, [productId])
}

export async function createLossStatistics(data: Partial<LossStatisticsRow>): Promise<number> {
  const fields = Object.keys(data)
  const values = Object.values(data)
  const placeholders = fields.map(() => '?').join(', ')
  return insert(`INSERT INTO mrp_loss_statistics (${fields.join(', ')}) VALUES (${placeholders})`, values)
}

export async function updateLossStatistics(id: number, data: Partial<LossStatisticsRow>): Promise<number> {
  const fields = Object.keys(data).filter(f => f !== 'id').map(f => `${f} = ?`).join(', ')
  const values = [...Object.values(data).filter((_, i) => Object.keys(data)[i] !== 'id'), id]
  return update(`UPDATE mrp_loss_statistics SET ${fields} WHERE id = ?`, values)
}

export async function deleteLossStatistics(id: number): Promise<number> {
  return update('DELETE FROM mrp_loss_statistics WHERE id = ?', [id])
}

export async function getLossStatisticsSummary(workOrderId?: number, materialId?: number, productId?: number, startDate?: string, endDate?: string): Promise<{ total_used_quantity: number, total_standard_quantity: number, total_loss_quantity: number, avg_loss_rate: number, total_loss_amount: number }[]> {
  let sql = `
    SELECT 
      COALESCE(SUM(used_quantity), 0) as total_used_quantity,
      COALESCE(SUM(standard_quantity), 0) as total_standard_quantity,
      COALESCE(SUM(loss_quantity), 0) as total_loss_quantity,
      COALESCE(AVG(loss_rate), 0) as avg_loss_rate,
      COALESCE(SUM(loss_amount), 0) as total_loss_amount
    FROM mrp_loss_statistics 
    WHERE 1 = 1
  `
  const params: any[] = []
  if (workOrderId) {
    sql += ' AND work_order_id = ?'
    params.push(workOrderId)
  }
  if (materialId) {
    sql += ' AND material_id = ?'
    params.push(materialId)
  }
  if (productId) {
    sql += ' AND product_id = ?'
    params.push(productId)
  }
  if (startDate && endDate) {
    sql += ' AND stat_date BETWEEN ? AND ?'
    params.push(startDate, endDate)
  }
  return query(sql, params)
}

export async function getLossStatisticsByMaterialGroup(startDate?: string, endDate?: string): Promise<{ material_id: number, material_name: string, specification: string, unit: string, total_used_quantity: number, total_standard_quantity: number, total_loss_quantity: number, avg_loss_rate: number, total_loss_amount: number }[]> {
  let sql = `
    SELECT 
      material_id,
      material_name,
      specification,
      unit,
      COALESCE(SUM(used_quantity), 0) as total_used_quantity,
      COALESCE(SUM(standard_quantity), 0) as total_standard_quantity,
      COALESCE(SUM(loss_quantity), 0) as total_loss_quantity,
      COALESCE(AVG(loss_rate), 0) as avg_loss_rate,
      COALESCE(SUM(loss_amount), 0) as total_loss_amount
    FROM mrp_loss_statistics 
    WHERE 1 = 1
  `
  const params: any[] = []
  if (startDate && endDate) {
    sql += ' AND stat_date BETWEEN ? AND ?'
    params.push(startDate, endDate)
  }
  sql += ' GROUP BY material_id, material_name, specification, unit ORDER BY total_loss_quantity DESC'
  return query(sql, params)
}
