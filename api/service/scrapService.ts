import * as scrapRepo from '../repository/scrapRepo.js'
import * as inventoryService from './inventoryService.js'

export async function getScrapList() {
  return scrapRepo.findAllScraps()
}

export async function getScrapById(id: number) {
  const scrap = await scrapRepo.findScrapById(id)
  if (!scrap) return null
  const items = await scrapRepo.findScrapItems(id)
  return { ...scrap, items }
}

export async function getScrapByNo(scrapNo: string) {
  return scrapRepo.findScrapByNo(scrapNo)
}

export async function createScrap(data: any, items: any[]) {
  const existing = await scrapRepo.findScrapByNo(data.scrap_no)
  if (existing) {
    throw new Error('报废单编号已存在')
  }
  return scrapRepo.createScrap(data, items)
}

export async function updateScrap(id: number, data: any, items: any[]) {
  const existing = await scrapRepo.findScrapByNo(data.scrap_no)
  if (existing && existing.id !== id) {
    throw new Error('报废单编号已存在')
  }
  return scrapRepo.updateScrap(id, data, items)
}

export async function updateScrapStatus(id: number, status: number) {
  return scrapRepo.updateScrapStatus(id, status)
}

export async function auditScrap(id: number, operatorId: number) {
  const scrap = await scrapRepo.findScrapById(id)
  if (!scrap) {
    throw new Error('报废单不存在')
  }
  if (scrap.status !== 1) {
    throw new Error('报废单状态不正确，无法审核')
  }

  const items = await scrapRepo.findScrapItems(id)
  for (const item of items) {
    await inventoryService.updateStockQuantity(
      item.material_id,
      scrap.warehouse_id,
      item.location_id,
      item.batch_no,
      -item.quantity,
      item.unit_price,
      operatorId,
      'SCRAP',
      scrap.scrap_no,
      '报废单审核'
    )
  }

  await scrapRepo.updateScrapStatus(id, 2)
  return true
}

export async function deleteScrap(id: number) {
  return scrapRepo.softDeleteScrap(id)
}
