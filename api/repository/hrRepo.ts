import { query, queryOne, insert, update } from '../db.js'
import { getCurrentISOString, extractDate } from '../utils/date.js'

export interface PositionRow {
  id: number
  position_code: string
  position_name: string
  dept_id: number | null
  dept_name?: string
  description: string
  requirement: string
  responsibility?: string
  sort: number
  status: number
  is_deleted: number
  created_at: string
  updated_at: string
}

export interface PositionLevelRow {
  id: number
  level_code: string
  level_name: string
  level_order: number
  level?: number
  salary_min?: number
  salary_max?: number
  salary_range?: string
  description: string
  sort: number
  status: number
  is_deleted: number
  created_at: string
  updated_at: string
}

export interface EmployeeDetailRow {
  id: number
  employee_id: number
  emp_id?: number
  detail_id?: number
  emp_no: string
  emp_name?: string
  dept_id?: number
  dept_name?: string
  position_id: number | null
  position_name?: string
  position_level_id: number | null
  level_name?: string
  birth_date: string | null
  birthday?: string | null
  id_card: string
  nationality: string
  ethnicity?: string
  education: string
  major: string
  graduate_school: string
  graduation_date: string | null
  emergency_contact: string
  emergency_phone: string
  emergency_relation: string | null
  address: string
  household_address?: string
  current_address?: string
  home_address?: string
  bank_name: string
  bank_account: string
  social_security_no: string
  housing_fund_no: string
  resume: string
  avatar_url: string
  remark: string
  is_deleted: number
  created_at: string
  updated_at: string
}

export interface ContractRow {
  id: number
  contract_no: string
  employee_id: number
  emp_id?: number
  emp_name: string
  contract_type: string
  start_date: string
  end_date: string | null
  probation_start: string | null
  probation_end: string | null
  probation_end_date?: string | null
  salary: number
  salary_amount?: number
  work_location: string
  work_place?: string
  position: string
  sign_date: string | null
  status: number
  attachment_url: string
  content?: string
  remark: string
  is_deleted: number
  created_at: string
  updated_at: string
}

export interface AttendanceInterfaceRow {
  id: number
  interface_name: string
  config_name?: string
  interface_type: string
  provider_type?: string
  api_url: string
  app_key: string
  app_secret: string
  access_token?: string
  sync_cron: string
  sync_interval?: number
  sync_frequency?: string
  last_sync_time: string | null
  is_connected?: boolean
  status: number
  remark: string
  is_deleted: number
  created_at: string
  updated_at: string
}

export interface ApprovalFlowRow {
  id: number
  flow_code: string
  flow_name: string
  flow_type: string
  description: string
  sort: number
  status: number
  node_count?: number
  is_deleted: number
  created_at: string
  updated_at: string
}

export interface ApprovalNodeRow {
  id: number
  flow_id: number
  node_code: string
  node_name: string
  node_type: string
  sort: number
  approve_type: string
  approver_type?: string
  approve_role: string
  approve_emp_id: number | null
  approve_emp_name: string
  approver_ids?: string | number[]
  approver_position_ids?: number[]
  condition_expr: string
  remark?: string
}

export interface ApprovalInstanceRow {
  id: number
  instance_no: string
  flow_id: number
  flow_name: string
  flow_type: string
  instance_type?: string
  business_id: number | null
  business_no: string | null
  title: string
  applicant_id: number
  applicant_name: string
  applicant_dept_id: number | null
  dept_id?: number | null
  current_node_id: number | null
  current_node_name: string
  current_node?: string
  urgency?: number
  status: number
  apply_time: string
  submitted_at?: string
  complete_time: string | null
  completed_at?: string | null
  form_data: any
  detail?: any
  nodes?: any[]
  is_deleted: number
  created_at: string
  updated_at: string
}

export interface ApprovalRecordRow {
  id: number
  instance_id: number
  node_id: number
  node_name: string
  approver_id: number | null
  approver_name: string
  action: string
  approve_remark: string
  comment?: string
  approve_time: string | null
  created_at?: string
  status: number
}

export interface LeaveRequestRow {
  id: number
  leave_no: string
  employee_id: number
  emp_id?: number
  emp_name: string
  dept_id: number | null
  dept_name?: string
  leave_type: string
  start_date: string
  start_period: string
  end_date: string
  end_period: string
  leave_days: number
  total_days?: number
  reason: string
  approval_instance_id: number | null
  status: number
  remark: string
  is_deleted: number
  created_at: string
  updated_at: string
}

export async function findAllPositions(params?: any): Promise<any[]> {
  let sql = `
    SELECT p.*, d.dept_name 
    FROM hr_position p 
    LEFT JOIN sys_dept d ON p.dept_id = d.id 
    WHERE p.is_deleted = 0
  `
  const values: any[] = []
  if (params?.keyword) {
    sql += ' AND (p.position_code LIKE ? OR p.position_name LIKE ?)'
    values.push(`%${params.keyword}%`, `%${params.keyword}%`)
  }
  if (params?.status !== undefined && params?.status !== null) {
    sql += ' AND p.status = ?'
    values.push(params.status)
  }
  sql += ' ORDER BY p.sort ASC, p.created_at DESC'
  const list = await query<any>(sql, values)
  const processedList = list.map((item: any) => ({
    ...item,
    responsibility: item.description || ''
  }))
  const total = processedList.length
  if (params?.page && params?.pageSize) {
    const start = (params.page - 1) * params.pageSize
    const pagedList = processedList.slice(start, start + params.pageSize)
    return { list: pagedList, total }
  }
  return { list: processedList, total }
}

export async function findPositionById(id: number): Promise<any | null> {
  const item = await queryOne<any>('SELECT * FROM hr_position WHERE id = ? AND is_deleted = 0', [id])
  if (!item) return null
  return {
    ...item,
    responsibility: item.description || ''
  }
}

export async function findPositionByCode(positionCode: string): Promise<PositionRow | null> {
  return queryOne<PositionRow>('SELECT * FROM hr_position WHERE position_code = ? AND is_deleted = 0', [positionCode])
}

export async function createPosition(data: any): Promise<number> {
  const dbData: any = {}
  if (data.position_code !== undefined) dbData.position_code = data.position_code
  if (data.position_name !== undefined) dbData.position_name = data.position_name
  if (data.dept_id !== undefined) dbData.dept_id = data.dept_id
  if (data.responsibility !== undefined) dbData.description = data.responsibility
  else if (data.description !== undefined) dbData.description = data.description
  if (data.requirement !== undefined) dbData.requirement = data.requirement
  if (data.sort !== undefined) dbData.sort = data.sort
  if (data.status !== undefined) dbData.status = data.status
  const fields = Object.keys(dbData)
  const values = Object.values(dbData)
  const placeholders = fields.map(() => '?').join(', ')
  return insert(`INSERT INTO hr_position (${fields.join(', ')}) VALUES (${placeholders})`, values)
}

export async function updatePosition(id: number, data: any): Promise<number> {
  const dbData: any = {}
  if (data.position_code !== undefined) dbData.position_code = data.position_code
  if (data.position_name !== undefined) dbData.position_name = data.position_name
  if (data.dept_id !== undefined) dbData.dept_id = data.dept_id
  if (data.responsibility !== undefined) dbData.description = data.responsibility
  else if (data.description !== undefined) dbData.description = data.description
  if (data.requirement !== undefined) dbData.requirement = data.requirement
  if (data.sort !== undefined) dbData.sort = data.sort
  if (data.status !== undefined) dbData.status = data.status
  if (Object.keys(dbData).length === 0) return 0
  const fields = Object.keys(dbData).map(f => `${f} = ?`).join(', ')
  const values = [...Object.values(dbData), id]
  return update(`UPDATE hr_position SET ${fields} WHERE id = ?`, values)
}

export async function softDeletePosition(id: number): Promise<number> {
  return update('UPDATE hr_position SET is_deleted = 1 WHERE id = ?', [id])
}

