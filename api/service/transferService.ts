import * as transferRepo from '../repository/transferRepo.js'
import * as inventoryService from './inventoryService.js'

export async function getTransferList() {
  return transferRepo.findAllTransfers()
}

export async function getTransferById(id: number) {
  const transfer = await transferRepo.findTransferById(id)
  if (!transfer) return null
  const items = await transferRepo.findTransferItems(id)
  return { ...transfer, items }
}

export async function getTransferByNo(transferNo: string) {
  return transferRepo.findTransferByNo(transferNo)
}

export async function createTransfer(data: any, items: any[]) {
  const existing = await transferRepo.findTransferByNo(data.transfer_no)
  if (existing) {
    throw new Error('调拨单编号已存在')
  }
  return transferRepo.createTransfer(data, items)
}

export async function updateTransfer(id: number, data: any, items: any[]) {
  const existing = await transferRepo.findTransferByNo(data.transfer_no)
  if (existing && existing.id !== id) {
    throw new Error('调拨单编号已存在')
  }
  return transferRepo.updateTransfer(id, data, items)
}

export async function updateTransferStatus(id: number, status: number) {
  return transferRepo.updateTransferStatus(id, status)
}

export async function auditTransfer(id: number, operatorId: number) {
  const transfer = await transferRepo.findTransferById(id)
  if (!transfer) {
    throw new Error('调拨单不存在')
  }
  if (transfer.status !== 1) {
    throw new Error('调拨单状态不正确，无法审核')
  }

  const items = await transferRepo.findTransferItems(id)
  for (const item of items) {
    await inventoryService.updateStockQuantity(
      item.material_id,
      transfer.out_warehouse_id,
      item.out_location_id,
      item.batch_no,
      -item.quantity,
      item.unit_price,
      operatorId,
      'TRANSFER_OUT',
      transfer.transfer_no,
      '调拨单调出审核'
    )

    await inventoryService.updateStockQuantity(
      item.material_id,
      transfer.in_warehouse_id,
      item.in_location_id,
      item.batch_no,
      item.quantity,
      item.unit_price,
      operatorId,
      'TRANSFER_IN',
      transfer.transfer_no,
      '调拨单调入审核'
    )
  }

  await transferRepo.updateTransferStatus(id, 2)
  return true
}

export async function deleteTransfer(id: number) {
  return transferRepo.softDeleteTransfer(id)
}
