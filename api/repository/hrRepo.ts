import { query, queryOne, insert, update } from '../db.js'

export interface PositionRow {
  id: number
  position_code: string
  position_name: string
  dept_id: number | null
  description: string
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
  position_id: number | null
  level_order: number
  description: string
  status: number
  is_deleted: number
  created_at: string
  updated_at: string
}

export interface EmployeeDetailRow {
  id: number
  emp_id: number
  birth_date: string | null
  id_card: string
  ethnicity: string
  marital_status: string
  political_status: string
  native_place: string
  household_address: string
  current_address: string
  emergency_contact: string
  emergency_phone: string
  education: string
  major: string
  graduate_school: string
  graduate_date: string | null
  work_experience: string
  skills: string
  remark: string
  is_deleted: number
  created_at: string
  updated_at: string
}

export interface ContractRow {
  id: number
  contract_no: string
  emp_id: number
  contract_type: string
  start_date: string
  end_date: string | null
  probation_months: number
  salary_amount: number
  work_place: string
  position: string
  content: string
  status: number
  is_deleted: number
  created_at: string
  updated_at: string
}

export interface AttendanceInterfaceRow {
  id: number
  interface_code: string
  interface_name: string
  provider: string
  api_url: string
  api_key: string
  api_secret: string
  sync_frequency: string
  last_sync_time: string | null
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
  status: number
  is_deleted: number
  created_at: string
  updated_at: string
}

export interface ApprovalNodeRow {
  id: number
  flow_id: number
  node_code: string
  node_name: string
  node_order: number
  node_type: string
  approver_type: string
  approver_ids: string
  is_deleted: number
  created_at: string
}

export interface ApprovalInstanceRow {
  id: number
  instance_no: string
  flow_id: number
  flow_name: string
  business_type: string
  business_id: number
  title: string
  applicant_id: number
  applicant_name: string
  dept_id: number
  current_node_id: number
  current_node_name: string
  status: number
  submitted_at: string | null
  completed_at: string | null
  is_deleted: number
  created_at: string
  updated_at: string
}

export interface ApprovalRecordRow {
  id: number
  instance_id: number
  node_id: number
  node_name: string
  approver_id: number
  approver_name: string
  action: string
  comment: string
  is_deleted: number
  created_at: string
}

export interface LeaveRequestRow {
  id: number
  leave_no: string
  emp_id: number
  leave_type: string
  start_date: string
  end_date: string
  total_days: number
  reason: string
  attachment: string
  status: number
  approval_instance_id: number | null
  is_deleted: number
  created_at: string
  updated_at: string
}

export async function findAllPositions(): Promise<PositionRow[]> {
  return query<PositionRow>(`
    SELECT p.*, d.dept_name 
    FROM hr_position p 
    LEFT JOIN sys_dept d ON p.dept_id = d.id 
    WHERE p.is_deleted = 0 
    ORDER BY p.sort ASC, p.created_at DESC
  `)
}

export async function findPositionById(id: number): Promise<PositionRow | null> {
  return queryOne<PositionRow>('SELECT * FROM hr_position WHERE id = ? AND is_deleted = 0', [id])
}

export async function findPositionByCode(positionCode: string): Promise<PositionRow | null> {
  return queryOne<PositionRow>('SELECT * FROM hr_position WHERE position_code = ? AND is_deleted = 0', [positionCode])
}

export async function createPosition(data: Partial<PositionRow>): Promise<number> {
  const fields = Object.keys(data)
  const values = Object.values(data)
  const placeholders = fields.map(() => '?').join(', ')
  return insert(`INSERT INTO hr_position (${fields.join(', ')}) VALUES (${placeholders})`, values)
}

export async function updatePosition(id: number, data: Partial<PositionRow>): Promise<number> {
  const fields = Object.keys(data).map(f => `${f} = ?`).join(', ')
  const values = [...Object.values(data), id]
  return update(`UPDATE hr_position SET ${fields} WHERE id = ?`, values)
}

export async function softDeletePosition(id: number): Promise<number> {
  return update('UPDATE hr_position SET is_deleted = 1 WHERE id = ?', [id])
}