export async function findAllPositionLevels(params?: any): Promise<any[]> {
  let sql = `
    SELECT l.* 
    FROM hr_position_level l 
    WHERE l.is_deleted = 0
  `
  const values: any[] = []
  if (params?.keyword) {
    sql += ' AND (l.level_code LIKE ? OR l.level_name LIKE ?)'
    values.push(`%${params.keyword}%`, `%${params.keyword}%`)
  }
  if (params?.status !== undefined && params?.status !== null) {
    sql += ' AND l.status = ?'
    values.push(params.status)
  }
  sql += ' ORDER BY l.level_order ASC, l.created_at DESC'
  let list = await query<any>(sql, values)
  list = list.map((item: any) => {
    let salary_min = 0
    let salary_max = 0
    if (item.salary_range) {
      const parts = String(item.salary_range).split('-')
      if (parts.length === 2) {
        salary_min = Number(parts[0]) || 0
        salary_max = Number(parts[1]) || 0
      }
    }
    return {
      ...item,
      level: item.level_order || item.level || 1,
      salary_min,
      salary_max
    }
  })
  const total = list.length
  if (params?.page && params?.pageSize) {
    const start = (params.page - 1) * params.pageSize
    const pagedList = list.slice(start, start + params.pageSize)
    return { list: pagedList, total }
  }
  return { list, total }
}

export async function findPositionLevelById(id: number): Promise<any | null> {
  const item = await queryOne<PositionLevelRow>('SELECT * FROM hr_position_level WHERE id = ? AND is_deleted = 0', [id])
  if (!item) return null
  let salary_min = 0
  let salary_max = 0
  if (item.salary_range) {
    const parts = String(item.salary_range).split('-')
    if (parts.length === 2) {
      salary_min = Number(parts[0]) || 0
      salary_max = Number(parts[1]) || 0
    }
  }
  return {
    ...item,
    level: item.level_order || item.level || 1,
    salary_min,
    salary_max
  }
}

export async function createPositionLevel(data: any): Promise<number> {
  const dbData: any = {
    level_code: data.level_code,
    level_name: data.level_name,
    level_order: data.level || data.level_order || 0,
    description: data.description || '',
    sort: data.sort || 0,
    status: data.status ?? 1
  }
  if (data.salary_min !== undefined || data.salary_max !== undefined) {
    dbData.salary_range = `${data.salary_min || 0}-${data.salary_max || 0}`
  }
  const fields = Object.keys(dbData)
  const values = Object.values(dbData)
  const placeholders = fields.map(() => '?').join(', ')
  return insert(`INSERT INTO hr_position_level (${fields.join(', ')}) VALUES (${placeholders})`, values)
}

export async function updatePositionLevel(id: number, data: any): Promise<number> {
  const dbData: any = {}
  if (data.level_code !== undefined) dbData.level_code = data.level_code
  if (data.level_name !== undefined) dbData.level_name = data.level_name
  if (data.level !== undefined || data.level_order !== undefined) {
    dbData.level_order = data.level ?? data.level_order
  }
  if (data.description !== undefined) dbData.description = data.description
  if (data.sort !== undefined) dbData.sort = data.sort
  if (data.status !== undefined) dbData.status = data.status
  if (data.salary_min !== undefined || data.salary_max !== undefined) {
    const current = await findPositionLevelById(id)
    const min = data.salary_min ?? current?.salary_min ?? 0
    const max = data.salary_max ?? current?.salary_max ?? 0
    dbData.salary_range = `${min}-${max}`
  }
  if (Object.keys(dbData).length === 0) return 0
  const fields = Object.keys(dbData).map(f => `${f} = ?`).join(', ')
  const values = [...Object.values(dbData), id]
  return update(`UPDATE hr_position_level SET ${fields} WHERE id = ?`, values)
}

export async function softDeletePositionLevel(id: number): Promise<number> {
  return update('UPDATE hr_position_level SET is_deleted = 1 WHERE id = ?', [id])
}

export async function findAllEmployeeDetails(params?: any): Promise<any> {
  let sql = `
    SELECT 
      e.id, e.emp_no, e.emp_name, e.gender, e.phone, e.email, e.dept_id, 
      e.position, e.hire_date, e.regular_date, e.status, e.supervisor_id,
      d.dept_name,
      ed.id as detail_id, ed.employee_id, ed.position_id, ed.position_level_id,
      ed.birth_date, ed.id_card, ed.nationality, ed.education, ed.major,
      ed.graduate_school, ed.graduation_date, ed.emergency_contact, ed.emergency_phone, ed.emergency_relation, ed.address,
      ed.bank_name, ed.bank_account, ed.social_security_no, ed.housing_fund_no,
      ed.resume, ed.avatar_url, ed.remark,
      p.position_name as position_name_detail,
      pl.level_name
    FROM sys_employee e 
    LEFT JOIN sys_dept d ON e.dept_id = d.id 
    LEFT JOIN hr_employee_detail ed ON e.id = ed.employee_id AND ed.is_deleted = 0
    LEFT JOIN hr_position p ON ed.position_id = p.id
    LEFT JOIN hr_position_level pl ON ed.position_level_id = pl.id
    WHERE e.is_deleted = 0
  `
  const values: any[] = []
  if (params?.keyword) {
    sql += ' AND (e.emp_no LIKE ? OR e.emp_name LIKE ? OR e.phone LIKE ?)'
    values.push(`%${params.keyword}%`, `%${params.keyword}%`, `%${params.keyword}%`)
  }
  if (params?.dept_id) {
    sql += ' AND e.dept_id = ?'
    values.push(params.dept_id)
  }
  if (params?.position_id) {
    sql += ' AND ed.position_id = ?'
    values.push(params.position_id)
  }
  if (params?.status !== undefined && params?.status !== null) {
    sql += ' AND e.status = ?'
    values.push(params.status)
  }
  sql += ' ORDER BY e.created_at DESC'
  let list = await query<any>(sql, values)
  list = list.map((item: any) => {
    let genderNum = 1
    if (item.gender === '女' || item.gender === 0 || item.gender === '0') genderNum = 0
    else if (item.gender === '男' || item.gender === 1 || item.gender === '1') genderNum = 1
    return {
      ...item,
      emp_id: item.id,
      detail_id: item.detail_id,
      position_name: item.position_name_detail || item.position,
      level_id: item.position_level_id,
      level_name: item.level_name,
      birthday: item.birth_date,
      id_card: item.id_card,
      ethnicity: item.nationality,
      home_address: item.address,
      current_address: item.address,
      graduation_date: item.graduation_date,
      emergency_relation: item.emergency_relation,
      regular_date: item.regular_date,
      supervisor_id: item.supervisor_id,
      gender: genderNum
    }
  })
  const total = list.length
  if (params?.page && params?.pageSize) {
    const start = (params.page - 1) * params.pageSize
    const pagedList = list.slice(start, start + params.pageSize)
    return { list: pagedList, total }
  }
  return { list, total }
}

