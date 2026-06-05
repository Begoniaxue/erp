import * as adjustmentRepo from '../repository/adjustmentRepo.js'
import * as inventoryService from './inventoryService.js'

export async function getAdjustmentList() {
  return adjustmentRepo.findAllAdjustments()
}

export async function getAdjustmentById(id: number) {
  const adjustment = await adjustmentRepo.findAdjustmentById(id)
  if (!adjustment) return null
  const items = await adjustmentRepo.findAdjustmentItems(id)
  return { ...adjustment, items }
}

export async function getAdjustmentByNo(adjustmentNo: string) {
  return adjustmentRepo.findAdjustmentByNo(adjustmentNo)
}

export async function createAdjustment(data: any, items: any[]) {
  const existing = await adjustmentRepo.findAdjustmentByNo(data.adjustment_no)
  if (existing) {
    throw new Error('库存调整单编号已存在')
  }
  return adjustmentRepo.createAdjustment(data, items)
}

export async function updateAdjustment(id: number, data: any, items: any[]) {
  const existing = await adjustmentRepo.findAdjustmentByNo(data.adjustment_no)
  if (existing && existing.id !== id) {
    throw new Error('库存调整单编号已存在')
  }
  return adjustmentRepo.updateAdjustment(id, data, items)
}

export async function updateAdjustmentStatus(id: number, status: number) {
  return adjustmentRepo.updateAdjustmentStatus(id, status)
}

export async function auditAdjustment(id: number, operatorId: number) {
  const adjustment = await adjustmentRepo.findAdjustmentById(id)
  if (!adjustment) {
    throw new Error('库存调整单不存在')
  }
  if (adjustment.status !== 1) {
    throw new Error('库存调整单状态不正确，无法审核')
  }

  const items = await adjustmentRepo.findAdjustmentItems(id)
  for (const item of items) {
    const adjustQuantity = item.adjust_quantity || 0
    if (adjustQuantity !== 0) {
      await inventoryService.updateStockQuantity(
        item.material_id,
        adjustment.warehouse_id,
        item.location_id,
        item.batch_no,
        adjustQuantity,
        item.unit_price,
        operatorId,
        'ADJUSTMENT',
        adjustment.adjustment_no,
        '库存调整单审核'
      )
    }
  }

  await adjustmentRepo.updateAdjustmentStatus(id, 2)
  return true
}

export async function deleteAdjustment(id: number) {
  return adjustmentRepo.softDeleteAdjustment(id)
}
