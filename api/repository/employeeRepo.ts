import { query, queryOne, insert, update } from '../db.js'
import { extractDate } from '../utils/date.js'

export interface EmployeeRow {
  id: number
  emp_name: string
  emp_no: string
  gender: string | null
  phone: string | null
  email: string | null
  dept_id: number
  position: string | null
  hire_date: string | null
  status: number
  is_deleted: number
  created_at: string
  updated_at: string
}

export async function findEmployees(params: {
  page: number; pageSize: number; deptId?: number; status?: number; keyword?: string
}): Promise<{ list: EmployeeRow[]; total: number }> {
  const { page, pageSize, deptId, status, keyword } = params
  let where = 'WHERE e.is_deleted = 0'
  const values: any[] = []

  if (deptId) {
    where += ' AND e.dept_id = ?'
    values.push(deptId)
  }
  if (status !== undefined && status !== null) {
    where += ' AND e.status = ?'
    values.push(status)
  }
  if (keyword) {
    where += ' AND (e.emp_name LIKE ? OR e.emp_no LIKE ? OR e.phone LIKE ?)'
    values.push(`%${keyword}%`, `%${keyword}%`, `%${keyword}%`)
  }

  const countRow = await queryOne<any>(`SELECT COUNT(*) as total FROM sys_employee e ${where}`, values)
  const total = countRow?.total || 0

  const offset = (page - 1) * pageSize
  const limit = Math.max(1, Math.min(100, Number(pageSize)))
  const offsetNum = Math.max(0, Number(offset))
  const list = await query<EmployeeRow>(
    `SELECT e.*, d.dept_name FROM sys_employee e LEFT JOIN sys_dept d ON e.dept_id = d.id ${where} ORDER BY e.created_at DESC LIMIT ${limit} OFFSET ${offsetNum}`,
    values
  )

  return { list, total }
}

export async function findEmployeeById(id: number): Promise<EmployeeRow | null> {
  return queryOne<EmployeeRow>(
    'SELECT e.*, d.dept_name FROM sys_employee e LEFT JOIN sys_dept d ON e.dept_id = d.id WHERE e.id = ? AND e.is_deleted = 0',
    [id]
  )
}

export async function findEmployeeByEmpNo(empNo: string): Promise<EmployeeRow | null> {
  return queryOne<EmployeeRow>('SELECT * FROM sys_employee WHERE emp_no = ? AND is_deleted = 0', [empNo])
}

export async function createEmployee(data: {
  emp_name: string; emp_no: string; gender?: string; phone?: string; email?: string;
  dept_id: number; position?: string; hire_date?: string
}): Promise<number> {
  return insert(
    'INSERT INTO sys_employee (emp_name, emp_no, gender, phone, email, dept_id, position, hire_date, status) VALUES (?, ?, ?, ?, ?, ?, ?, ?, 1)',
    [data.emp_name, data.emp_no, data.gender || null, data.phone || null, data.email || null, data.dept_id, data.position || null, extractDate(data.hire_date)]
  )
}

export async function updateEmployee(id: number, data: {
  emp_name: string; emp_no: string; gender?: string; phone?: string; email?: string;
  dept_id: number; position?: string; hire_date?: string; status?: number
}): Promise<number> {
  return update(
    'UPDATE sys_employee SET emp_name = ?, emp_no = ?, gender = ?, phone = ?, email = ?, dept_id = ?, position = ?, hire_date = ?, status = ? WHERE id = ?',
    [data.emp_name, data.emp_no, data.gender || null, data.phone || null, data.email || null, data.dept_id, data.position || null, extractDate(data.hire_date), data.status ?? 1, id]
  )
}

export async function updateEmployeeStatus(id: number, status: number): Promise<number> {
  return update('UPDATE sys_employee SET status = ? WHERE id = ?', [status, id])
}

export async function softDeleteEmployee(id: number): Promise<number> {
  return update('UPDATE sys_employee SET is_deleted = 1 WHERE id = ?', [id])
}

export async function countEmployees(): Promise<number> {
  const row = await queryOne<any>('SELECT COUNT(*) as count FROM sys_employee WHERE is_deleted = 0 AND status = 1')
  return row?.count || 0
}

export interface AttachmentRow {
  id: number
  emp_id: number
  file_name: string
  file_path: string
  file_size: number
  file_type: string | null
  is_deleted: number
  created_at: string
}

export async function findAttachments(empId: number): Promise<AttachmentRow[]> {
  return query<AttachmentRow>('SELECT * FROM emp_attachment WHERE emp_id = ? AND is_deleted = 0 ORDER BY created_at DESC', [empId])
}

export async function createAttachment(data: { emp_id: number; file_name: string; file_path: string; file_size: number; file_type: string }): Promise<number> {
  return insert(
    'INSERT INTO emp_attachment (emp_id, file_name, file_path, file_size, file_type) VALUES (?, ?, ?, ?, ?)',
    [data.emp_id, data.file_name, data.file_path, data.file_size, data.file_type]
  )
}

export async function softDeleteAttachment(id: number): Promise<number> {
  return update('UPDATE emp_attachment SET is_deleted = 1 WHERE id = ?', [id])
}