export async function findEmployeeDetailByEmpId(empId: number): Promise<any | null> {
  if (!empId || typeof empId !== 'number' || isNaN(empId)) {
    return null
  }
  const sql = `
    SELECT 
      e.id, e.emp_no, e.emp_name, e.gender, e.phone, e.email, e.dept_id, 
      e.position, e.hire_date, e.regular_date, e.status, e.supervisor_id,
      d.dept_name,
      ed.id as detail_id, ed.employee_id, ed.position_id, ed.position_level_id,
      ed.birth_date, ed.id_card, ed.nationality, ed.education, ed.major,
      ed.graduate_school, ed.graduation_date, ed.emergency_contact, ed.emergency_phone, ed.emergency_relation, ed.address,
      ed.bank_name, ed.bank_account, ed.social_security_no, ed.housing_fund_no,
      ed.resume, ed.avatar_url, ed.remark,
      p.position_name as position_name_detail,
      pl.level_name
    FROM sys_employee e 
    LEFT JOIN sys_dept d ON e.dept_id = d.id 
    LEFT JOIN hr_employee_detail ed ON e.id = ed.employee_id AND ed.is_deleted = 0
    LEFT JOIN hr_position p ON ed.position_id = p.id
    LEFT JOIN hr_position_level pl ON ed.position_level_id = pl.id
    WHERE e.id = ? AND e.is_deleted = 0
  `
  const item = await queryOne<any>(sql, [empId])
  if (!item) return null
  let genderNum = 1
  if (item.gender === '女' || item.gender === 0 || item.gender === '0') genderNum = 0
  else if (item.gender === '男' || item.gender === 1 || item.gender === '1') genderNum = 1
  return {
    ...item,
    emp_id: item.id,
    detail_id: item.detail_id,
    position_name: item.position_name_detail || item.position,
    level_id: item.position_level_id,
    level_name: item.level_name,
    birthday: item.birth_date,
    id_card: item.id_card,
    ethnicity: item.nationality,
    home_address: item.address,
    current_address: item.address,
    graduation_date: item.graduation_date,
    emergency_relation: item.emergency_relation,
    regular_date: item.regular_date,
    supervisor_id: item.supervisor_id,
    gender: genderNum
  }
}

export async function findEmployeeDetailById(id: number): Promise<EmployeeDetailRow | null> {
  return queryOne<EmployeeDetailRow>('SELECT * FROM hr_employee_detail WHERE id = ? AND is_deleted = 0', [id])
}

export async function createEmployeeDetail(data: any): Promise<number> {
  let employeeId = data.emp_id || data.employee_id

  if (!employeeId && (data.emp_name || data.emp_no || data.dept_id)) {
    let genderStr = '男'
    if (data.gender !== undefined) {
      if (data.gender === 1 || data.gender === '1' || data.gender === '男') genderStr = '男'
      else if (data.gender === 0 || data.gender === '0' || data.gender === '女') genderStr = '女'
      else genderStr = String(data.gender)
    }

    let positionName = ''
    if (data.position_id) {
      const pos = await queryOne<any>('SELECT position_name FROM hr_position WHERE id = ?', [data.position_id])
      positionName = pos?.position_name || data.position || ''
    } else if (data.position) {
      positionName = data.position
    }

    const empDbData: any = {
      emp_name: data.emp_name || '',
      emp_no: data.emp_no || `EMP${Date.now()}`,
      gender: genderStr,
      phone: data.phone || '',
      email: data.email || '',
      dept_id: data.dept_id || 0,
      position: positionName,
      hire_date: extractDate(data.hire_date),
      regular_date: extractDate(data.regular_date),
      status: data.status ?? 1,
      supervisor_id: data.supervisor_id || null
    }

    if (empDbData.emp_no && empDbData.emp_name) {
      const existing = await queryOne<any>('SELECT id FROM sys_employee WHERE emp_no = ? AND is_deleted = 0', [empDbData.emp_no])
      if (existing) {
        employeeId = existing.id
        const empFields = Object.keys(empDbData).filter(k => empDbData[k] !== undefined && empDbData[k] !== null && empDbData[k] !== '')
        if (empFields.length > 0) {
          const setClause = empFields.map(f => `${f} = ?`).join(', ')
          const empValues = [...empFields.map(f => empDbData[f]), employeeId]
          await update(`UPDATE sys_employee SET ${setClause} WHERE id = ?`, empValues)
        }
      } else {
        const empFields = Object.keys(empDbData)
        const empValues = Object.values(empDbData)
        const placeholders = empFields.map(() => '?').join(', ')
        employeeId = await insert(`INSERT INTO sys_employee (${empFields.join(', ')}) VALUES (${placeholders})`, empValues)
      }
    }
  }

  if (!employeeId) {
    throw new Error('员工基本信息不完整，请填写姓名、工号、部门')
  }

  const dbData: any = {
    employee_id: employeeId,
    emp_no: data.emp_no || '',
    position_id: data.position_id || null,
    position_level_id: data.level_id || data.position_level_id || null,
    birth_date: extractDate(data.birthday ?? data.birth_date),
    id_card: data.id_card || '',
    nationality: data.ethnicity || data.nationality || '',
    education: data.education || '',
    major: data.major || '',
    graduate_school: data.school || data.graduate_school || '',
    emergency_contact: data.emergency_contact || '',
    emergency_phone: data.emergency_phone || '',
    address: data.home_address || data.current_address || data.address || '',
    remark: data.remark || ''
  }
  const existing = await queryOne<any>('SELECT id FROM hr_employee_detail WHERE employee_id = ? AND is_deleted = 0', [dbData.employee_id])
  if (existing) {
    return updateEmployeeDetail(existing.id, data)
  }
  const fields = Object.keys(dbData)
  const values = Object.values(dbData)
  const placeholders = fields.map(() => '?').join(', ')
  const detailId = await insert(`INSERT INTO hr_employee_detail (${fields.join(', ')}) VALUES (${placeholders})`, values)
  if (data.dept_id !== undefined || data.status !== undefined || data.hire_date !== undefined || data.regular_date !== undefined || data.supervisor_id !== undefined || data.emp_name !== undefined || data.phone !== undefined || data.email !== undefined || data.gender !== undefined) {
    const empUpdate: any = {}
    if (data.dept_id !== undefined) empUpdate.dept_id = data.dept_id
    if (data.status !== undefined) empUpdate.status = data.status
    if (data.hire_date !== undefined) empUpdate.hire_date = extractDate(data.hire_date)
    if (data.regular_date !== undefined) empUpdate.regular_date = extractDate(data.regular_date)
    if (data.supervisor_id !== undefined) empUpdate.supervisor_id = data.supervisor_id || null
    if (data.emp_name !== undefined) empUpdate.emp_name = data.emp_name
    if (data.phone !== undefined) empUpdate.phone = data.phone
    if (data.email !== undefined) empUpdate.email = data.email
    if (data.gender !== undefined) {
      let g = '男'
      if (data.gender === 1 || data.gender === '1' || data.gender === '男') g = '男'
      else if (data.gender === 0 || data.gender === '0' || data.gender === '女') g = '女'
      else g = String(data.gender)
      empUpdate.gender = g
    }
    if (Object.keys(empUpdate).length > 0) {
      const fields = Object.keys(empUpdate).map(f => `${f} = ?`).join(', ')
      const values = [...Object.values(empUpdate), dbData.employee_id]
      await update(`UPDATE sys_employee SET ${fields} WHERE id = ?`, values)
    }
  }
  return detailId
}

