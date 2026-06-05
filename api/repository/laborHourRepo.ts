import { query, queryOne, insert, update } from '../db.js'

export interface LaborHourRow {
  id: number
  work_order_id: number
  process_id: number
  workcenter_id: number
  operator_id: number
  operator_name: string
  work_date: string
  start_time: string
  end_time: string
  work_hour: number
  overtime_hour: number
  input_quantity: number
  good_quantity: number
  bad_quantity: number
  cost: number
  remark: string
  is_deleted: number
  created_at: string
  updated_at: string
}

export async function findAllLaborHours(): Promise<LaborHourRow[]> {
  return query<LaborHourRow>(`
    SELECT l.*, w.work_order_no, p.process_name, wc.workcenter_name 
    FROM mrp_labor_hour l 
    LEFT JOIN mrp_work_order w ON l.work_order_id = w.id 
    LEFT JOIN mrp_process p ON l.process_id = p.id 
    LEFT JOIN mrp_workcenter wc ON l.workcenter_id = wc.id 
    WHERE l.is_deleted = 0 
    ORDER BY l.work_date DESC, l.created_at DESC
  `)
}

export async function findLaborHourById(id: number): Promise<LaborHourRow | null> {
  return queryOne<LaborHourRow>('SELECT * FROM mrp_labor_hour WHERE id = ? AND is_deleted = 0', [id])
}

export async function findLaborHoursByWorkOrderId(workOrderId: number): Promise<LaborHourRow[]> {
  return query<LaborHourRow>(`
    SELECT l.*, p.process_name, wc.workcenter_name 
    FROM mrp_labor_hour l 
    LEFT JOIN mrp_process p ON l.process_id = p.id 
    LEFT JOIN mrp_workcenter wc ON l.workcenter_id = wc.id 
    WHERE l.work_order_id = ? AND l.is_deleted = 0 
    ORDER BY l.work_date DESC, l.created_at DESC
  `, [workOrderId])
}

export async function findLaborHoursByOperatorId(operatorId: number): Promise<LaborHourRow[]> {
  return query<LaborHourRow>(`
    SELECT l.*, w.work_order_no, p.process_name, wc.workcenter_name 
    FROM mrp_labor_hour l 
    LEFT JOIN mrp_work_order w ON l.work_order_id = w.id 
    LEFT JOIN mrp_process p ON l.process_id = p.id 
    LEFT JOIN mrp_workcenter wc ON l.workcenter_id = wc.id 
    WHERE l.operator_id = ? AND l.is_deleted = 0 
    ORDER BY l.work_date DESC, l.created_at DESC
  `, [operatorId])
}

export async function findLaborHoursByDateRange(startDate: string, endDate: string): Promise<LaborHourRow[]> {
  return query<LaborHourRow>(`
    SELECT l.*, w.work_order_no, p.process_name, wc.workcenter_name 
    FROM mrp_labor_hour l 
    LEFT JOIN mrp_work_order w ON l.work_order_id = w.id 
    LEFT JOIN mrp_process p ON l.process_id = p.id 
    LEFT JOIN mrp_workcenter wc ON l.workcenter_id = wc.id 
    WHERE l.work_date BETWEEN ? AND ? AND l.is_deleted = 0 
    ORDER BY l.work_date DESC, l.created_at DESC
  `, [startDate, endDate])
}

export async function findLaborHoursByWorkcenterId(workcenterId: number): Promise<LaborHourRow[]> {
  return query<LaborHourRow>(`
    SELECT l.*, w.work_order_no, p.process_name 
    FROM mrp_labor_hour l 
    LEFT JOIN mrp_work_order w ON l.work_order_id = w.id 
    LEFT JOIN mrp_process p ON l.process_id = p.id 
    WHERE l.workcenter_id = ? AND l.is_deleted = 0 
    ORDER BY l.work_date DESC, l.created_at DESC
  `, [workcenterId])
}

export async function createLaborHour(data: Partial<LaborHourRow>): Promise<number> {
  const fields = Object.keys(data)
  const values = Object.values(data)
  const placeholders = fields.map(() => '?').join(', ')
  return insert(`INSERT INTO mrp_labor_hour (${fields.join(', ')}) VALUES (${placeholders})`, values)
}

export async function updateLaborHour(id: number, data: Partial<LaborHourRow>): Promise<number> {
  const fields = Object.keys(data).filter(f => f !== 'id').map(f => `${f} = ?`).join(', ')
  const values = [...Object.values(data).filter((_, i) => Object.keys(data)[i] !== 'id'), id]
  return update(`UPDATE mrp_labor_hour SET ${fields} WHERE id = ?`, values)
}

export async function softDeleteLaborHour(id: number): Promise<number> {
  return update('UPDATE mrp_labor_hour SET is_deleted = 1 WHERE id = ?', [id])
}

export async function getLaborHourStatistics(workOrderId?: number, operatorId?: number, startDate?: string, endDate?: string): Promise<{ total_work_hour: number, total_overtime_hour: number, total_input_quantity: number, total_good_quantity: number, total_bad_quantity: number, total_cost: number }[]> {
  let sql = `
    SELECT 
      COALESCE(SUM(work_hour), 0) as total_work_hour,
      COALESCE(SUM(overtime_hour), 0) as total_overtime_hour,
      COALESCE(SUM(input_quantity), 0) as total_input_quantity,
      COALESCE(SUM(good_quantity), 0) as total_good_quantity,
      COALESCE(SUM(bad_quantity), 0) as total_bad_quantity,
      COALESCE(SUM(cost), 0) as total_cost
    FROM mrp_labor_hour 
    WHERE is_deleted = 0
  `
  const params: any[] = []
  if (workOrderId) {
    sql += ' AND work_order_id = ?'
    params.push(workOrderId)
  }
  if (operatorId) {
    sql += ' AND operator_id = ?'
    params.push(operatorId)
  }
  if (startDate && endDate) {
    sql += ' AND work_date BETWEEN ? AND ?'
    params.push(startDate, endDate)
  }
  return query(sql, params)
}
