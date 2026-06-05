import * as lossStatisticsRepo from '../repository/lossStatisticsRepo.js'
import type { LossStatisticsRow } from '../repository/lossStatisticsRepo.js'

export async function getLossStatisticsList() {
  return lossStatisticsRepo.findAllLossStatistics()
}

export async function getLossStatisticsById(id: number) {
  return lossStatisticsRepo.findLossStatisticsById(id)
}

export async function getLossStatisticsByWorkOrderId(workOrderId: number) {
  return lossStatisticsRepo.findLossStatisticsByWorkOrderId(workOrderId)
}

export async function getLossStatisticsByMaterialId(materialId: number) {
  return lossStatisticsRepo.findLossStatisticsByMaterialId(materialId)
}

export async function getLossStatisticsByProductId(productId: number) {
  return lossStatisticsRepo.findLossStatisticsByProductId(productId)
}

export async function getLossStatisticsByDateRange(startDate: string, endDate: string) {
  return lossStatisticsRepo.findLossStatisticsByDateRange(startDate, endDate)
}

export async function createLossStatistics(data: Partial<LossStatisticsRow>) {
  if (data.used_quantity !== undefined && data.standard_quantity !== undefined) {
    data.loss_quantity = data.used_quantity - data.standard_quantity
    if (data.standard_quantity > 0) {
      data.loss_rate = Math.round((data.loss_quantity / data.standard_quantity) * 10000) / 100
    } else {
      data.loss_rate = 0
    }
  }
  return lossStatisticsRepo.createLossStatistics(data)
}

export async function updateLossStatistics(id: number, data: Partial<LossStatisticsRow>) {
  const existing = await lossStatisticsRepo.findLossStatisticsById(id)
  if (!existing) {
    throw new Error('损耗记录不存在')
  }

  const usedQuantity = data.used_quantity !== undefined ? data.used_quantity : existing.used_quantity
  const standardQuantity = data.standard_quantity !== undefined ? data.standard_quantity : existing.standard_quantity

  if (usedQuantity !== undefined && standardQuantity !== undefined) {
    data.loss_quantity = usedQuantity - standardQuantity
    if (standardQuantity > 0) {
      data.loss_rate = Math.round((data.loss_quantity / standardQuantity) * 10000) / 100
    } else {
      data.loss_rate = 0
    }
  }

  return lossStatisticsRepo.updateLossStatistics(id, data)
}

export async function deleteLossStatistics(id: number) {
  return lossStatisticsRepo.deleteLossStatistics(id)
}

export async function getLossStatisticsSummary(
  workOrderId?: number,
  materialId?: number,
  productId?: number,
  startDate?: string,
  endDate?: string
) {
  return lossStatisticsRepo.getLossStatisticsSummary(workOrderId, materialId, productId, startDate, endDate)
}

export async function getLossStatisticsByMaterialGroup(startDate?: string, endDate?: string) {
  return lossStatisticsRepo.getLossStatisticsByMaterialGroup(startDate, endDate)
}

export async function getLossMaterialGroup(startDate?: string, endDate?: string) {
  return lossStatisticsRepo.getLossStatisticsByMaterialGroup(startDate, endDate)
}