export async function findAllPositionLevels(): Promise<PositionLevelRow[]> {
  return query<PositionLevelRow>(`
    SELECT l.*, p.position_name 
    FROM hr_position_level l 
    LEFT JOIN hr_position p ON l.position_id = p.id 
    WHERE l.is_deleted = 0 
    ORDER BY l.level_order ASC, l.created_at DESC
  `)
}

export async function findPositionLevelById(id: number): Promise<PositionLevelRow | null> {
  return queryOne<PositionLevelRow>('SELECT * FROM hr_position_level WHERE id = ? AND is_deleted = 0', [id])
}

export async function createPositionLevel(data: Partial<PositionLevelRow>): Promise<number> {
  const fields = Object.keys(data)
  const values = Object.values(data)
  const placeholders = fields.map(() => '?').join(', ')
  return insert(`INSERT INTO hr_position_level (${fields.join(', ')}) VALUES (${placeholders})`, values)
}

export async function updatePositionLevel(id: number, data: Partial<PositionLevelRow>): Promise<number> {
  const fields = Object.keys(data).map(f => `${f} = ?`).join(', ')
  const values = [...Object.values(data), id]
  return update(`UPDATE hr_position_level SET ${fields} WHERE id = ?`, values)
}

export async function softDeletePositionLevel(id: number): Promise<number> {
  return update('UPDATE hr_position_level SET is_deleted = 1 WHERE id = ?', [id])
}

export async function findAllEmployeeDetails(): Promise<any[]> {
  return query<any>(`
    SELECT e.*, d.dept_name, ed.*, ed.id as detail_id
    FROM sys_employee e 
    LEFT JOIN sys_dept d ON e.dept_id = d.id 
    LEFT JOIN hr_employee_detail ed ON e.id = ed.emp_id AND ed.is_deleted = 0
    WHERE e.is_deleted = 0 
    ORDER BY e.created_at DESC
  `)
}

export async function findEmployeeDetailByEmpId(empId: number): Promise<any | null> {
  return queryOne<any>(`
    SELECT e.*, d.dept_name, ed.*, ed.id as detail_id
    FROM sys_employee e 
    LEFT JOIN sys_dept d ON e.dept_id = d.id 
    LEFT JOIN hr_employee_detail ed ON e.id = ed.emp_id AND ed.is_deleted = 0
    WHERE e.id = ? AND e.is_deleted = 0
  `, [empId])
}

export async function findEmployeeDetailById(id: number): Promise<EmployeeDetailRow | null> {
  return queryOne<EmployeeDetailRow>('SELECT * FROM hr_employee_detail WHERE id = ? AND is_deleted = 0', [id])
}

export async function createEmployeeDetail(data: Partial<EmployeeDetailRow>): Promise<number> {
  const fields = Object.keys(data)
  const values = Object.values(data)
  const placeholders = fields.map(() => '?').join(', ')
  return insert(`INSERT INTO hr_employee_detail (${fields.join(', ')}) VALUES (${placeholders})`, values)
}

export async function updateEmployeeDetail(id: number, data: Partial<EmployeeDetailRow>): Promise<number> {
  const fields = Object.keys(data).map(f => `${f} = ?`).join(', ')
  const values = [...Object.values(data), id]
  return update(`UPDATE hr_employee_detail SET ${fields} WHERE id = ?`, values)
}

export async function softDeleteEmployeeDetail(id: number): Promise<number> {
  return update('UPDATE hr_employee_detail SET is_deleted = 1 WHERE id = ?', [id])
}

export async function findAllContracts(): Promise<any[]> {
  return query<any>(`
    SELECT c.*, e.emp_name, e.emp_no 
    FROM hr_contract c 
    LEFT JOIN sys_employee e ON c.emp_id = e.id 
    WHERE c.is_deleted = 0 
    ORDER BY c.created_at DESC
  `)
}

