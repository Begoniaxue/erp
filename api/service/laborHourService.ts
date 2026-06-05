import * as laborHourRepo from '../repository/laborHourRepo.js'
import type { LaborHourRow } from '../repository/laborHourRepo.js'

export async function getLaborHourList() {
  return laborHourRepo.findAllLaborHours()
}

export async function getLaborHourById(id: number) {
  return laborHourRepo.findLaborHourById(id)
}

export async function getLaborHoursByWorkOrderId(workOrderId: number) {
  return laborHourRepo.findLaborHoursByWorkOrderId(workOrderId)
}

export async function getLaborHoursByOperatorId(operatorId: number) {
  return laborHourRepo.findLaborHoursByOperatorId(operatorId)
}

export async function getLaborHoursByWorkcenterId(workcenterId: number) {
  return laborHourRepo.findLaborHoursByWorkcenterId(workcenterId)
}

export async function getLaborHoursByDateRange(startDate: string, endDate: string) {
  return laborHourRepo.findLaborHoursByDateRange(startDate, endDate)
}

export async function createLaborHour(data: Partial<LaborHourRow>) {
  if (!data.work_hour && data.start_time && data.end_time) {
    const start = new Date(data.start_time)
    const end = new Date(data.end_time)
    const diffMs = end.getTime() - start.getTime()
    data.work_hour = Math.round((diffMs / (1000 * 60 * 60)) * 100) / 100
  }
  return laborHourRepo.createLaborHour(data)
}

export async function updateLaborHour(id: number, data: Partial<LaborHourRow>) {
  if (!data.work_hour && data.start_time && data.end_time) {
    const start = new Date(data.start_time)
    const end = new Date(data.end_time)
    const diffMs = end.getTime() - start.getTime()
    data.work_hour = Math.round((diffMs / (1000 * 60 * 60)) * 100) / 100
  }
  return laborHourRepo.updateLaborHour(id, data)
}

export async function deleteLaborHour(id: number) {
  return laborHourRepo.softDeleteLaborHour(id)
}

export async function getLaborHourStatistics(
  workOrderId?: number,
  operatorId?: number,
  startDate?: string,
  endDate?: string
) {
  return laborHourRepo.getLaborHourStatistics(workOrderId, operatorId, startDate, endDate)
}

export async function updateLaborHourStatus(id: number, status: number) {
  return laborHourRepo.updateLaborHour(id, { is_deleted: status === 0 ? 1 : 0 })
}
