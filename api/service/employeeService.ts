import * as empRepo from '../repository/employeeRepo.js'
import { findAttachments, createAttachment, softDeleteAttachment } from '../repository/employeeRepo.js'

export async function getEmployeeList(params: {
  page: number; pageSize: number; deptId?: number; status?: number; keyword?: string
}) {
  return empRepo.findEmployees(params)
}

export async function getEmployeeById(id: number) {
  const employee = await empRepo.findEmployeeById(id)
  if (!employee) throw new Error('员工不存在')
  const attachments = await findAttachments(id)
  return { ...employee, attachments }
}

export async function createEmployee(data: {
  emp_name: string; emp_no: string; gender?: string; phone?: string; email?: string;
  dept_id: number; position?: string; hire_date?: string
}) {
  const existing = await empRepo.findEmployeeByEmpNo(data.emp_no)
  if (existing) throw new Error('工号已存在')
  return empRepo.createEmployee(data)
}

export async function updateEmployee(id: number, data: {
  emp_name: string; emp_no: string; gender?: string; phone?: string; email?: string;
  dept_id: number; position?: string; hire_date?: string; status?: number
}) {
  const employee = await empRepo.findEmployeeById(id)
  if (!employee) throw new Error('员工不存在')

  if (data.emp_no !== employee.emp_no) {
    const existing = await empRepo.findEmployeeByEmpNo(data.emp_no)
    if (existing) throw new Error('工号已存在')
  }

  return empRepo.updateEmployee(id, data)
}

export async function updateEmployeeStatus(id: number, status: number) {
  const employee = await empRepo.findEmployeeById(id)
  if (!employee) throw new Error('员工不存在')
  return empRepo.updateEmployeeStatus(id, status)
}

export async function deleteEmployee(id: number) {
  const employee = await empRepo.findEmployeeById(id)
  if (!employee) throw new Error('员工不存在')
  return empRepo.softDeleteEmployee(id)
}

export async function uploadAttachment(empId: number, file: { originalname: string; path: string; size: number; mimetype: string }) {
  const employee = await empRepo.findEmployeeById(empId)
  if (!employee) throw new Error('员工不存在')
  return createAttachment({
    emp_id: empId,
    file_name: file.originalname,
    file_path: file.path,
    file_size: file.size,
    file_type: file.mimetype
  })
}

export async function deleteAttachment(id: number) {
  return softDeleteAttachment(id)
}

export async function getEmployeeAttachments(empId: number) {
  return findAttachments(empId)
}

export async function countEmployees(): Promise<number> {
  return empRepo.countEmployees()
}

export async function exportEmployees(params: { deptId?: number; status?: number; keyword?: string }) {
  return empRepo.findEmployees({ page: 1, pageSize: 10000, ...params })
}
