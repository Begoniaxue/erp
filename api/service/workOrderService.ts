import * as workOrderRepo from '../repository/workOrderRepo.js'
import * as stockInRepo from '../repository/stockInRepo.js'
import { query } from '../db.js'
import type { WorkOrderRow, WorkOrderItemRow, WorkOrderProcessRow } from '../repository/workOrderRepo.js'
import type { StockInRow, StockInItemRow } from '../repository/stockInRepo.js'

export async function getWorkOrderList() {
  return workOrderRepo.findAllWorkOrders()
}

export async function getWorkOrderById(id: number) {
  return workOrderRepo.findWorkOrderWithDetailsById(id)
}

export async function getWorkOrdersByPlanId(planId: number) {
  return workOrderRepo.findWorkOrdersByPlanId(planId)
}

export async function createWorkOrder(
  data: Partial<WorkOrderRow>,
  items: WorkOrderItemRow[],
  processes: WorkOrderProcessRow[]
) {
  const existing = await workOrderRepo.findWorkOrderByNo(data.work_order_no!)
  if (existing) {
    throw new Error('生产工单编号已存在')
  }
  return workOrderRepo.createWorkOrder(data, items, processes)
}

export async function updateWorkOrder(
  id: number,
  data: Partial<WorkOrderRow>,
  items: WorkOrderItemRow[],
  processes: WorkOrderProcessRow[]
) {
  if (data.work_order_no) {
    const existing = await workOrderRepo.findWorkOrderByNo(data.work_order_no)
    if (existing && existing.id !== id) {
      throw new Error('生产工单编号已存在')
    }
  }
  return workOrderRepo.updateWorkOrder(id, data, items, processes)
}

export async function updateWorkOrderStatus(id: number, status: number) {
  return workOrderRepo.updateWorkOrderStatus(id, status)
}

export async function updateWorkOrderProcessStatus(processId: number, status: number) {
  return workOrderRepo.updateWorkOrderProcessStatus(processId, status)
}

export async function deleteWorkOrder(id: number) {
  return workOrderRepo.softDeleteWorkOrder(id)
}

export async function updateProcessProgress(
  workOrderId: number,
  processId: number,
  data: {
    input_quantity?: number
    good_quantity?: number
    bad_quantity?: number
    actual_hour?: number
    start_time?: string
    end_time?: string
    operator_id?: number
    status?: number
  }
) {
  const workOrder = await workOrderRepo.findWorkOrderById(workOrderId)
  if (!workOrder) {
    throw new Error('工单不存在')
  }

  const processes = await workOrderRepo.findWorkOrderProcesses(workOrderId)
  const process = processes.find(p => p.id === processId)
  if (!process) {
    throw new Error('工序不存在')
  }

  const updateFields: any = {}
  if (data.input_quantity !== undefined) updateFields.input_quantity = data.input_quantity
  if (data.good_quantity !== undefined) updateFields.good_quantity = data.good_quantity
  if (data.bad_quantity !== undefined) updateFields.bad_quantity = data.bad_quantity
  if (data.actual_hour !== undefined) updateFields.actual_hour = data.actual_hour
  if (data.start_time !== undefined) updateFields.start_time = data.start_time
  if (data.end_time !== undefined) updateFields.end_time = data.end_time
  if (data.operator_id !== undefined) updateFields.operator_id = data.operator_id
  if (data.status !== undefined) updateFields.status = data.status

  await workOrderRepo.updateProcess(processId, updateFields)

  const updatedProcesses = await workOrderRepo.findWorkOrderProcesses(workOrderId)
  const totalGoodQuantity = updatedProcesses.reduce((sum, p) => sum + (p.good_quantity || 0), 0)
  const totalBadQuantity = updatedProcesses.reduce((sum, p) => sum + (p.bad_quantity || 0), 0)
  const lastProcess = updatedProcesses[updatedProcesses.length - 1]
  const isAllCompleted = updatedProcesses.every(p => p.status === 3)

  await workOrderRepo.updateWorkOrderSummary(workOrderId, {
    actual_quantity: totalGoodQuantity + totalBadQuantity,
    good_quantity: totalGoodQuantity,
    bad_quantity: totalBadQuantity,
    actual_end_date: lastProcess?.end_time || workOrder.actual_end_date,
    status: isAllCompleted ? 3 : workOrder.status
  })

  return true
}

export async function pickingMaterial(
  workOrderId: number,
  itemId: number,
  actualQuantity: number
) {
  const workOrder = await workOrderRepo.findWorkOrderById(workOrderId)
  if (!workOrder) {
    throw new Error('工单不存在')
  }

  const items = await workOrderRepo.findWorkOrderItems(workOrderId)
  const item = items.find(i => i.id === itemId)
  if (!item) {
    throw new Error('物料不存在')
  }

  if (actualQuantity > item.required_quantity - item.actual_quantity) {
    throw new Error('领料数量超过需求数量')
  }

  await workOrderRepo.updateWorkOrderItemActualQuantity(itemId, actualQuantity)

  return true
}