export async function findContractById(id: number): Promise<any | null> {
  return queryOne<any>(`
    SELECT c.*, e.emp_name, e.emp_no 
    FROM hr_contract c 
    LEFT JOIN sys_employee e ON c.emp_id = e.id 
    WHERE c.id = ? AND c.is_deleted = 0
  `, [id])
}

export async function findContractsByEmpId(empId: number): Promise<ContractRow[]> {
  return query<ContractRow>('SELECT * FROM hr_contract WHERE emp_id = ? AND is_deleted = 0 ORDER BY created_at DESC', [empId])
}

export async function findExpiringContracts(days: number): Promise<any[]> {
  return query<any>(`
    SELECT c.*, e.emp_name, e.emp_no 
    FROM hr_contract c 
    LEFT JOIN sys_employee e ON c.emp_id = e.id 
    WHERE c.is_deleted = 0 AND c.status = 1 
    AND c.end_date IS NOT NULL 
    AND c.end_date <= DATE_ADD(CURDATE(), INTERVAL ? DAY)
    AND c.end_date >= CURDATE()
    ORDER BY c.end_date ASC
  `, [days])
}

export async function createContract(data: Partial<ContractRow>): Promise<number> {
  const fields = Object.keys(data)
  const values = Object.values(data)
  const placeholders = fields.map(() => '?').join(', ')
  return insert(`INSERT INTO hr_contract (${fields.join(', ')}) VALUES (${placeholders})`, values)
}

export async function updateContract(id: number, data: Partial<ContractRow>): Promise<number> {
  const fields = Object.keys(data).map(f => `${f} = ?`).join(', ')
  const values = [...Object.values(data), id]
  return update(`UPDATE hr_contract SET ${fields} WHERE id = ?`, values)
}

export async function softDeleteContract(id: number): Promise<number> {
  return update('UPDATE hr_contract SET is_deleted = 1 WHERE id = ?', [id])
}

export async function findAllAttendanceInterfaces(): Promise<AttendanceInterfaceRow[]> {
  return query<AttendanceInterfaceRow>('SELECT * FROM hr_attendance_interface WHERE is_deleted = 0 ORDER BY created_at DESC')
}

export async function findAttendanceInterfaceById(id: number): Promise<AttendanceInterfaceRow | null> {
  return queryOne<AttendanceInterfaceRow>('SELECT * FROM hr_attendance_interface WHERE id = ? AND is_deleted = 0', [id])
}

export async function createAttendanceInterface(data: Partial<AttendanceInterfaceRow>): Promise<number> {
  const fields = Object.keys(data)
  const values = Object.values(data)
  const placeholders = fields.map(() => '?').join(', ')
  return insert(`INSERT INTO hr_attendance_interface (${fields.join(', ')}) VALUES (${placeholders})`, values)
}

export async function updateAttendanceInterface(id: number, data: Partial<AttendanceInterfaceRow>): Promise<number> {
  const fields = Object.keys(data).map(f => `${f} = ?`).join(', ')
  const values = [...Object.values(data), id]
  return update(`UPDATE hr_attendance_interface SET ${fields} WHERE id = ?`, values)
}

export async function softDeleteAttendanceInterface(id: number): Promise<number> {
  return update('UPDATE hr_attendance_interface SET is_deleted = 1 WHERE id = ?', [id])
}

export async function findAllApprovalFlows(): Promise<ApprovalFlowRow[]> {
  return query<ApprovalFlowRow>('SELECT * FROM hr_approval_flow WHERE is_deleted = 0 ORDER BY created_at DESC')
}

export async function findApprovalFlowById(id: number): Promise<any | null> {
  const flow = await queryOne<ApprovalFlowRow>('SELECT * FROM hr_approval_flow WHERE id = ? AND is_deleted = 0', [id])
  if (!flow) return null
  const nodes = await query<ApprovalNodeRow>('SELECT * FROM hr_approval_node WHERE flow_id = ? AND is_deleted = 0 ORDER BY node_order ASC', [id])
  return { ...flow, nodes }
}

export async function findApprovalFlowByCode(flowCode: string): Promise<ApprovalFlowRow | null> {
  return queryOne<ApprovalFlowRow>('SELECT * FROM hr_approval_flow WHERE flow_code = ? AND is_deleted = 0', [flowCode])
}

