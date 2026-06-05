import * as mrpRepo from '../repository/mrpRepo.js'
import * as employeeRepo from '../repository/employeeRepo.js'
import type { WorkcenterRow, ProcessRow } from '../repository/mrpRepo.js'

export async function getWorkcenterList() {
  return mrpRepo.findAllWorkcenters()
}

export async function getWorkcenterById(id: number) {
  return mrpRepo.findWorkcenterById(id)
}

export async function createWorkcenter(data: Partial<WorkcenterRow>) {
  const existing = await mrpRepo.findWorkcenterByCode(data.workcenter_code!)
  if (existing) {
    throw new Error('工作中心编码已存在')
  }
  return mrpRepo.createWorkcenter(data)
}

export async function updateWorkcenter(id: number, data: Partial<WorkcenterRow>) {
  if (data.workcenter_code) {
    const existing = await mrpRepo.findWorkcenterByCode(data.workcenter_code)
    if (existing && existing.id !== id) {
      throw new Error('工作中心编码已存在')
    }
  }
  return mrpRepo.updateWorkcenter(id, data)
}

export async function deleteWorkcenter(id: number) {
  return mrpRepo.softDeleteWorkcenter(id)
}

export async function getProcessList() {
  return mrpRepo.findAllProcesses()
}

export async function getProcessById(id: number) {
  return mrpRepo.findProcessById(id)
}

export async function getProcessesByWorkcenterId(workcenterId: number) {
  return mrpRepo.findProcessesByWorkcenterId(workcenterId)
}

export async function createProcess(data: Partial<ProcessRow>) {
  const existing = await mrpRepo.findProcessByCode(data.process_code!)
  if (existing) {
    throw new Error('工序编码已存在')
  }
  return mrpRepo.createProcess(data)
}

export async function updateProcess(id: number, data: Partial<ProcessRow>) {
  if (data.process_code) {
    const existing = await mrpRepo.findProcessByCode(data.process_code)
    if (existing && existing.id !== id) {
      throw new Error('工序编码已存在')
    }
  }
  return mrpRepo.updateProcess(id, data)
}

export async function deleteProcess(id: number) {
  return mrpRepo.softDeleteProcess(id)
}

export async function updateWorkcenterStatus(id: number, status: number) {
  return mrpRepo.updateWorkcenter(id, { status })
}

export async function updateProcessStatus(id: number, status: number) {
  return mrpRepo.updateProcess(id, { status })
}

export async function getOperatorList() {
  const result = await employeeRepo.findEmployees({ page: 1, pageSize: 1000, status: 1 })
  return result.list
}
