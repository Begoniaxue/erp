import * as pickingRepo from '../repository/pickingRepo.js'
import * as workOrderRepo from '../repository/workOrderRepo.js'
import type { PickingRow, PickingItemRow } from '../repository/pickingRepo.js'

export async function getPickingList() {
  return pickingRepo.findAllPickings()
}

export async function getPickingById(id: number) {
  return pickingRepo.findPickingWithItemsById(id)
}

export async function getPickingsByWorkOrderId(workOrderId: number) {
  return pickingRepo.findPickingsByWorkOrderId(workOrderId)
}

export async function createPicking(data: Partial<PickingRow>, items: PickingItemRow[]) {
  const existing = await pickingRepo.findPickingByNo(data.picking_no!)
  if (existing) {
    throw new Error('领料单编号已存在')
  }

  const workOrder = await workOrderRepo.findWorkOrderById(data.work_order_id!)
  if (!workOrder) {
    throw new Error('关联的工单不存在')
  }

  const pickingId = await pickingRepo.createPicking(data, items)

  for (const item of items) {
    const workOrderItems = await workOrderRepo.findWorkOrderItems(data.work_order_id!)
    const workOrderItem = workOrderItems.find(
      (i: any) => i.material_id === item.material_id
    )
    if (workOrderItem) {
      await workOrderRepo.updateWorkOrderItemActualQuantity(
        workOrderItem.id,
        item.actual_quantity
      )
    }
  }

  return pickingId
}

export async function updatePicking(id: number, data: Partial<PickingRow>, items: PickingItemRow[]) {
  if (data.picking_no) {
    const existing = await pickingRepo.findPickingByNo(data.picking_no)
    if (existing && existing.id !== id) {
      throw new Error('领料单编号已存在')
    }
  }
  return pickingRepo.updatePicking(id, data, items)
}

export async function updatePickingStatus(id: number, status: number) {
  return pickingRepo.updatePickingStatus(id, status)
}

export async function deletePicking(id: number) {
  return pickingRepo.softDeletePicking(id)
}