export async function createApprovalFlow(data: Partial<ApprovalFlowRow>, nodes: Partial<ApprovalNodeRow>[]): Promise<number> {
  const flowFields = Object.keys(data)
  const flowValues = Object.values(data)
  const flowPlaceholders = flowFields.map(() => '?').join(', ')
  const flowId = await insert(`INSERT INTO hr_approval_flow (${flowFields.join(', ')}) VALUES (${flowPlaceholders})`, flowValues)

  for (const node of nodes) {
    const nodeFields = Object.keys({ ...node, flow_id: flowId })
    const nodeValues = [...Object.values(node), flowId]
    const nodePlaceholders = nodeFields.map(() => '?').join(', ')
    await insert(`INSERT INTO hr_approval_node (${nodeFields.join(', ')}) VALUES (${nodePlaceholders})`, nodeValues)
  }
  return flowId
}

export async function updateApprovalFlow(id: number, data: Partial<ApprovalFlowRow>): Promise<number> {
  const fields = Object.keys(data).map(f => `${f} = ?`).join(', ')
  const values = [...Object.values(data), id]
  return update(`UPDATE hr_approval_flow SET ${fields} WHERE id = ?`, values)
}

export async function softDeleteApprovalFlow(id: number): Promise<number> {
  await update('UPDATE hr_approval_node SET is_deleted = 1 WHERE flow_id = ?', [id])
  return update('UPDATE hr_approval_flow SET is_deleted = 1 WHERE id = ?', [id])
}

export async function findApprovalNodesByFlowId(flowId: number): Promise<ApprovalNodeRow[]> {
  return query<ApprovalNodeRow>('SELECT * FROM hr_approval_node WHERE flow_id = ? AND is_deleted = 0 ORDER BY node_order ASC', [flowId])
}

export async function createApprovalNode(data: Partial<ApprovalNodeRow>): Promise<number> {
  const fields = Object.keys(data)
  const values = Object.values(data)
  const placeholders = fields.map(() => '?').join(', ')
  return insert(`INSERT INTO hr_approval_node (${fields.join(', ')}) VALUES (${placeholders})`, values)
}

export async function updateApprovalNode(id: number, data: Partial<ApprovalNodeRow>): Promise<number> {
  const fields = Object.keys(data).map(f => `${f} = ?`).join(', ')
  const values = [...Object.values(data), id]
  return update(`UPDATE hr_approval_node SET ${fields} WHERE id = ?`, values)
}

export async function softDeleteApprovalNode(id: number): Promise<number> {
  return update('UPDATE hr_approval_node SET is_deleted = 1 WHERE id = ?', [id])
}

export async function findMyApprovalInstances(applicantId: number): Promise<ApprovalInstanceRow[]> {
  return query<ApprovalInstanceRow>(
    'SELECT * FROM hr_approval_instance WHERE applicant_id = ? AND is_deleted = 0 ORDER BY created_at DESC',
    [applicantId]
  )
}

export async function findApprovalInstancesTodo(approverId: number): Promise<any[]> {
  return query<any>(`
    SELECT i.*, 
      n.approver_ids, 
      n.approver_type,
      e.emp_name as applicant_name_real
    FROM hr_approval_instance i
    INNER JOIN hr_approval_node n ON i.current_node_id = n.id AND n.is_deleted = 0
    LEFT JOIN sys_employee e ON i.applicant_id = e.id
    WHERE i.is_deleted = 0 AND i.status IN (1, 2)
    AND (
      n.approver_type = 'user' AND FIND_IN_SET(?, n.approver_ids)
      OR n.approver_type = 'role' AND EXISTS (
        SELECT 1 FROM sys_user_role ur 
        INNER JOIN sys_role r ON ur.role_id = r.id 
        WHERE ur.user_id = ? AND FIND_IN_SET(r.role_key, n.approver_ids)
      )
    )
    ORDER BY i.created_at DESC
  `, [approverId, approverId])
}

