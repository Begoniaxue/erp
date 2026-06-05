import { query, queryOne, insert, update } from '../db.js'

export interface WorkcenterRow {
  id: number
  workcenter_code: string
  workcenter_name: string
  workcenter_type: string
  capacity: number
  capacity_unit: string
  manager: string
  sort: number
  status: number
  is_deleted: number
  created_at: string
  updated_at: string
}

export interface ProcessRow {
  id: number
  process_code: string
  process_name: string
  workcenter_id: number
  standard_hour: number
  standard_cost: number
  sort: number
  status: number
  is_deleted: number
  created_at: string
  updated_at: string
}

export async function findAllWorkcenters(): Promise<WorkcenterRow[]> {
  return query<WorkcenterRow>('SELECT * FROM mrp_workcenter WHERE is_deleted = 0 ORDER BY sort ASC, created_at DESC')
}

export async function findWorkcenterById(id: number): Promise<WorkcenterRow | null> {
  return queryOne<WorkcenterRow>('SELECT * FROM mrp_workcenter WHERE id = ? AND is_deleted = 0', [id])
}

export async function findWorkcenterByCode(code: string): Promise<WorkcenterRow | null> {
  return queryOne<WorkcenterRow>('SELECT * FROM mrp_workcenter WHERE workcenter_code = ? AND is_deleted = 0', [code])
}

export async function createWorkcenter(data: Partial<WorkcenterRow>): Promise<number> {
  const fields = Object.keys(data)
  const values = Object.values(data)
  const placeholders = fields.map(() => '?').join(', ')
  return insert(`INSERT INTO mrp_workcenter (${fields.join(', ')}) VALUES (${placeholders})`, values)
}

export async function updateWorkcenter(id: number, data: Partial<WorkcenterRow>): Promise<number> {
  const fields = Object.keys(data).map(f => `${f} = ?`).join(', ')
  const values = [...Object.values(data), id]
  return update(`UPDATE mrp_workcenter SET ${fields} WHERE id = ?`, values)
}

export async function softDeleteWorkcenter(id: number): Promise<number> {
  return update('UPDATE mrp_workcenter SET is_deleted = 1 WHERE id = ?', [id])
}

export async function findAllProcesses(): Promise<ProcessRow[]> {
  return query<ProcessRow>(`
    SELECT p.*, w.workcenter_name 
    FROM mrp_process p 
    LEFT JOIN mrp_workcenter w ON p.workcenter_id = w.id 
    WHERE p.is_deleted = 0 
    ORDER BY p.sort ASC, p.created_at DESC
  `)
}

export async function findProcessById(id: number): Promise<ProcessRow | null> {
  return queryOne<ProcessRow>('SELECT * FROM mrp_process WHERE id = ? AND is_deleted = 0', [id])
}

export async function findProcessByCode(code: string): Promise<ProcessRow | null> {
  return queryOne<ProcessRow>('SELECT * FROM mrp_process WHERE process_code = ? AND is_deleted = 0', [code])
}

export async function findProcessesByWorkcenterId(workcenterId: number): Promise<ProcessRow[]> {
  return query<ProcessRow>('SELECT * FROM mrp_process WHERE workcenter_id = ? AND is_deleted = 0 ORDER BY sort ASC', [workcenterId])
}

export async function createProcess(data: Partial<ProcessRow>): Promise<number> {
  const fields = Object.keys(data)
  const values = Object.values(data)
  const placeholders = fields.map(() => '?').join(', ')
  return insert(`INSERT INTO mrp_process (${fields.join(', ')}) VALUES (${placeholders})`, values)
}

export async function updateProcess(id: number, data: Partial<ProcessRow>): Promise<number> {
  const fields = Object.keys(data).map(f => `${f} = ?`).join(', ')
  const values = [...Object.values(data), id]
  return update(`UPDATE mrp_process SET ${fields} WHERE id = ?`, values)
}

export async function softDeleteProcess(id: number): Promise<number> {
  return update('UPDATE mrp_process SET is_deleted = 1 WHERE id = ?', [id])
}
