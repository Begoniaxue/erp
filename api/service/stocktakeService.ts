import * as stocktakeRepo from '../repository/stocktakeRepo.js'
import * as inventoryService from './inventoryService.js'

export async function getStocktakeList() {
  return stocktakeRepo.findAllStocktakes()
}

export async function getStocktakeById(id: number) {
  const stocktake = await stocktakeRepo.findStocktakeById(id)
  if (!stocktake) return null
  const items = await stocktakeRepo.findStocktakeItems(id)
  return { ...stocktake, items }
}

export async function getStocktakeByNo(stocktakeNo: string) {
  return stocktakeRepo.findStocktakeByNo(stocktakeNo)
}

export async function createStocktake(data: any, items: any[]) {
  const existing = await stocktakeRepo.findStocktakeByNo(data.stocktake_no)
  if (existing) {
    throw new Error('盘点单编号已存在')
  }
  return stocktakeRepo.createStocktake(data, items)
}

export async function updateStocktake(id: number, data: any, items: any[]) {
  const existing = await stocktakeRepo.findStocktakeByNo(data.stocktake_no)
  if (existing && existing.id !== id) {
    throw new Error('盘点单编号已存在')
  }
  return stocktakeRepo.updateStocktake(id, data, items)
}

export async function updateStocktakeStatus(id: number, status: number) {
  return stocktakeRepo.updateStocktakeStatus(id, status)
}

export async function auditStocktake(id: number, operatorId: number) {
  const stocktake = await stocktakeRepo.findStocktakeById(id)
  if (!stocktake) {
    throw new Error('盘点单不存在')
  }
  if (stocktake.status !== 1) {
    throw new Error('盘点单状态不正确，无法审核')
  }

  const items = await stocktakeRepo.findStocktakeItems(id)
  for (const item of items) {
    const diffQuantity = item.diff_quantity || 0
    if (diffQuantity !== 0) {
      const businessType = diffQuantity > 0 ? 'STOCKTAKE_PROFIT' : 'STOCKTAKE_LOSS'
      const remark = diffQuantity > 0 ? '盘点盘盈' : '盘点盘亏'

      await inventoryService.updateStockQuantity(
        item.material_id,
        stocktake.warehouse_id,
        item.location_id,
        item.batch_no,
        diffQuantity,
        item.unit_price,
        operatorId,
        businessType,
        stocktake.stocktake_no,
        remark
      )
    }
  }

  await stocktakeRepo.updateStocktakeStatus(id, 2)
  return true
}

export async function deleteStocktake(id: number) {
  return stocktakeRepo.softDeleteStocktake(id)
}