export async function findApprovalInstanceById(id: number): Promise<any | null> {
  const instance = await queryOne<ApprovalInstanceRow>(
    'SELECT * FROM hr_approval_instance WHERE id = ? AND is_deleted = 0',
    [id]
  )
  if (!instance) return null
  const records = await query<ApprovalRecordRow>(
    'SELECT * FROM hr_approval_record WHERE instance_id = ? AND is_deleted = 0 ORDER BY created_at ASC',
    [id]
  )
  return { ...instance, records }
}

export async function createApprovalInstance(data: Partial<ApprovalInstanceRow>): Promise<number> {
  const fields = Object.keys(data)
  const values = Object.values(data)
  const placeholders = fields.map(() => '?').join(', ')
  return insert(`INSERT INTO hr_approval_instance (${fields.join(', ')}) VALUES (${placeholders})`, values)
}

export async function updateApprovalInstance(id: number, data: Partial<ApprovalInstanceRow>): Promise<number> {
  const fields = Object.keys(data).map(f => `${f} = ?`).join(', ')
  const values = [...Object.values(data), id]
  return update(`UPDATE hr_approval_instance SET ${fields} WHERE id = ?`, values)
}

export async function softDeleteApprovalInstance(id: number): Promise<number> {
  return update('UPDATE hr_approval_instance SET is_deleted = 1 WHERE id = ?', [id])
}

export async function createApprovalRecord(data: Partial<ApprovalRecordRow>): Promise<number> {
  const fields = Object.keys(data)
  const values = Object.values(data)
  const placeholders = fields.map(() => '?').join(', ')
  return insert(`INSERT INTO hr_approval_record (${fields.join(', ')}) VALUES (${placeholders})`, values)
}

export async function findApprovalRecordsByInstanceId(instanceId: number): Promise<ApprovalRecordRow[]> {
  return query<ApprovalRecordRow>(
    'SELECT * FROM hr_approval_record WHERE instance_id = ? AND is_deleted = 0 ORDER BY created_at ASC',
    [instanceId]
  )
}

export async function findAllLeaveRequests(): Promise<any[]> {
  return query<any>(`
    SELECT l.*, e.emp_name, e.emp_no, d.dept_name 
    FROM hr_leave_request l 
    LEFT JOIN sys_employee e ON l.emp_id = e.id 
    LEFT JOIN sys_dept d ON e.dept_id = d.id 
    WHERE l.is_deleted = 0 
    ORDER BY l.created_at DESC
  `)
}

export async function findLeaveRequestById(id: number): Promise<any | null> {
  return queryOne<any>(`
    SELECT l.*, e.emp_name, e.emp_no, d.dept_name 
    FROM hr_leave_request l 
    LEFT JOIN sys_employee e ON l.emp_id = e.id 
    LEFT JOIN sys_dept d ON e.dept_id = d.id 
    WHERE l.id = ? AND l.is_deleted = 0
  `, [id])
}

export async function findLeaveRequestsByEmpId(empId: number): Promise<LeaveRequestRow[]> {
  return query<LeaveRequestRow>(
    'SELECT * FROM hr_leave_request WHERE emp_id = ? AND is_deleted = 0 ORDER BY created_at DESC',
    [empId]
  )
}

export async function createLeaveRequest(data: Partial<LeaveRequestRow>): Promise<number> {
  const fields = Object.keys(data)
  const values = Object.values(data)
  const placeholders = fields.map(() => '?').join(', ')
  return insert(`INSERT INTO hr_leave_request (${fields.join(', ')}) VALUES (${placeholders})`, values)
}

export async function updateLeaveRequest(id: number, data: Partial<LeaveRequestRow>): Promise<number> {
  const fields = Object.keys(data).map(f => `${f} = ?`).join(', ')
  const values = [...Object.values(data), id]
  return update(`UPDATE hr_leave_request SET ${fields} WHERE id = ?`, values)
}

export async function softDeleteLeaveRequest(id: number): Promise<number> {
  return update('UPDATE hr_leave_request SET is_deleted = 1 WHERE id = ?', [id])
}