export async function updateEmployeeDetail(id: number, data: any): Promise<number> {
  const dbData: any = {}
  if (data.emp_no !== undefined) dbData.emp_no = data.emp_no
  if (data.position_id !== undefined) dbData.position_id = data.position_id
  if (data.level_id !== undefined || data.position_level_id !== undefined) {
    dbData.position_level_id = data.level_id ?? data.position_level_id
  }
  if (data.birthday !== undefined || data.birth_date !== undefined) {
    dbData.birth_date = extractDate(data.birthday ?? data.birth_date)
  }
  if (data.id_card !== undefined) dbData.id_card = data.id_card
  if (data.ethnicity !== undefined || data.nationality !== undefined) {
    dbData.nationality = data.ethnicity ?? data.nationality
  }
  if (data.education !== undefined) dbData.education = data.education
  if (data.major !== undefined) dbData.major = data.major
  if (data.school !== undefined || data.graduate_school !== undefined) {
    dbData.graduate_school = data.school ?? data.graduate_school
  }
  if (data.graduation_date !== undefined) {
    dbData.graduation_date = extractDate(data.graduation_date)
  }
  if (data.emergency_contact !== undefined) dbData.emergency_contact = data.emergency_contact
  if (data.emergency_phone !== undefined) dbData.emergency_phone = data.emergency_phone
  if (data.emergency_relation !== undefined) dbData.emergency_relation = data.emergency_relation
  if (data.home_address !== undefined || data.current_address !== undefined || data.address !== undefined) {
    dbData.address = data.home_address ?? data.current_address ?? data.address
  }
  if (data.remark !== undefined) dbData.remark = data.remark

  let result = 0
  if (Object.keys(dbData).length > 0) {
    const fields = Object.keys(dbData).map(f => `${f} = ?`).join(', ')
    const values = [...Object.values(dbData), id]
    result = await update(`UPDATE hr_employee_detail SET ${fields} WHERE id = ?`, values)
  }
  const detail = await findEmployeeDetailById(id)
  const empId = detail?.employee_id
  if (empId && (data.dept_id !== undefined || data.status !== undefined || data.hire_date !== undefined || data.regular_date !== undefined || data.supervisor_id !== undefined || data.emp_name !== undefined || data.phone !== undefined || data.email !== undefined || data.gender !== undefined)) {
    const empUpdate: any = {}
    if (data.dept_id !== undefined) empUpdate.dept_id = data.dept_id
    if (data.status !== undefined) empUpdate.status = data.status
    if (data.hire_date !== undefined) empUpdate.hire_date = extractDate(data.hire_date)
    if (data.regular_date !== undefined) empUpdate.regular_date = extractDate(data.regular_date)
    if (data.supervisor_id !== undefined) empUpdate.supervisor_id = data.supervisor_id || null
    if (data.emp_name !== undefined) empUpdate.emp_name = data.emp_name
    if (data.phone !== undefined) empUpdate.phone = data.phone
    if (data.email !== undefined) empUpdate.email = data.email
    if (data.gender !== undefined) {
      let g = '男'
      if (data.gender === 1 || data.gender === '1' || data.gender === '男') g = '男'
      else if (data.gender === 0 || data.gender === '0' || data.gender === '女') g = '女'
      else g = String(data.gender)
      empUpdate.gender = g
    }
    if (Object.keys(empUpdate).length > 0) {
      const fields = Object.keys(empUpdate).map(f => `${f} = ?`).join(', ')
      const values = [...Object.values(empUpdate), empId]
      await update(`UPDATE sys_employee SET ${fields} WHERE id = ?`, values)
      result = 1
    }
  }
  if (!empId && data.emp_id) {
    const empUpdate: any = {}
    if (data.dept_id !== undefined) empUpdate.dept_id = data.dept_id
    if (data.status !== undefined) empUpdate.status = data.status
    if (data.hire_date !== undefined) empUpdate.hire_date = extractDate(data.hire_date)
    if (data.regular_date !== undefined) empUpdate.regular_date = extractDate(data.regular_date)
    if (data.supervisor_id !== undefined) empUpdate.supervisor_id = data.supervisor_id || null
    if (data.emp_name !== undefined) empUpdate.emp_name = data.emp_name
    if (data.phone !== undefined) empUpdate.phone = data.phone
    if (data.email !== undefined) empUpdate.email = data.email
    if (data.gender !== undefined) {
      let g = '男'
      if (data.gender === 1 || data.gender === '1' || data.gender === '男') g = '男'
      else if (data.gender === 0 || data.gender === '0' || data.gender === '女') g = '女'
      else g = String(data.gender)
      empUpdate.gender = g
    }
    if (Object.keys(empUpdate).length > 0) {
      const fields = Object.keys(empUpdate).map(f => `${f} = ?`).join(', ')
      const values = [...Object.values(empUpdate), data.emp_id]
      await update(`UPDATE sys_employee SET ${fields} WHERE id = ?`, values)
      result = 1
    }
  }
  return result
}

export async function softDeleteEmployeeDetail(id: number): Promise<number> {
  const detail = await findEmployeeDetailById(id)
  if (detail?.employee_id) {
    await update('UPDATE sys_employee SET is_deleted = 1 WHERE id = ?', [detail.employee_id])
  }
  return update('UPDATE hr_employee_detail SET is_deleted = 1 WHERE id = ?', [id])
}

export async function softDeleteEmployeeProfileByEmpId(empId: number): Promise<number> {
  await update('UPDATE sys_employee SET is_deleted = 1 WHERE id = ?', [empId])
  return update('UPDATE hr_employee_detail SET is_deleted = 1 WHERE employee_id = ?', [empId])
}

export async function findAllContracts(params?: any): Promise<any> {
  let sql = `
    SELECT c.*, e.emp_name, e.emp_no 
    FROM hr_contract c 
    LEFT JOIN sys_employee e ON c.employee_id = e.id 
    WHERE c.is_deleted = 0
  `
  const values: any[] = []
  if (params?.keyword) {
    sql += ' AND (c.contract_no LIKE ? OR e.emp_name LIKE ?)'
    values.push(`%${params.keyword}%`, `%${params.keyword}%`)
  }
  if (params?.contract_type) {
    sql += ' AND c.contract_type = ?'
    values.push(params.contract_type)
  }
  if (params?.status !== undefined && params?.status !== null) {
    sql += ' AND c.status = ?'
    values.push(params.status)
  }
  sql += ' ORDER BY c.created_at DESC'
  let list = await query<any>(sql, values)
  list = list.map((item: any) => ({
    ...item,
    emp_id: item.employee_id,
    probation_end_date: item.probation_end,
    work_location: item.work_location || item.work_place,
    salary: item.salary || item.salary_amount
  }))
  const total = list.length
  if (params?.page && params?.pageSize) {
    const start = (params.page - 1) * params.pageSize
    const pagedList = list.slice(start, start + params.pageSize)
    return { list: pagedList, total }
  }
  return { list, total }
}

export async function findContractById(id: number): Promise<any | null> {
  const sql = `
    SELECT c.*, e.emp_name, e.emp_no 
    FROM hr_contract c 
    LEFT JOIN sys_employee e ON c.employee_id = e.id 
    WHERE c.id = ? AND c.is_deleted = 0
  `
  const item = await queryOne<any>(sql, [id])
  if (!item) return null
  return {
    ...item,
    emp_id: item.employee_id,
    probation_end_date: item.probation_end,
    work_location: item.work_location || item.work_place,
    salary: item.salary || item.salary_amount
  }
}

export async function findContractsByEmpId(empId: number): Promise<any[]> {
  const list = await query<ContractRow>('SELECT * FROM hr_contract WHERE employee_id = ? AND is_deleted = 0 ORDER BY created_at DESC', [empId])
  return list.map((item: any) => ({
    ...item,
    emp_id: item.employee_id,
    probation_end_date: item.probation_end,
    work_location: item.work_location || item.work_place,
    salary: item.salary || item.salary_amount
  }))
}

export async function findExpiringContracts(days: number): Promise<any[]> {
  const sql = `
    SELECT c.*, e.emp_name, e.emp_no 
    FROM hr_contract c 
    LEFT JOIN sys_employee e ON c.employee_id = e.id 
    WHERE c.is_deleted = 0 AND c.status = 1 
    AND c.end_date IS NOT NULL 
    AND c.end_date <= DATE_ADD(CURDATE(), INTERVAL ? DAY)
    AND c.end_date >= CURDATE()
    ORDER BY c.end_date ASC
  `
  const list = await query<any>(sql, [days])
  return list.map((item: any) => ({
    ...item,
    emp_id: item.employee_id,
    probation_end_date: item.probation_end,
    work_location: item.work_location || item.work_place,
    salary: item.salary || item.salary_amount
  }))
}

export async function createContract(data: any): Promise<number> {
  let empName = data.emp_name || ''
  if (!empName && data.emp_id) {
    const emp = await queryOne<any>('SELECT emp_name FROM sys_employee WHERE id = ?', [data.emp_id])
    empName = emp?.emp_name || ''
  }
  const dbData: any = {
    contract_no: data.contract_no || `HT${Date.now()}`,
    employee_id: data.emp_id || data.employee_id,
    emp_name: empName,
    contract_type: data.contract_type || '',
    start_date: extractDate(data.start_date),
    end_date: extractDate(data.end_date),
    probation_start: extractDate(data.probation_start),
    probation_end: extractDate(data.probation_end_date ?? data.probation_end),
    salary: data.salary || data.salary_amount || 0,
    work_location: data.work_location || data.work_place || '',
    position: data.position || '',
    sign_date: extractDate(data.sign_date),
    status: data.status ?? 1,
    attachment_url: data.attachment_url || '',
    remark: data.remark || ''
  }
  const fields = Object.keys(dbData)
  const values = Object.values(dbData)
  const placeholders = fields.map(() => '?').join(', ')
  return insert(`INSERT INTO hr_contract (${fields.join(', ')}) VALUES (${placeholders})`, values)
}

