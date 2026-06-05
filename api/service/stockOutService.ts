import * as stockOutRepo from '../repository/stockOutRepo.js'
import * as inventoryService from './inventoryService.js'

export async function getStockOutList() {
  return stockOutRepo.findAllStockOuts()
}

export async function getStockOutById(id: number) {
  const stockOut = await stockOutRepo.findStockOutById(id)
  if (!stockOut) return null
  const items = await stockOutRepo.findStockOutItems(id)
  return { ...stockOut, items }
}

export async function getStockOutByNo(outNo: string) {
  return stockOutRepo.findStockOutByNo(outNo)
}

export async function createStockOut(data: any, items: any[]) {
  const existing = await stockOutRepo.findStockOutByNo(data.out_no)
  if (existing) {
    throw new Error('出库单编号已存在')
  }
  return stockOutRepo.createStockOut(data, items)
}

export async function updateStockOut(id: number, data: any, items: any[]) {
  const existing = await stockOutRepo.findStockOutByNo(data.out_no)
  if (existing && existing.id !== id) {
    throw new Error('出库单编号已存在')
  }
  return stockOutRepo.updateStockOut(id, data, items)
}

export async function updateStockOutStatus(id: number, status: number) {
  return stockOutRepo.updateStockOutStatus(id, status)
}

export async function auditStockOut(id: number, operatorId: number) {
  const stockOut = await stockOutRepo.findStockOutById(id)
  if (!stockOut) {
    throw new Error('出库单不存在')
  }
  if (stockOut.status !== 1) {
    throw new Error('出库单状态不正确，无法审核')
  }

  const items = await stockOutRepo.findStockOutItems(id)
  for (const item of items) {
    await inventoryService.updateStockQuantity(
      item.material_id,
      stockOut.warehouse_id,
      item.location_id,
      item.batch_no,
      -item.quantity,
      item.unit_price,
      operatorId,
      'STOCK_OUT',
      stockOut.out_no,
      '出库单审核'
    )
  }

  await stockOutRepo.updateStockOutStatus(id, 2)
  return true
}

export async function deleteStockOut(id: number) {
  return stockOutRepo.softDeleteStockOut(id)
}
