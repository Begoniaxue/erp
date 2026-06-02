import { query, queryOne, insert, update } from '../db.js'

export interface DeptRow {
  id: number
  parent_id: number
  dept_name: string
  leader: string | null
  sort: number
  status: number
  is_deleted: number
  created_at: string
  updated_at: string
}

export async function findAllDepts(): Promise<DeptRow[]> {
  return query<DeptRow>('SELECT * FROM sys_dept WHERE is_deleted = 0 ORDER BY sort ASC')
}

export async function findDeptById(id: number): Promise<DeptRow | null> {
  return queryOne<DeptRow>('SELECT * FROM sys_dept WHERE id = ? AND is_deleted = 0', [id])
}

export async function createDept(data: { parent_id: number; dept_name: string; leader?: string; sort: number }): Promise<number> {
  return insert(
    'INSERT INTO sys_dept (parent_id, dept_name, leader, sort, status) VALUES (?, ?, ?, ?, 1)',
    [data.parent_id, data.dept_name, data.leader || null, data.sort]
  )
}

export async function updateDept(id: number, data: { parent_id: number; dept_name: string; leader?: string; sort: number; status: number }): Promise<number> {
  return update(
    'UPDATE sys_dept SET parent_id = ?, dept_name = ?, leader = ?, sort = ?, status = ? WHERE id = ?',
    [data.parent_id, data.dept_name, data.leader || null, data.sort, data.status, id]
  )
}

export async function updateDeptStatus(id: number, status: number): Promise<number> {
  return update('UPDATE sys_dept SET status = ? WHERE id = ?', [status, id])
}

export async function softDeleteDept(id: number): Promise<number> {
  return update('UPDATE sys_dept SET is_deleted = 1 WHERE id = ?', [id])
}

export async function findChildDepts(parentId: number): Promise<DeptRow[]> {
  return query<DeptRow>('SELECT * FROM sys_dept WHERE parent_id = ? AND is_deleted = 0', [parentId])
}

export async function countDeptEmployees(deptId: number): Promise<number> {
  const row = await queryOne<any>('SELECT COUNT(*) as count FROM sys_employee WHERE dept_id = ? AND is_deleted = 0', [deptId])
  return row?.count || 0
}
