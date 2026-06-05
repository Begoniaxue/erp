import * as stockInRepo from '../repository/stockInRepo.js'
import * as inventoryService from './inventoryService.js'

export async function getStockInList() {
  return stockInRepo.findAllStockIns()
}

export async function getStockInById(id: number) {
  const stockIn = await stockInRepo.findStockInById(id)
  if (!stockIn) return null
  const items = await stockInRepo.findStockInItems(id)
  return { ...stockIn, items }
}

export async function getStockInByNo(inNo: string) {
  return stockInRepo.findStockInByNo(inNo)
}

export async function createStockIn(data: any, items: any[]) {
  const existing = await stockInRepo.findStockInByNo(data.in_no)
  if (existing) {
    throw new Error('入库单编号已存在')
  }
  return stockInRepo.createStockIn(data, items)
}

export async function updateStockIn(id: number, data: any, items: any[]) {
  const existing = await stockInRepo.findStockInByNo(data.in_no)
  if (existing && existing.id !== id) {
    throw new Error('入库单编号已存在')
  }
  return stockInRepo.updateStockIn(id, data, items)
}

export async function updateStockInStatus(id: number, status: number) {
  return stockInRepo.updateStockInStatus(id, status)
}

export async function auditStockIn(id: number, operatorId: number) {
  const stockIn = await stockInRepo.findStockInById(id)
  if (!stockIn) {
    throw new Error('入库单不存在')
  }
  if (stockIn.status !== 1) {
    throw new Error('入库单状态不正确，无法审核')
  }

  const items = await stockInRepo.findStockInItems(id)
  for (const item of items) {
    await inventoryService.updateStockQuantity(
      item.material_id,
      stockIn.warehouse_id,
      item.location_id,
      item.batch_no,
      item.quantity,
      item.unit_price,
      operatorId,
      'STOCK_IN',
      stockIn.in_no,
      '入库单审核'
    )
  }

  await stockInRepo.updateStockInStatus(id, 2)
  return true
}

export async function deleteStockIn(id: number) {
  return stockInRepo.softDeleteStockIn(id)
}