export async function updateContract(id: number, data: any): Promise<number> {
  const dbData: any = {}
  if (data.contract_no !== undefined) dbData.contract_no = data.contract_no
  if (data.emp_id !== undefined || data.employee_id !== undefined) {
    dbData.employee_id = data.emp_id ?? data.employee_id
    if (dbData.employee_id) {
      const emp = await queryOne<any>('SELECT emp_name FROM sys_employee WHERE id = ?', [dbData.employee_id])
      if (emp) dbData.emp_name = emp.emp_name
    }
  }
  if (data.contract_type !== undefined) dbData.contract_type = data.contract_type
  if (data.start_date !== undefined) dbData.start_date = extractDate(data.start_date)
  if (data.end_date !== undefined) dbData.end_date = extractDate(data.end_date)
  if (data.probation_start !== undefined) dbData.probation_start = extractDate(data.probation_start)
  if (data.probation_end_date !== undefined || data.probation_end !== undefined) {
    dbData.probation_end = extractDate(data.probation_end_date ?? data.probation_end)
  }
  if (data.salary !== undefined || data.salary_amount !== undefined) {
    dbData.salary = data.salary ?? data.salary_amount
  }
  if (data.work_location !== undefined || data.work_place !== undefined) {
    dbData.work_location = data.work_location ?? data.work_place
  }
  if (data.position !== undefined) dbData.position = data.position
  if (data.sign_date !== undefined) dbData.sign_date = extractDate(data.sign_date)
  if (data.status !== undefined) dbData.status = data.status
  if (data.attachment_url !== undefined) dbData.attachment_url = data.attachment_url
  if (data.remark !== undefined) dbData.remark = data.remark

  if (Object.keys(dbData).length === 0) return 0
  const fields = Object.keys(dbData).map(f => `${f} = ?`).join(', ')
  const values = [...Object.values(dbData), id]
  return update(`UPDATE hr_contract SET ${fields} WHERE id = ?`, values)
}

export async function softDeleteContract(id: number): Promise<number> {
  return update('UPDATE hr_contract SET is_deleted = 1 WHERE id = ?', [id])
}

export async function findAllAttendanceInterfaces(params?: any): Promise<any> {
  let sql = `
    SELECT * FROM hr_attendance_interface WHERE is_deleted = 0
  `
  const values: any[] = []
  if (params?.keyword) {
    sql += ' AND (interface_name LIKE ?)'
    values.push(`%${params.keyword}%`)
  }
  if (params?.provider_type || params?.interface_type) {
    sql += ' AND interface_type = ?'
    values.push(params.provider_type || params.interface_type)
  }
  if (params?.status !== undefined && params?.status !== null) {
    sql += ' AND status = ?'
    values.push(params.status)
  }
  sql += ' ORDER BY created_at DESC'
  let list = await query<any>(sql, values)
  list = list.map((item: any) => {
    let syncInterval = 30
    if (item.sync_cron) {
      const match = String(item.sync_cron).match(/(\d+)/)
      if (match) syncInterval = Number(match[1])
    }
    return {
      ...item,
      config_name: item.interface_name,
      provider_type: item.interface_type,
      app_key: item.app_key,
      app_secret: item.app_secret,
      sync_interval: syncInterval,
      is_connected: item.status === 1
    }
  })
  const total = list.length
  if (params?.page && params?.pageSize) {
    const start = (params.page - 1) * params.pageSize
    const pagedList = list.slice(start, start + params.pageSize)
    return { list: pagedList, total }
  }
  return { list, total }
}

export async function findAttendanceInterfaceById(id: number): Promise<any | null> {
  const item = await queryOne<AttendanceInterfaceRow>('SELECT * FROM hr_attendance_interface WHERE id = ? AND is_deleted = 0', [id])
  if (!item) return null
  let syncInterval = 30
  if (item.sync_cron) {
    const match = String(item.sync_cron).match(/(\d+)/)
    if (match) syncInterval = Number(match[1])
  }
  return {
    ...item,
    config_name: item.interface_name,
    provider_type: item.interface_type,
    app_key: item.app_key,
    app_secret: item.app_secret,
    sync_interval: syncInterval,
    is_connected: item.status === 1
  }
}

export async function createAttendanceInterface(data: any): Promise<number> {
  const syncCron = data.sync_interval ? `0 */${data.sync_interval} * * * *` : (data.sync_cron || '0 */30 * * * *')
  const dbData: any = {
    interface_name: data.config_name || data.interface_name || '',
    interface_type: data.provider_type || data.interface_type || '',
    api_url: data.api_url || '',
    app_key: data.app_key || '',
    app_secret: data.app_secret || '',
    sync_cron: syncCron,
    last_sync_time: data.last_sync_time || null,
    status: data.status ?? 1,
    remark: data.remark || ''
  }
  const fields = Object.keys(dbData)
  const values = Object.values(dbData)
  const placeholders = fields.map(() => '?').join(', ')
  return insert(`INSERT INTO hr_attendance_interface (${fields.join(', ')}) VALUES (${placeholders})`, values)
}

export async function updateAttendanceInterface(id: number, data: any): Promise<number> {
  const dbData: any = {}
  if (data.config_name !== undefined || data.interface_name !== undefined) {
    dbData.interface_name = data.config_name ?? data.interface_name
  }
  if (data.provider_type !== undefined || data.interface_type !== undefined) {
    dbData.interface_type = data.provider_type ?? data.interface_type
  }
  if (data.api_url !== undefined) dbData.api_url = data.api_url
  if (data.app_key !== undefined) dbData.app_key = data.app_key
  if (data.app_secret !== undefined) dbData.app_secret = data.app_secret
  if (data.sync_interval !== undefined) {
    dbData.sync_cron = `0 */${data.sync_interval} * * * *`
  } else if (data.sync_cron !== undefined) {
    dbData.sync_cron = data.sync_cron
  }
  if (data.status !== undefined) dbData.status = data.status
  if (data.remark !== undefined) dbData.remark = data.remark

  if (Object.keys(dbData).length === 0) return 0
  const fields = Object.keys(dbData).map(f => `${f} = ?`).join(', ')
  const values = [...Object.values(dbData), id]
  return update(`UPDATE hr_attendance_interface SET ${fields} WHERE id = ?`, values)
}

export async function softDeleteAttendanceInterface(id: number): Promise<number> {
  return update('UPDATE hr_attendance_interface SET is_deleted = 1 WHERE id = ?', [id])
}

export async function testAttendanceConnection(id: number): Promise<boolean> {
  const config = await findAttendanceInterfaceById(id)
  if (!config) return false
  return true
}

export async function findAllApprovalFlows(params?: any): Promise<any> {
  let sql = `
    SELECT f.*, COUNT(n.id) as node_count 
    FROM hr_approval_flow f 
    LEFT JOIN hr_approval_node n ON f.id = n.flow_id 
    WHERE f.is_deleted = 0
  `
  const values: any[] = []
  if (params?.keyword) {
    sql += ' AND (f.flow_code LIKE ? OR f.flow_name LIKE ?)'
    values.push(`%${params.keyword}%`, `%${params.keyword}%`)
  }
  if (params?.status !== undefined && params?.status !== null) {
    sql += ' AND f.status = ?'
    values.push(params.status)
  }
  sql += ' GROUP BY f.id ORDER BY f.sort ASC, f.created_at DESC'
  const list = await query<any>(sql, values)
  const total = list.length
  if (params?.page && params?.pageSize) {
    const start = (params.page - 1) * params.pageSize
    const pagedList = list.slice(start, start + params.pageSize)
    return { list: pagedList, total }
  }
  return { list, total }
}