export async function returnMaterial(
  workOrderId: number,
  itemId: number,
  returnedQuantity: number
) {
  const workOrder = await workOrderRepo.findWorkOrderById(workOrderId)
  if (!workOrder) {
    throw new Error('工单不存在')
  }

  const items = await workOrderRepo.findWorkOrderItems(workOrderId)
  const item = items.find(i => i.id === itemId)
  if (!item) {
    throw new Error('物料不存在')
  }

  if (returnedQuantity > item.actual_quantity - item.returned_quantity) {
    throw new Error('退料数量超过已领数量')
  }

  await workOrderRepo.updateWorkOrderItemReturnedQuantity(itemId, returnedQuantity)

  return true
}

export async function completeWorkOrder(
  workOrderId: number,
  data: {
    warehouse_id: number
    in_no: string
    in_date: string
    operator_id: number
    remark?: string
  }
) {
  const workOrder = await workOrderRepo.findWorkOrderById(workOrderId)
  if (!workOrder) {
    throw new Error('工单不存在')
  }

  if (workOrder.status !== 2) {
    throw new Error('工单状态不正确，无法完工入库')
  }

  const processes = await workOrderRepo.findWorkOrderProcesses(workOrderId)
  const isAllCompleted = processes.every(p => p.status === 3)
  if (!isAllCompleted) {
    throw new Error('存在未完成的工序，无法完工入库')
  }

  const totalGoodQuantity = processes.reduce((sum, p) => sum + (p.good_quantity || 0), 0)
  if (totalGoodQuantity <= 0) {
    throw new Error('没有合格产品，无法完工入库')
  }

  const stockInData: Partial<StockInRow> = {
    in_no: data.in_no,
    in_type: 'PRODUCTION',
    warehouse_id: data.warehouse_id,
    order_no: workOrder.work_order_no,
    total_quantity: totalGoodQuantity,
    in_date: data.in_date,
    operator_id: data.operator_id,
    remark: data.remark
  }

  const stockInItems: Omit<StockInItemRow, 'id' | 'in_id'>[] = [{
    material_id: workOrder.product_id,
    material_name: workOrder.product_name,
    specification: workOrder.specification,
    unit: workOrder.unit,
    quantity: totalGoodQuantity,
    unit_price: 0,
    amount: 0,
    batch_no: `WO${workOrderId}`,
    location_id: 0,
    remark: `生产工单${workOrder.work_order_no}完工入库`
  }]

  const stockInId = await stockInRepo.createStockIn(stockInData, stockInItems)

  await workOrderRepo.updateWorkOrderStatus(workOrderId, 3)

  return { stockInId, workOrderId }
}

export async function getWorkOrderProgressList() {
  const workOrders = await workOrderRepo.findAllWorkOrders()
  const result = []
  for (const wo of workOrders) {
    const processes = await workOrderRepo.findWorkOrderProcesses(wo.id)
    const totalProcesses = processes.length
    const completedProcesses = processes.filter(p => p.status === 3).length
    const progressPercent = totalProcesses > 0 ? Math.round((completedProcesses / totalProcesses) * 100) : 0
    result.push({
      ...wo,
      total_processes: totalProcesses,
      completed_processes: completedProcesses,
      progress_percent: progressPercent,
      processes
    })
  }
  return result
}

export async function getWorkOrderStatistics() {
  const sql = `
    SELECT 
      COUNT(*) as total,
      SUM(CASE WHEN status = 1 THEN 1 ELSE 0 END) as pending,
      SUM(CASE WHEN status = 2 THEN 1 ELSE 0 END) as in_progress,
      SUM(CASE WHEN status = 3 THEN 1 ELSE 0 END) as completed,
      SUM(CASE WHEN status = 4 THEN 1 ELSE 0 END) as cancelled,
      COALESCE(SUM(plan_quantity), 0) as total_plan_quantity,
      COALESCE(SUM(actual_quantity), 0) as total_actual_quantity,
      COALESCE(SUM(good_quantity), 0) as total_good_quantity,
      COALESCE(SUM(bad_quantity), 0) as total_bad_quantity
    FROM mrp_work_order 
    WHERE is_deleted = 0
  `
  const result = await query(sql)
  return result[0] || {
    total: 0,
    pending: 0,
    in_progress: 0,
    completed: 0,
    cancelled: 0,
    total_plan_quantity: 0,
    total_actual_quantity: 0,
    total_good_quantity: 0,
    total_bad_quantity: 0
  }
}
