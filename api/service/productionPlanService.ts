import * as productionPlanRepo from '../repository/productionPlanRepo.js'
import type { ProductionPlanRow, ProductionPlanItemRow } from '../repository/productionPlanRepo.js'

export async function getProductionPlanList() {
  return productionPlanRepo.findAllProductionPlans()
}

export async function getProductionPlanById(id: number) {
  return productionPlanRepo.findProductionPlanWithItemsById(id)
}

export async function createProductionPlan(data: Partial<ProductionPlanRow>, items: ProductionPlanItemRow[]) {
  const existing = await productionPlanRepo.findProductionPlanByNo(data.plan_no!)
  if (existing) {
    throw new Error('生产计划编号已存在')
  }
  return productionPlanRepo.createProductionPlan(data, items)
}

export async function updateProductionPlan(id: number, data: Partial<ProductionPlanRow>, items: ProductionPlanItemRow[]) {
  if (data.plan_no) {
    const existing = await productionPlanRepo.findProductionPlanByNo(data.plan_no)
    if (existing && existing.id !== id) {
      throw new Error('生产计划编号已存在')
    }
  }
  return productionPlanRepo.updateProductionPlan(id, data, items)
}

export async function updateProductionPlanStatus(id: number, status: number) {
  return productionPlanRepo.updateProductionPlanStatus(id, status)
}

export async function deleteProductionPlan(id: number) {
  return productionPlanRepo.softDeleteProductionPlan(id)
}