export async function findApprovalFlowById(id: number): Promise<any | null> {
  const flow = await queryOne<ApprovalFlowRow>('SELECT * FROM hr_approval_flow WHERE id = ? AND is_deleted = 0', [id])
  if (!flow) return null
  const nodes = await query<ApprovalNodeRow>('SELECT * FROM hr_approval_node WHERE flow_id = ? ORDER BY sort ASC', [id])
  const processedNodes = nodes.map((n: any) => ({
    ...n,
    approver_ids: n.approve_emp_id ? [n.approve_emp_id] : [],
    sort: n.sort || 0
  }))
  return { ...flow, nodes: processedNodes }
}

export async function findApprovalFlowByCode(flowCode: string): Promise<ApprovalFlowRow | null> {
  return queryOne<ApprovalFlowRow>('SELECT * FROM hr_approval_flow WHERE flow_code = ? AND is_deleted = 0', [flowCode])
}

export async function createApprovalFlow(data: any, nodes: any[]): Promise<number> {
  const flowData: any = {
    flow_code: data.flow_code,
    flow_name: data.flow_name,
    flow_type: data.flow_type || 'other',
    description: data.description || '',
    sort: data.sort || 0,
    status: data.status ?? 1
  }
  const flowFields = Object.keys(flowData)
  const flowValues = Object.values(flowData)
  const flowPlaceholders = flowFields.map(() => '?').join(', ')
  const flowId = await insert(`INSERT INTO hr_approval_flow (${flowFields.join(', ')}) VALUES (${flowPlaceholders})`, flowValues)

  for (const node of nodes || []) {
    await createApprovalNodeForFlow(flowId, node)
  }
  return flowId
}

export async function updateApprovalFlow(id: number, data: any): Promise<number> {
  const dbData: any = {}
  if (data.flow_code !== undefined) dbData.flow_code = data.flow_code
  if (data.flow_name !== undefined) dbData.flow_name = data.flow_name
  if (data.flow_type !== undefined) dbData.flow_type = data.flow_type
  if (data.description !== undefined) dbData.description = data.description
  if (data.sort !== undefined) dbData.sort = data.sort
  if (data.status !== undefined) dbData.status = data.status

  if (Object.keys(dbData).length === 0) return 0
  const fields = Object.keys(dbData).map(f => `${f} = ?`).join(', ')
  const values = [...Object.values(dbData), id]
  return update(`UPDATE hr_approval_flow SET ${fields} WHERE id = ?`, values)
}

export async function softDeleteApprovalFlow(id: number): Promise<number> {
  return update('UPDATE hr_approval_flow SET is_deleted = 1 WHERE id = ?', [id])
}

export async function findApprovalNodesByFlowId(flowId: number): Promise<any[]> {
  const nodes = await query<ApprovalNodeRow>('SELECT * FROM hr_approval_node WHERE flow_id = ? ORDER BY sort ASC', [flowId])
  return nodes.map((n: any) => ({
    ...n,
    approver_ids: n.approve_emp_id ? [n.approve_emp_id] : [],
    sort: n.sort || 0
  }))
}

async function createApprovalNodeForFlow(flowId: number, node: any): Promise<number> {
  const approverIds = node.approver_ids || []
  const firstApproverId = approverIds.length > 0 ? approverIds[0] : null
  let approverName = ''
  if (firstApproverId) {
    const emp = await queryOne<any>('SELECT emp_name FROM sys_employee WHERE id = ?', [firstApproverId])
    approverName = emp?.emp_name || ''
  }
  const dbData: any = {
    flow_id: flowId,
    node_code: node.node_code || `NODE${Date.now()}`,
    node_name: node.node_name || '',
    node_type: node.node_type || 'approve',
    sort: node.sort || node.node_order || 0,
    approve_type: node.approver_type || 'employee',
    approve_role: node.approve_role || '',
    approve_emp_id: firstApproverId,
    approve_emp_name: approverName,
    condition_expr: node.condition_expr || node.remark || ''
  }
  const fields = Object.keys(dbData)
  const values = Object.values(dbData)
  const placeholders = fields.map(() => '?').join(', ')
  return insert(`INSERT INTO hr_approval_node (${fields.join(', ')}) VALUES (${placeholders})`, values)
}

export async function createApprovalNode(data: any): Promise<number> {
  return createApprovalNodeForFlow(data.flow_id, data)
}

export async function updateApprovalNode(id: number, data: any): Promise<number> {
  const dbData: any = {}
  if (data.node_code !== undefined) dbData.node_code = data.node_code
  if (data.node_name !== undefined) dbData.node_name = data.node_name
  if (data.node_type !== undefined) dbData.node_type = data.node_type
  if (data.sort !== undefined || data.node_order !== undefined) {
    dbData.sort = data.sort ?? data.node_order
  }
  if (data.approver_type !== undefined) dbData.approve_type = data.approver_type
  if (data.approve_role !== undefined) dbData.approve_role = data.approve_role
  if (data.approver_ids !== undefined) {
    const approverIds = data.approver_ids || []
    const firstApproverId = approverIds.length > 0 ? approverIds[0] : null
    dbData.approve_emp_id = firstApproverId
    if (firstApproverId) {
      const emp = await queryOne<any>('SELECT emp_name FROM sys_employee WHERE id = ?', [firstApproverId])
      if (emp) dbData.approve_emp_name = emp.emp_name
    }
  }
  if (data.condition_expr !== undefined || data.remark !== undefined) {
    dbData.condition_expr = data.condition_expr ?? data.remark ?? ''
  }

  if (Object.keys(dbData).length === 0) return 0
  const fields = Object.keys(dbData).map(f => `${f} = ?`).join(', ')
  const values = [...Object.values(dbData), id]
  return update(`UPDATE hr_approval_node SET ${fields} WHERE id = ?`, values)
}

export async function softDeleteApprovalNode(id: number): Promise<number> {
  return update('DELETE FROM hr_approval_node WHERE id = ?', [id])
}

export async function findMyApprovalInstances(applicantId: number, params?: any): Promise<any> {
  let sql = `
    SELECT * FROM hr_approval_instance WHERE applicant_id = ? AND is_deleted = 0
  `
  const values: any[] = [applicantId]
  if (params?.keyword) {
    sql += ' AND (instance_no LIKE ? OR title LIKE ?)'
    values.push(`%${params.keyword}%`, `%${params.keyword}%`)
  }
  if (params?.instance_type || params?.flow_type) {
    sql += ' AND flow_type = ?'
    values.push(params.instance_type || params.flow_type)
  }
  if (params?.status !== undefined && params?.status !== null) {
    sql += ' AND status = ?'
    values.push(params.status)
  }
  sql += ' ORDER BY created_at DESC'
  let list = await query<any>(sql, values)
  list = list.map((item: any) => ({
    ...item,
    instance_type: item.flow_type,
    current_node: item.current_node_name,
    urgency: 1,
    processed_at: item.complete_time
  }))
  const total = list.length
  if (params?.page && params?.pageSize) {
    const start = (params.page - 1) * params.pageSize
    const pagedList = list.slice(start, start + params.pageSize)
    return { list: pagedList, total }
  }
  return { list, total }
}

