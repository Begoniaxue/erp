import * as bomRepo from '../repository/bomRepo.js'
import type { BomRow, BomItemRow } from '../repository/bomRepo.js'

export async function getBomList() {
  return bomRepo.findAllBoms()
}

export async function getBomById(id: number) {
  return bomRepo.findBomWithItemsById(id)
}

export async function getBomByProductId(productId: number) {
  const bom = await bomRepo.findBomByProductId(productId)
  if (!bom) return null
  return bomRepo.findBomWithItemsById(bom.id)
}

export async function getBomItemTree(bomId: number) {
  return bomRepo.findBomItemTree(bomId)
}

export async function getBomItems(bomId: number) {
  return bomRepo.findBomItems(bomId)
}

export async function createBom(data: Partial<BomRow>, items: BomItemRow[]) {
  const existing = await bomRepo.findBomByCode(data.bom_code!)
  if (existing) {
    throw new Error('BOM 编码已存在')
  }
  return bomRepo.createBom(data, items)
}

export async function updateBom(id: number, data: Partial<BomRow>, items: BomItemRow[]) {
  if (data.bom_code) {
    const existing = await bomRepo.findBomByCode(data.bom_code)
    if (existing && existing.id !== id) {
      throw new Error('BOM 编码已存在')
    }
  }
  return bomRepo.updateBom(id, data, items)
}

export async function updateBomStatus(id: number, status: number) {
  return bomRepo.updateBomStatus(id, status)
}

export async function deleteBom(id: number) {
  return bomRepo.softDeleteBom(id)
}
