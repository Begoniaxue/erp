import * as ledgerRepo from '../repository/ledgerRepo.js'

function generateLedgerNo(): string {
  const date = new Date()
  const year = date.getFullYear()
  const month = String(date.getMonth() + 1).padStart(2, '0')
  const day = String(date.getDate()).padStart(2, '0')
  const random = Math.floor(Math.random() * 10000).toString().padStart(4, '0')
  return `LD${year}${month}${day}${random}`
}

export async function getLedgerList() {
  return ledgerRepo.findAllLedgers()
}

export async function getLedgerById(id: number) {
  return ledgerRepo.findLedgerById(id)
}

export async function getLedgerByNo(ledgerNo: string) {
  return ledgerRepo.findLedgerByNo(ledgerNo)
}

export async function getLedgersByMaterial(materialId: number) {
  return ledgerRepo.findLedgersByMaterial(materialId)
}

export async function getLedgersByWarehouse(warehouseId: number) {
  return ledgerRepo.findLedgersByWarehouse(warehouseId)
}

export async function getLedgersByBusiness(businessType: string, businessNo: string) {
  return ledgerRepo.findLedgersByBusiness(businessType, businessNo)
}

export async function createLedger(data: any) {
  const existing = await ledgerRepo.findLedgerByNo(data.ledger_no)
  if (existing) {
    data.ledger_no = generateLedgerNo()
  }
  if (!data.ledger_no) {
    data.ledger_no = generateLedgerNo()
  }
  return ledgerRepo.createLedger(data)
}