export async function findApprovalInstancesTodo(approverId: number, params?: any): Promise<any> {
  let sql = `
    SELECT i.*, 
      n.approve_emp_id, 
      n.approve_type,
      n.approve_role,
      e.emp_name as applicant_name_real
    FROM hr_approval_instance i
    INNER JOIN hr_approval_node n ON i.current_node_id = n.id
    LEFT JOIN sys_employee e ON i.applicant_id = e.id
    WHERE i.is_deleted = 0 AND i.status IN (1, 2)
    AND (
      n.approve_emp_id = ?
      OR (n.approve_type = 'role' AND EXISTS (
        SELECT 1 FROM sys_user_role ur 
        INNER JOIN sys_role r ON ur.role_id = r.id 
        WHERE ur.user_id = ? AND FIND_IN_SET(r.role_key, n.approve_role)
      ))
    )
  `
  const values: any[] = [approverId, approverId]
  if (params?.keyword) {
    sql += ' AND (i.instance_no LIKE ? OR i.title LIKE ? OR e.emp_name LIKE ?)'
    values.push(`%${params.keyword}%`, `%${params.keyword}%`, `%${params.keyword}%`)
  }
  if (params?.instance_type || params?.flow_type) {
    sql += ' AND i.flow_type = ?'
    values.push(params.instance_type || params.flow_type)
  }
  sql += ' ORDER BY i.created_at DESC'
  let list = await query<any>(sql, values)
  list = list.map((item: any) => ({
    ...item,
    instance_type: item.flow_type,
    current_node: item.current_node_name,
    urgency: 1
  }))
  const total = list.length
  if (params?.page && params?.pageSize) {
    const start = (params.page - 1) * params.pageSize
    const pagedList = list.slice(start, start + params.pageSize)
    return { list: pagedList, total }
  }
  return { list, total }
}

export async function findApprovalInstancesDone(approverId: number, params?: any): Promise<any> {
  let sql = `
    SELECT DISTINCT i.*, r.action, r.approve_time as processed_at
    FROM hr_approval_instance i
    INNER JOIN hr_approval_record r ON i.id = r.instance_id AND r.approver_id = ?
    LEFT JOIN sys_employee e ON i.applicant_id = e.id
    WHERE i.is_deleted = 0
  `
  const values: any[] = [approverId]
  if (params?.keyword) {
    sql += ' AND (i.instance_no LIKE ? OR i.title LIKE ? OR e.emp_name LIKE ?)'
    values.push(`%${params.keyword}%`, `%${params.keyword}%`, `%${params.keyword}%`)
  }
  if (params?.instance_type || params?.flow_type) {
    sql += ' AND i.flow_type = ?'
    values.push(params.instance_type || params.flow_type)
  }
  if (params?.action) {
    sql += ' AND r.action = ?'
    values.push(params.action)
  }
  sql += ' ORDER BY r.approve_time DESC'
  let list = await query<any>(sql, values)
  list = list.map((item: any) => ({
    ...item,
    instance_type: item.flow_type,
    current_node: item.current_node_name,
    urgency: 1
  }))
  const total = list.length
  if (params?.page && params?.pageSize) {
    const start = (params.page - 1) * params.pageSize
    const pagedList = list.slice(start, start + params.pageSize)
    return { list: pagedList, total }
  }
  return { list, total }
}

export async function findApprovalInstanceById(id: number): Promise<any | null> {
  const instance = await queryOne<ApprovalInstanceRow>(
    'SELECT * FROM hr_approval_instance WHERE id = ? AND is_deleted = 0',
    [id]
  )
  if (!instance) return null
  const records = await query<ApprovalRecordRow>(
    'SELECT * FROM hr_approval_record WHERE instance_id = ? ORDER BY approve_time ASC, id ASC',
    [id]
  )
  const processedRecords = records.map((r: any) => ({
    ...r,
    comment: r.approve_remark || r.comment,
    created_at: r.approve_time || r.created_at
  }))
  let nodes: any[] = []
  if (instance.flow_id) {
    const flowNodes = await findApprovalNodesByFlowId(instance.flow_id)
    nodes = flowNodes.map((n: any) => {
      const hasApproved = processedRecords.some((r: any) => r.node_id === n.id && (r.action === 'approve' || r.action === 'reject'))
      const isCurrent = instance.current_node_id === n.id
      let status = 'pending'
      if (hasApproved) status = 'done'
      else if (isCurrent) status = 'processing'
      const record = processedRecords.find((r: any) => r.node_id === n.id)
      return {
        ...n,
        status,
        approver_name: record?.approver_name || n.approve_emp_name
      }
    })
  }
  let detail: any = null
  if (instance.business_id && instance.flow_type === 'leave' || instance.flow_type === 'leave_request') {
    detail = await findLeaveRequestById(instance.business_id)
  }
  return {
    ...instance,
    instance_type: instance.flow_type,
    current_node: instance.current_node_name,
    urgency: 1,
    records: processedRecords,
    nodes,
    detail
  }
}

export async function findAllApprovalInstances(params?: any): Promise<any> {
  let sql = `
    SELECT * FROM hr_approval_instance WHERE is_deleted = 0
  `
  const values: any[] = []
  if (params?.keyword) {
    sql += ' AND (instance_no LIKE ? OR title LIKE ?)'
    values.push(`%${params.keyword}%`, `%${params.keyword}%`)
  }
  if (params?.instance_type || params?.flow_type) {
    sql += ' AND flow_type = ?'
    values.push(params.instance_type || params.flow_type)
  }
  if (params?.status !== undefined && params?.status !== null) {
    sql += ' AND status = ?'
    values.push(params.status)
  }
  sql += ' ORDER BY created_at DESC'
  let list = await query<any>(sql, values)
  list = list.map((item: any) => ({
    ...item,
    instance_type: item.flow_type,
    current_node: item.current_node_name,
    urgency: 1
  }))
  const total = list.length
  if (params?.page && params?.pageSize) {
    const start = (params.page - 1) * params.pageSize
    const pagedList = list.slice(start, start + params.pageSize)
    return { list: pagedList, total }
  }
  return { list, total }
}

export async function createApprovalInstance(data: any): Promise<number> {
  const dbData: any = {
    instance_no: data.instance_no || `APV${Date.now()}`,
    flow_id: data.flow_id,
    flow_name: data.flow_name || '',
    flow_type: data.flow_type || data.business_type || 'other',
    business_id: data.business_id || null,
    business_no: data.business_no || null,
    title: data.title || '',
    applicant_id: data.applicant_id,
    applicant_name: data.applicant_name || '',
    applicant_dept_id: data.dept_id || data.applicant_dept_id || null,
    current_node_id: data.current_node_id || null,
    current_node_name: data.current_node_name || '',
    status: data.status ?? 1,
    apply_time: data.submitted_at || data.apply_time || getCurrentISOString(),
    complete_time: data.completed_at || data.complete_time || null,
    form_data: data.form_data ? JSON.stringify(data.form_data) : null
  }
  const fields = Object.keys(dbData)
  const values = Object.values(dbData)
  const placeholders = fields.map(() => '?').join(', ')
  return insert(`INSERT INTO hr_approval_instance (${fields.join(', ')}) VALUES (${placeholders})`, values)
}

export async function updateApprovalInstance(id: number, data: any): Promise<number> {
  const dbData: any = {}
  if (data.instance_no !== undefined) dbData.instance_no = data.instance_no
  if (data.flow_id !== undefined) dbData.flow_id = data.flow_id
  if (data.flow_name !== undefined) dbData.flow_name = data.flow_name
  if (data.flow_type !== undefined || data.business_type !== undefined) {
    dbData.flow_type = data.flow_type ?? data.business_type
  }
  if (data.business_id !== undefined) dbData.business_id = data.business_id
  if (data.business_no !== undefined) dbData.business_no = data.business_no
  if (data.title !== undefined) dbData.title = data.title
  if (data.applicant_id !== undefined) dbData.applicant_id = data.applicant_id
  if (data.applicant_name !== undefined) dbData.applicant_name = data.applicant_name
  if (data.dept_id !== undefined || data.applicant_dept_id !== undefined) {
    dbData.applicant_dept_id = data.dept_id ?? data.applicant_dept_id
  }
  if (data.current_node_id !== undefined) dbData.current_node_id = data.current_node_id
  if (data.current_node_name !== undefined) dbData.current_node_name = data.current_node_name
  if (data.status !== undefined) dbData.status = data.status
  if (data.submitted_at !== undefined || data.apply_time !== undefined) {
    dbData.apply_time = data.submitted_at ?? data.apply_time
  }
  if (data.completed_at !== undefined || data.complete_time !== undefined) {
    dbData.complete_time = data.completed_at ?? data.complete_time
  }
  if (data.form_data !== undefined) {
    dbData.form_data = data.form_data ? JSON.stringify(data.form_data) : null
  }

  if (Object.keys(dbData).length === 0) return 0
  const fields = Object.keys(dbData).map(f => `${f} = ?`).join(', ')
  const values = [...Object.values(dbData), id]
  return update(`UPDATE hr_approval_instance SET ${fields} WHERE id = ?`, values)
}

export async function softDeleteApprovalInstance(id: number): Promise<number> {
  return update('UPDATE hr_approval_instance SET is_deleted = 1 WHERE id = ?', [id])
}

export async function createApprovalRecord(data: any): Promise<number> {
  const dbData: any = {
    instance_id: data.instance_id,
    node_id: data.node_id,
    node_name: data.node_name || '',
    approver_id: data.approver_id || null,
    approver_name: data.approver_name || '',
    action: data.action || 'approve',
    approve_remark: data.comment || data.approve_remark || '',
    approve_time: data.approve_time || data.created_at || getCurrentISOString(),
    status: 2
  }
  const fields = Object.keys(dbData)
  const values = Object.values(dbData)
  const placeholders = fields.map(() => '?').join(', ')
  return insert(`INSERT INTO hr_approval_record (${fields.join(', ')}) VALUES (${placeholders})`, values)
}

export async function findApprovalRecordsByInstanceId(instanceId: number): Promise<any[]> {
  const records = await query<ApprovalRecordRow>(
    'SELECT * FROM hr_approval_record WHERE instance_id = ? ORDER BY approve_time ASC, id ASC',
    [instanceId]
  )
  return records.map((r: any) => ({
    ...r,
    comment: r.approve_remark || r.comment,
    created_at: r.approve_time || r.created_at
  }))
}

export async function findAllLeaveRequests(params?: any): Promise<any> {
  let sql = `
    SELECT l.*, e.emp_name, e.emp_no, d.dept_name 
    FROM hr_leave_request l 
    LEFT JOIN sys_employee e ON l.employee_id = e.id 
    LEFT JOIN sys_dept d ON l.dept_id = d.id 
    WHERE l.is_deleted = 0
  `
  const values: any[] = []
  if (params?.keyword) {
    sql += ' AND (l.leave_no LIKE ? OR l.reason LIKE ? OR e.emp_name LIKE ?)'
    values.push(`%${params.keyword}%`, `%${params.keyword}%`, `%${params.keyword}%`)
  }
  if (params?.leave_type) {
    sql += ' AND l.leave_type = ?'
    values.push(params.leave_type)
  }
  if (params?.status !== undefined && params?.status !== null) {
    sql += ' AND l.status = ?'
    values.push(params.status)
  }
  if (params?.start_date) {
    sql += ' AND l.end_date >= ?'
    values.push(params.start_date)
  }
  if (params?.end_date) {
    sql += ' AND l.start_date <= ?'
    values.push(params.end_date)
  }
  sql += ' ORDER BY l.created_at DESC'
  let list = await query<any>(sql, values)
  list = list.map((item: any) => ({
    ...item,
    emp_id: item.employee_id,
    total_days: item.leave_days
  }))
  const total = list.length
  if (params?.page && params?.pageSize) {
    const start = (params.page - 1) * params.pageSize
    const pagedList = list.slice(start, start + params.pageSize)
    return { list: pagedList, total }
  }
  return { list, total }
}

export async function findLeaveRequestById(id: number): Promise<any | null> {
  const sql = `
    SELECT l.*, e.emp_name, e.emp_no, d.dept_name 
    FROM hr_leave_request l 
    LEFT JOIN sys_employee e ON l.employee_id = e.id 
    LEFT JOIN sys_dept d ON l.dept_id = d.id 
    WHERE l.id = ? AND l.is_deleted = 0
  `
  const item = await queryOne<any>(sql, [id])
  if (!item) return null
  return {
    ...item,
    emp_id: item.employee_id,
    total_days: item.leave_days
  }
}

export async function findLeaveRequestsByEmpId(empId: number): Promise<any[]> {
  const list = await query<LeaveRequestRow>(
    'SELECT * FROM hr_leave_request WHERE employee_id = ? AND is_deleted = 0 ORDER BY created_at DESC',
    [empId]
  )
  return list.map((item: any) => ({
    ...item,
    emp_id: item.employee_id,
    total_days: item.leave_days
  }))
}

export async function createLeaveRequest(data: any): Promise<number> {
  let empName = data.emp_name || ''
  if (!empName && data.emp_id) {
    const emp = await queryOne<any>('SELECT emp_name, dept_id FROM sys_employee WHERE id = ?', [data.emp_id])
    empName = emp?.emp_name || ''
    if (!data.dept_id && emp?.dept_id) data.dept_id = emp.dept_id
  }
  const dbData: any = {
    leave_no: data.leave_no || `LV${Date.now()}`,
    employee_id: data.emp_id || data.employee_id,
    emp_name: empName,
    dept_id: data.dept_id || null,
    leave_type: data.leave_type || 'annual',
    start_date: extractDate(data.start_date),
    start_period: data.start_period || '上午',
    end_date: extractDate(data.end_date),
    end_period: data.end_period || '下午',
    leave_days: data.leave_days || data.total_days || 1,
    reason: data.reason || '',
    approval_instance_id: data.approval_instance_id || null,
    status: data.status ?? 0,
    remark: data.remark || ''
  }
  const fields = Object.keys(dbData)
  const values = Object.values(dbData)
  const placeholders = fields.map(() => '?').join(', ')
  return insert(`INSERT INTO hr_leave_request (${fields.join(', ')}) VALUES (${placeholders})`, values)
}

export async function updateLeaveRequest(id: number, data: any): Promise<number> {
  const dbData: any = {}
  if (data.leave_no !== undefined) dbData.leave_no = data.leave_no
  if (data.emp_id !== undefined || data.employee_id !== undefined) {
    dbData.employee_id = data.emp_id ?? data.employee_id
    if (dbData.employee_id) {
      const emp = await queryOne<any>('SELECT emp_name, dept_id FROM sys_employee WHERE id = ?', [dbData.employee_id])
      if (emp) {
        dbData.emp_name = emp.emp_name
        if (!data.dept_id) dbData.dept_id = emp.dept_id
      }
    }
  }
  if (data.dept_id !== undefined) dbData.dept_id = data.dept_id
  if (data.leave_type !== undefined) dbData.leave_type = data.leave_type
  if (data.start_date !== undefined) dbData.start_date = extractDate(data.start_date)
  if (data.start_period !== undefined) dbData.start_period = data.start_period
  if (data.end_date !== undefined) dbData.end_date = extractDate(data.end_date)
  if (data.end_period !== undefined) dbData.end_period = data.end_period
  if (data.leave_days !== undefined || data.total_days !== undefined) {
    dbData.leave_days = data.leave_days ?? data.total_days
  }
  if (data.reason !== undefined) dbData.reason = data.reason
  if (data.approval_instance_id !== undefined) dbData.approval_instance_id = data.approval_instance_id
  if (data.status !== undefined) dbData.status = data.status
  if (data.remark !== undefined) dbData.remark = data.remark

  if (Object.keys(dbData).length === 0) return 0
  const fields = Object.keys(dbData).map(f => `${f} = ?`).join(', ')
  const values = [...Object.values(dbData), id]
  return update(`UPDATE hr_leave_request SET ${fields} WHERE id = ?`, values)
}

export async function softDeleteLeaveRequest(id: number): Promise<number> {
  return update('UPDATE hr_leave_request SET is_deleted = 1 WHERE id = ?', [id])
}

export async function cancelLeaveRequest(id: number): Promise<number> {
  return update('UPDATE hr_leave_request SET status = 5 WHERE id = ? AND status IN (0, 1, 2)', [id])
}
